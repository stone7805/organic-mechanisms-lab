/* ==========================================================================
   End-of-Module Quiz Runner:
   - Stable Option-ID Grading (never tied to A/B/C/D display order)
   - Deterministic Seeded Option Shuffling (supports fixed seed for review)
   - Explicit Separation of Independent Quiz vs Hint-Assisted Practice (F11, L5)
   - Honest Pass/Mastery Feedback & First-vs-Best Persistence (F09)
   ========================================================================== */

import { stateManager, showToast, MASTERY_QUIZ_THRESHOLD } from '../state.js';

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

/**
 * Deterministic 32-bit FNV-1a hash for string seeds.
 */
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str ?? '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Mulberry32 deterministic PRNG in [0, 1).
 */
function createPrng(seedNum) {
  let a = seedNum >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Returns a deterministically shuffled shallow copy of `optionItems` for a given seed.
 * Exported for testing and reproducible classroom review.
 * @param {Array<{id:string, text:string}>} optionItems
 * @param {string|number} seed
 */
export function shuffleOptionsWithSeed(optionItems, seed) {
  const arr = optionItems.slice();
  const rand = createPrng(hashSeed(String(seed)));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getNormalizedOptionItems(q) {
  if (Array.isArray(q.optionItems) && q.optionItems.length > 0) {
    return {
      items: q.optionItems,
      correctOptionId: q.correctOptionId || q.optionItems[q.correctIndex]?.id
    };
  }
  const items = (q.options || []).map((text, idx) => ({
    id: `${q.id}-opt-${idx}`,
    text: String(text),
    originalIndex: idx
  }));
  return {
    items,
    correctOptionId: items[q.correctIndex]?.id
  };
}

function readSeedFromUrl() {
  if (typeof window === 'undefined') return null;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('quizSeed')) return searchParams.get('quizSeed');
    const hash = window.location.hash || '';
    const qPos = hash.indexOf('?');
    if (qPos >= 0) {
      const hp = new URLSearchParams(hash.slice(qPos + 1));
      if (hp.get('quizSeed')) return hp.get('quizSeed');
    }
  } catch {
    // ignore
  }
  return null;
}

export function mountQuizPanel(container, { moduleData, audioEngine, onOpenReport, onNextModule, fixedSeed = null }) {
  const questions = moduleData.quiz || [];
  if (!questions.length) {
    container.innerHTML = '';
    return;
  }

  const urlSeed = fixedSeed || readSeedFromUrl();
  let attemptCounter = stateManager.getModuleProgress(moduleData).quizAttempts || 0;
  let quizMode = 'independent'; // 'independent' | 'practice'
  let activeSeed = '';
  let preparedQuestions = [];

  const answers = new Map(); // qId -> selectedOptionId
  const hintLevels = new Map(); // qId -> revealed hint count (only in practice mode)
  let submitted = false;

  function buildAttemptQuestions() {
    const learnerId = stateManager.getActiveLearner()?.id || 'learner-default';
    activeSeed = urlSeed || `${learnerId}:${moduleData.id}:try-${attemptCounter + 1}`;
    preparedQuestions = questions.map((q, qIdx) => {
      const { items, correctOptionId } = getNormalizedOptionItems(q);
      const shuffled = shuffleOptionsWithSeed(items, `${activeSeed}:${q.id}:${qIdx}`);
      const correctDisplayIdx = shuffled.findIndex(item => item.id === correctOptionId);
      return {
        ...q,
        shuffledOptions: shuffled,
        correctOptionId,
        correctDisplayIdx
      };
    });
  }

  buildAttemptQuestions();

  function render() {
    const prog = stateManager.getModuleProgress(moduleData);
    const passScore = Math.ceil(questions.length * MASTERY_QUIZ_THRESHOLD);
    const hasStarted = answers.size > 0 || hintLevels.size > 0;

    let correctCount = 0;
    let independentCorrectCount = 0;
    let hintedCount = 0;

    for (const q of preparedQuestions) {
      const pickedId = answers.get(q.id);
      const usedHint = (hintLevels.get(q.id) || 0) > 0;
      if (usedHint) hintedCount++;
      if (pickedId && pickedId === q.correctOptionId) {
        correctCount++;
        if (quizMode === 'independent' && !usedHint) {
          independentCorrectCount++;
        }
      }
    }

    const passedThisAttempt = correctCount >= passScore;

    container.innerHTML = `
      <section class="quiz-section" id="module-quiz-section" aria-label="随堂测验">
        <div class="quiz-header" style="align-items:flex-start;gap:12px;flex-wrap:wrap;">
          <div>
            <h2>📝 随堂巩固测验（共 ${questions.length} 题 · 达标线 ${passScore}/${questions.length} 题）</h2>
            <small style="color:var(--text-muted);display:block;margin-top:2px;">
              选项按稳定 ID 随机排序（种子：<code>${escapeHtml(activeSeed)}</code>）；需完成全部步骤、互动关卡且测验达标（≥75%）才计为「已掌握」。
            </small>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            ${prog.quizFirst ? `<span class="module-status-pill ${prog.quizFirst.score >= passScore ? 'is-done' : 'is-progress'}">首次：${prog.quizFirst.score}/${prog.quizFirst.total}（${prog.quizFirst.mode === 'independent' && prog.quizFirst.hintedCount === 0 ? '独立' : '含提示'}）</span>` : ''}
            ${prog.quizBest !== null ? `<span class="module-status-pill ${prog.quizPassed ? 'is-done' : 'is-progress'}">最佳：${prog.quizBest}/${questions.length}</span>` : ''}
          </div>
        </div>

        <div class="quiz-mode-bar" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;margin-bottom:14px;border-radius:var(--radius-md);background:var(--bg-surface-subtle);border:1px solid var(--border-subtle);">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-sm ${quizMode === 'independent' ? 'btn-primary' : 'btn-secondary'}" id="quiz-mode-independent" ${hasStarted && !submitted ? 'disabled' : ''}>
              🎯 独立测验模式（推荐·无提示）
            </button>
            <button type="button" class="btn btn-sm ${quizMode === 'practice' ? 'btn-primary' : 'btn-secondary'}" id="quiz-mode-practice" ${hasStarted && !submitted ? 'disabled' : ''}>
              💡 脚手架练习模式（可看提示）
            </button>
          </div>
          <small style="color:var(--text-muted);">
            ${quizMode === 'independent'
              ? '当前为独立测验：答题前不显示提示，成绩计入「独立作答记录」。'
              : '当前为脚手架练习：可展开提示辅助思考，使用提示的题目将单列标记。'}
          </small>
        </div>

        ${preparedQuestions.map((q, idx) => {
          const pickedId = answers.get(q.id);
          const isAnswered = pickedId !== undefined;
          const isCorrect = pickedId === q.correctOptionId;
          const shownHints = hintLevels.get(q.id) || 0;
          const hints = q.hints || [];
          const correctLetter = LETTERS[q.correctDisplayIdx] || String(q.correctDisplayIdx + 1);

          return `
            <div class="quiz-question-card" data-qid="${escapeHtml(q.id)}">
              <p class="quiz-q-title">${idx + 1}. ${escapeHtml(q.question)}</p>
              <div class="quiz-options">
                ${q.shuffledOptions.map((opt, optIdx) => {
                  let cls = 'quiz-opt-btn';
                  if (isAnswered) {
                    if (opt.id === q.correctOptionId) cls += ' is-correct';
                    else if (opt.id === pickedId) cls += ' is-wrong';
                  }
                  return `
                    <button type="button" class="${cls}"
                      data-q="${escapeHtml(q.id)}"
                      data-opt-id="${escapeHtml(opt.id)}"
                      data-opt-idx="${optIdx}"
                      ${isAnswered ? 'disabled' : ''}>
                      <span class="quiz-opt-letter">${LETTERS[optIdx] || optIdx + 1}</span>
                      <span>${escapeHtml(opt.text)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${!isAnswered && quizMode === 'practice' && hints.length > 0 ? `
                <div style="margin-top:10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  ${shownHints < hints.length ? `<button type="button" class="btn btn-ghost btn-sm" data-hint-q="${escapeHtml(q.id)}">💡 给我第 ${shownHints + 1} 级提示</button>` : ''}
                </div>
                ${shownHints > 0 ? `
                  <div class="hint-ladder">
                    ${hints.slice(0, shownHints).map((h, hi) => `
                      <div class="hint-box"><strong>提示 ${hi + 1}：</strong>${escapeHtml(h)}</div>
                    `).join('')}
                  </div>
                ` : ''}
              ` : ''}

              ${isAnswered ? `
                <div class="quiz-explanation">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;flex-wrap:wrap;">
                    <strong style="color:${isCorrect ? 'var(--accent-emerald)' : 'var(--arrow-color)'};">
                      ${isCorrect
                        ? (shownHints > 0 ? '✅ 回答正确（提示辅助）' : '✅ 独立回答正确！')
                        : `❌ 回答有误 · 正确答案是 ${correctLetter}`}
                    </strong>
                    <button type="button" class="btn btn-ghost btn-sm" data-speak-exp="${escapeHtml(q.id)}">🔊 听解析</button>
                  </div>
                  <div>${escapeHtml(q.explanation)}</div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}

        ${submitted ? `
          <div class="quiz-summary-bar">
            <div>
              <strong>
                ${passedThisAttempt ? '🎉 测验达标' : '📌 测验尚未达标'}：本次答对 ${correctCount} / ${questions.length} 题
                （${quizMode === 'independent' && hintedCount === 0 ? `独立作答 ${independentCorrectCount}/${questions.length}` : `含提示 ${hintedCount} 题`}）
              </strong>
              <div style="font-size:0.84rem;color:var(--text-secondary);margin-top:3px;">
                ${correctCount === questions.length && hintedCount === 0
                  ? '满分独立通关！完成全部步骤与互动关卡后，本专题即计为「已掌握」。'
                  : passedThisAttempt
                  ? `已达到 ${passScore}/${questions.length} 达标线！${!prog.browseCompleted || !prog.checkpointsCompleted ? '请确保补齐全部动画步骤与互动关卡，即可获得本专题「已掌握」标记。' : '本专题已达到掌握标准！'}`
                  : `需至少答对 ${passScore}/${questions.length} 题才算测验达标（当前未计入已掌握）。请复盘上方解析，再点「重做测验」重新洗牌挑战。`}
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="quiz-retry-btn">🔄 重做测验（重新洗牌）</button>
              <button type="button" class="btn btn-secondary btn-sm" id="quiz-report-btn">📄 查看成绩单</button>
              ${onNextModule ? '<button type="button" class="btn btn-primary btn-sm" id="quiz-next-mod-btn">下一专题 →</button>' : ''}
            </div>
          </div>
        ` : ''}
      </section>
    `;

    container.querySelector('#quiz-mode-independent')?.addEventListener('click', () => {
      if (quizMode === 'independent') return;
      quizMode = 'independent';
      hintLevels.clear();
      render();
    });

    container.querySelector('#quiz-mode-practice')?.addEventListener('click', () => {
      if (quizMode === 'practice') return;
      quizMode = 'practice';
      render();
    });

    container.querySelectorAll('[data-opt-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.q;
        const optId = btn.dataset.optId;
        answers.set(qId, optId);

        if (answers.size === preparedQuestions.length && !submitted) {
          submitted = true;
          let finalScore = 0;
          let finalIndep = 0;
          let finalHinted = 0;
          for (const q of preparedQuestions) {
            const usedH = (hintLevels.get(q.id) || 0) > 0;
            if (usedH) finalHinted++;
            if (answers.get(q.id) === q.correctOptionId) {
              finalScore++;
              if (quizMode === 'independent' && !usedH) finalIndep++;
            }
          }
          attemptCounter++;
          stateManager.saveQuizResult(
            moduleData.id,
            finalScore,
            preparedQuestions.length,
            moduleData.steps.length,
            {
              mode: quizMode,
              independentCount: finalIndep,
              hintedCount: finalHinted,
              seed: activeSeed
            }
          );
          const passed = finalScore >= passScore;
          showToast(
            passed
              ? `测验达标已保存：${finalScore}/${preparedQuestions.length} 题`
              : `测验记录已保存：${finalScore}/${preparedQuestions.length} 题（未达 ${passScore} 题掌握线）`
          );
        }
        render();
      });
    });

    container.querySelectorAll('[data-hint-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.hintQ;
        hintLevels.set(qId, (hintLevels.get(qId) || 0) + 1);
        render();
      });
    });

    container.querySelectorAll('[data-speak-exp]').forEach(btn => {
      btn.addEventListener('click', () => {
        const q = questions.find(item => item.id === btn.dataset.speakExp);
        if (q && audioEngine) {
          audioEngine.speakFallback(q.explanation);
        }
      });
    });

    container.querySelector('#quiz-retry-btn')?.addEventListener('click', () => {
      answers.clear();
      hintLevels.clear();
      submitted = false;
      buildAttemptQuestions();
      render();
    });

    container.querySelector('#quiz-report-btn')?.addEventListener('click', () => onOpenReport?.());
    container.querySelector('#quiz-next-mod-btn')?.addEventListener('click', () => onNextModule?.());
  }

  render();
}

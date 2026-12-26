/* ==========================================================================
   End-of-Module Quiz Runner with Progressive Hints & Score Persistence
   ========================================================================== */

import { stateManager, showToast } from '../state.js';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function mountQuizPanel(container, { moduleData, audioEngine, onOpenReport, onNextModule }) {
  const questions = moduleData.quiz || [];
  if (!questions.length) {
    container.innerHTML = '';
    return;
  }

  const answers = new Map(); // qId -> selectedIndex
  const hintLevels = new Map(); // qId -> revealed hint count
  let submitted = false;

  function render() {
    const prog = stateManager.getModuleProgress(moduleData);
    const correctCount = questions.reduce((acc, q) => acc + (answers.get(q.id) === q.correctIndex ? 1 : 0), 0);

    container.innerHTML = `
      <section class="quiz-section" id="module-quiz-section" aria-label="随堂测验">
        <div class="quiz-header">
          <div>
            <h2>📝 随堂巩固测验（共 ${questions.length} 题）</h2>
            <small style="color:var(--text-muted);">答不确定可以先点“💡 给我一点提示”，做完自动记入本地成绩单</small>
          </div>
          ${prog.quizBest !== null ? `<span class="module-status-pill is-done">历史最高：${prog.quizBest}/${questions.length} 题</span>` : ''}
        </div>

        ${questions.map((q, idx) => {
          const picked = answers.get(q.id);
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;
          const shownHints = hintLevels.get(q.id) || 0;
          const hints = q.hints || [];

          return `
            <div class="quiz-question-card" data-qid="${escapeHtml(q.id)}">
              <p class="quiz-q-title">${idx + 1}. ${escapeHtml(q.question)}</p>
              <div class="quiz-options">
                ${q.options.map((opt, optIdx) => {
                  let cls = 'quiz-opt-btn';
                  if (isAnswered) {
                    if (optIdx === q.correctIndex) cls += ' is-correct';
                    else if (optIdx === picked) cls += ' is-wrong';
                  }
                  return `
                    <button type="button" class="${cls}" data-q="${escapeHtml(q.id)}" data-opt="${optIdx}" ${isAnswered ? 'disabled' : ''}>
                      <span class="quiz-opt-letter">${LETTERS[optIdx] || optIdx + 1}</span>
                      <span>${escapeHtml(opt)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${!isAnswered && hints.length > 0 ? `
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
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                    <strong style="color:${isCorrect ? 'var(--accent-emerald)' : 'var(--arrow-color)'};">
                      ${isCorrect ? '✅ 回答正确！' : `❌ 正确答案是 ${LETTERS[q.correctIndex]}`}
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
              <strong>🎉 本章测验完成：答对 ${correctCount} / ${questions.length} 题</strong>
              <div style="font-size:0.84rem;color:var(--text-secondary);">
                ${correctCount === questions.length ? '满分通关！你已经彻底吃透这个反应机理的核心逻辑！' : '很棒的练习！回看上面的错题解析，再刷一次就能拿满分。'}
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" id="quiz-retry-btn">🔄 重做测验</button>
              <button type="button" class="btn btn-secondary btn-sm" id="quiz-report-btn">📄 查看成绩单</button>
              ${onNextModule ? '<button type="button" class="btn btn-primary btn-sm" id="quiz-next-mod-btn">下一专题 →</button>' : ''}
            </div>
          </div>
        ` : ''}
      </section>
    `;

    container.querySelectorAll('[data-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.q;
        const optIdx = Number(btn.dataset.opt);
        answers.set(qId, optIdx);

        if (answers.size === questions.length && !submitted) {
          submitted = true;
          const finalScore = questions.reduce((acc, q) => acc + (answers.get(q.id) === q.correctIndex ? 1 : 0), 0);
          stateManager.saveQuizResult(moduleData.id, finalScore, questions.length, moduleData.steps.length);
          showToast(`测验成绩已保存：${finalScore}/${questions.length} 题`);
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
      render();
    });

    container.querySelector('#quiz-report-btn')?.addEventListener('click', () => onOpenReport?.());
    container.querySelector('#quiz-next-mod-btn')?.addEventListener('click', () => onNextModule?.());
  }

  render();
}

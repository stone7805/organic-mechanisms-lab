/* ==========================================================================
   Module Learning Studio:
   2D Mechanism Canvas + 3D Viewer + Energy Curve + Synchronized Google Voice
   + Clickable Glossary/Atom Probe + 3-Tier Checkpoints + Blocks Lab + Quiz
   ========================================================================== */

import { stateManager, MODE_META, showToast } from '../state.js';
import { annotateGlossaryText, showGlossaryPopover, showAtomPopover } from '../glossary.js';
import { MechanismStage } from '../engines/svgAnimator.js';
import { EnergyChart } from '../engines/energyChart.js';
import { MoleculeViewer3D } from '../engines/viewer3d.js';
import { mountBlocksLab } from './blocksLabView.js';
import { mountQuizPanel } from './quizPanel.js';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function splitSentences(text) {
  const matches = String(text || '').match(/[^。！？；.!?\n]+[。！？；.!?\n]*/g);
  return matches && matches.length ? matches : [String(text || '')];
}

export function renderModuleView(container, {
  moduleData,
  adjacent,
  audioEngine,
  onBackHome,
  onOpenModule,
  onOpenQR,
  onOpenReport
}) {
  let stepIndex = 0;
  let activePane = '2d'; // '2d' | '3d'
  let autoAdvanceTimer = null;
  let currentCheckpointState = { solved: false, hintLevel: 0, wrongAttempts: 0, lastWrong: false };
  let stage2d = null;
  let energyChart = null;
  let viewer3d = null;
  let viewer3dLoaded = false;

  const totalSteps = moduleData.steps.length;

  container.innerHTML = `
    <div class="studio-topbar">
      <div class="studio-breadcrumb">
        <button type="button" class="btn btn-secondary btn-sm" id="btn-back-home">← 课程地图</button>
        <div class="studio-heading-block">
          <h1>${escapeHtml(moduleData.badge)} · ${escapeHtml(moduleData.title)}</h1>
          <div class="studio-heading-meta">
            <span>${escapeHtml(moduleData.titleEn)}</span>
            <span class="studio-eq-pill">${escapeHtml(moduleData.equation)}</span>
          </div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary btn-sm" id="btn-module-qr">📱 本页二维码</button>
      </div>
    </div>

    <div class="studio-layout">
      <!-- Left Sticky Visual Studio -->
      <div class="studio-left">
        ${Array.isArray(moduleData.scenarios) && moduleData.scenarios.length > 1 ? `
          <div class="scenario-switcher" id="scenario-switcher" role="tablist" aria-label="机理情境切换" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            ${moduleData.scenarios.map(sc => `
              <button type="button" class="btn btn-secondary btn-sm scenario-pill" data-scenario-id="${escapeHtml(sc.id)}" data-scenario-step="${sc.stepIndex}">
                ${escapeHtml(sc.label)}
              </button>
            `).join('')}
          </div>
        ` : ''}
        <div class="stage-card">
          <div class="stage-toolbar">
            <div class="view-tabs" role="tablist" aria-label="动画视角切换">
              <button type="button" class="view-tab is-active" data-pane="2d" id="tab-view-2d">2D 弯箭头动画</button>
              <button type="button" class="view-tab" data-pane="3d" id="tab-view-3d">🧊 3D 立体旋转</button>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="stage-tip" id="stage-tip-text">💡 点击画布任意原子查档案</span>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-replay-arrows" title="重播当前步骤电子流动">↻ 重播电子流</button>
            </div>
          </div>

          <div class="stage-viewport">
            <div class="stage-pane" id="pane-2d">
              <div class="stage-svg-host" id="svg-stage-host"></div>
            </div>
            <div class="stage-pane is-hidden" id="pane-3d">
              <div class="stage-3d-host" id="viewer-3d-host"></div>
              <div style="padding:8px 14px;border-top:1px solid var(--border-subtle);font-size:0.8rem;color:var(--text-muted);display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span><strong id="viewer-3d-title">${escapeHtml(moduleData.scene3d?.title || '3D 立体分子视角')}</strong></span>
                <span id="viewer-3d-caption">${escapeHtml(moduleData.scene3d?.caption || '手指或鼠标拖拽 360° 旋转')}</span>
              </div>
            </div>
          </div>

          <div class="playback-bar">
            <div class="playback-nav">
              <button type="button" class="btn btn-secondary btn-sm" id="btn-prev-step" title="上一步 (←)">← 上一步</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-play-voice" title="播放/暂停/继续配音讲解 (空格)">🔊 听讲解</button>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-stop-voice" title="停止并归零讲解" style="display:none;">⏹ 停止</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btn-next-step" title="下一步 (→)">下一步 →</button>
            </div>

            <div class="step-dots" id="step-dots-bar" aria-label="步骤进度"></div>

            <div class="audio-controls">
              <select class="rate-select" id="audio-rate-select" aria-label="语速调节" title="配音倍速">
                <option value="0.75">0.75x</option>
                <option value="1" selected>1.0x</option>
                <option value="1.25">1.25x</option>
                <option value="1.5">1.5x</option>
              </select>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-auto-play" title="自动连续播放全部步骤">▶ 连播</button>
            </div>
          </div>
        </div>

        <div class="energy-card" aria-label="反应进程能量曲线">
          <div class="energy-card-head">
            <span>📈 反应进程与能量曲线（Reaction Coordinate）</span>
            <small id="energy-delta-label">${escapeHtml(moduleData.energyProfile?.deltaHLabel || '')}</small>
          </div>
          <div id="energy-chart-host"></div>
        </div>
      </div>

      <!-- Right Column: Synchronized Narration, Interactive Checkpoints & Takeaways -->
      <div class="studio-right">
        <article class="narration-card" aria-label="同步讲解旁白">
          <div class="step-header-row">
            <div>
              <span class="step-index-tag" id="step-index-tag">第 1 / ${totalSteps} 步</span>
              <h2 class="step-title" id="step-title"></h2>
              <div class="step-title-en" id="step-title-en"></div>
            </div>
            <span class="audio-source-badge" id="audio-source-badge">🔊 谷歌语音就绪</span>
          </div>

          <div class="narration-body" id="narration-body"></div>

          <div id="audio-error-banner" role="status" aria-live="polite" style="display:none;margin-top:10px;padding:10px 12px;border-radius:var(--radius-sm);background:rgba(245,158,11,0.12);border:1px solid rgba(217,119,6,0.35);font-size:0.82rem;color:var(--text-primary);align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <span id="audio-error-text"></span>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-retry-voice">🔄 重试语音</button>
          </div>

          <div class="analogy-callout">
            <span style="font-size:1.15rem;" aria-hidden="true">💡</span>
            <div>
              <strong>秒懂核心类比：</strong>${escapeHtml(moduleData.analogy)}
              <div style="font-size:0.78rem;color:var(--text-muted);margin-top:3px;">
                提示：带虚线下划线的化学名词可随时点击查看零基础微词典；画布上任意原子可点击查看档案。
              </div>
            </div>
          </div>
        </article>

        <div id="checkpoint-host"></div>

        <section class="takeaways-card" aria-label="本专题核心要点">
          <h3>📌 3 句话记住本机理</h3>
          <ul class="takeaways-list">
            ${(moduleData.keyTakeaways || []).map(item => `<li>${annotateGlossaryText(item)}</li>`).join('')}
          </ul>
        </section>
      </div>
    </div>

    <div id="blocks-lab-host"></div>
    <div id="quiz-panel-host"></div>

    <nav class="module-bottom-nav" aria-label="专题切换">
      <div>
        ${adjacent.prev ? `<button type="button" class="btn btn-secondary" id="btn-prev-mod">← 上一专题：${escapeHtml(adjacent.prev.title)}</button>` : '<span></span>'}
      </div>
      <div>
        ${adjacent.next ? `<button type="button" class="btn btn-primary" id="btn-next-mod">下一专题：${escapeHtml(adjacent.next.title)} →</button>` : `<button type="button" class="btn btn-primary" id="btn-finish-report">🎉 全部学完！生成学习成绩单 →</button>`}
      </div>
    </nav>
  `;

  // Initialize Engines
  const svgHost = container.querySelector('#svg-stage-host');
  const energyHost = container.querySelector('#energy-chart-host');
  const viewer3dHost = container.querySelector('#viewer-3d-host');
  const rateSelect = container.querySelector('#audio-rate-select');
  const playBtn = container.querySelector('#btn-play-voice');
  const autoPlayBtn = container.querySelector('#btn-auto-play');
  const sourceBadge = container.querySelector('#audio-source-badge');

  rateSelect.value = String(stateManager.getState().playbackRate || 1);

  stage2d = new MechanismStage(svgHost, {
    onAtomClick: (atom, rect) => {
      audioEngine.unlock();
      showAtomPopover(atom, rect, stateManager.getState().mode, audioEngine);
    },
    onCheckpointResult: ({ correct, atom }) => {
      handleAtomCheckpointResult(correct, atom);
    }
  });
  stage2d.loadModule(moduleData);

  energyChart = new EnergyChart(energyHost);

  if (moduleData.hasBlocksLab) {
    mountBlocksLab(container.querySelector('#blocks-lab-host'), { audioEngine });
  }

  mountQuizPanel(container.querySelector('#quiz-panel-host'), {
    moduleData,
    audioEngine,
    onOpenReport,
    onNextModule: adjacent.next ? () => onOpenModule(adjacent.next.id) : null
  });

  function getCurrentStep() {
    return moduleData.steps[stepIndex];
  }

  function getCurrentAudioId() {
    const step = getCurrentStep();
    const mode = stateManager.getState().mode;
    return `${step.id}-${mode}`;
  }

  function getCurrentNarrationText() {
    const step = getCurrentStep();
    const mode = stateManager.getState().mode;
    return step.narration?.[mode] || step.narration?.highschool || step.narration?.beginner || '';
  }

  function clearAutoAdvance() {
    if (autoAdvanceTimer) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
  }

  function updateAudioButtonUI(status) {
    const mode = typeof status === 'string' ? status : (status ? 'playing' : 'idle');
    playBtn.textContent =
      mode === 'playing' ? '⏸ 暂停讲解' : mode === 'paused' ? '▶ 继续讲解' : '🔊 听讲解';
    const stopBtn = container.querySelector('#btn-stop-voice');
    if (stopBtn) {
      stopBtn.style.display = mode === 'idle' ? 'none' : '';
    }
    const isAuto = stateManager.getState().autoPlay;
    autoPlayBtn.classList.toggle('btn-primary', isAuto);
    autoPlayBtn.classList.toggle('btn-ghost', !isAuto);
    autoPlayBtn.textContent = isAuto ? '⏹ 停止连播' : '▶ 连播';
  }

  function highlightSentence(idx) {
    const spans = container.querySelectorAll('#narration-body .narration-sentence');
    spans.forEach((sp, i) => sp.classList.toggle('is-speaking', i === idx));
  }

  const errorBanner = container.querySelector('#audio-error-banner');
  const errorTextEl = container.querySelector('#audio-error-text');
  const stopBtn = container.querySelector('#btn-stop-voice');

  function hideAudioError() {
    if (errorBanner) errorBanner.style.display = 'none';
    if (errorTextEl) errorTextEl.textContent = '';
  }

  function showAudioError(message) {
    if (errorTextEl) {
      errorTextEl.textContent = `⚠️ ${message || '语音不可用，可直接阅读文字旁白或点击重试。'}`;
    }
    if (errorBanner) errorBanner.style.display = 'flex';
  }

  function updateAudioSourceBadge() {
    const st = audioEngine.getState();
    if (st.paused) {
      sourceBadge.textContent =
        st.source === 'browser-tts'
          ? '⏸ 浏览器语音已暂停（恢复可能从本句重读）'
          : '⏸ MP3 已暂停（可从停顿处继续）';
      return;
    }
    if (st.playing) {
      sourceBadge.textContent = st.source === 'google-mp3' ? '🔊 Google 语音 MP3' : '🔊 浏览器语音朗读';
      return;
    }
    if (!st.manifestLoaded) {
      sourceBadge.textContent = '⏳ 语音索引加载中（可直接阅读）';
      return;
    }
    const hasPre = audioEngine.hasClip(getCurrentAudioId());
    sourceBadge.textContent = hasPre ? '🔊 Google 语音 MP3' : '🔊 浏览器语音回退';
  }

  function speakCurrentStep(andAutoAdvance = false) {
    clearAutoAdvance();
    hideAudioError();
    audioEngine.unlock();
    const text = getCurrentNarrationText();
    const audioId = getCurrentAudioId();
    const rate = Number(rateSelect.value) || 1.0;

    audioEngine.playStepAudio({
      audioId,
      text,
      rate,
      onStart: () => {
        hideAudioError();
        updateAudioButtonUI('playing');
        updateAudioSourceBadge();
      },
      onSentenceIndex: idx => highlightSentence(idx),
      onSourceChange: src => {
        if (src === 'google-mp3') {
          sourceBadge.textContent = '🔊 Google 语音 MP3';
        } else if (src === 'browser-tts') {
          sourceBadge.textContent = '🔊 浏览器语音朗读';
        } else if (src === 'error') {
          sourceBadge.textContent = '⚠️ 语音不可用';
        }
      },
      onError: err => {
        clearAutoAdvance();
        highlightSentence(-1);
        if (stateManager.getState().autoPlay) {
          stateManager.setAudioSettings({ autoPlay: false });
        }
        updateAudioButtonUI('idle');
        sourceBadge.textContent = '⚠️ 语音不可用';
        showAudioError(err?.message || '语音不可用，可直接阅读文字旁白或点击重试。');
      },
      onEnd: () => {
        highlightSentence(-1);
        updateAudioButtonUI('idle');
        updateAudioSourceBadge();
        if ((andAutoAdvance || stateManager.getState().autoPlay) && stepIndex < totalSteps - 1) {
          const step = getCurrentStep();
          // Pause auto-advance if there's an unsolved interactive checkpoint so student can try it!
          if (step.checkpoint && !currentCheckpointState.solved) {
            stateManager.setAudioSettings({ autoPlay: false });
            updateAudioButtonUI('idle');
            showToast('到达互动小关卡，先动手挑战一下再继续吧！');
            return;
          }
          autoAdvanceTimer = window.setTimeout(() => {
            goToStep(stepIndex + 1, { autoSpeak: true });
          }, 900);
        } else if (stateManager.getState().autoPlay && stepIndex === totalSteps - 1) {
          stateManager.setAudioSettings({ autoPlay: false });
          updateAudioButtonUI('idle');
        }
      }
    });
  }

  function renderStepDots() {
    const prog = stateManager.getModuleProgress(moduleData);
    const bar = container.querySelector('#step-dots-bar');
    bar.innerHTML = moduleData.steps.map((s, idx) => {
      const visited = prog.visitedSteps.includes(idx);
      return `<button type="button" class="step-dot ${idx === stepIndex ? 'is-active' : ''} ${visited ? 'is-visited' : ''}" data-step="${idx}" title="第 ${idx + 1} 步：${escapeHtml(s.title)}" aria-label="跳转到第 ${idx + 1} 步"></button>`;
    }).join('');

    bar.querySelectorAll('.step-dot').forEach(dot => {
      dot.addEventListener('click', () => goToStep(Number(dot.dataset.step)));
    });
  }

  function renderNarration() {
    const step = getCurrentStep();
    const mode = stateManager.getState().mode;
    const text = getCurrentNarrationText();
    const sentences = splitSentences(text);

    container.querySelector('#step-index-tag').textContent = `第 ${stepIndex + 1} / ${totalSteps} 步 · ${MODE_META[mode].icon} ${MODE_META[mode].shortLabel}`;
    container.querySelector('#step-title').textContent = step.title;
    container.querySelector('#step-title-en').textContent = step.titleEn || '';

    const bodyEl = container.querySelector('#narration-body');
    bodyEl.innerHTML = sentences
      .map((sent, i) => `<span class="narration-sentence" data-sent-idx="${i}">${annotateGlossaryText(sent)}</span>`)
      .join('');

    updateAudioSourceBadge();
  }

  function renderCheckpoint() {
    const host = container.querySelector('#checkpoint-host');
    const step = getCurrentStep();
    const cp = step.checkpoint;

    if (!cp) {
      host.innerHTML = '';
      stage2d.clearCheckpoint();
      return;
    }

    const prog = stateManager.getModuleProgress(moduleData);
    const savedDetail = prog.checkpointDetails?.[cp.id] || null;
    if (prog.completedCheckpoints.includes(cp.id)) {
      currentCheckpointState.solved = true;
    }
    const solvedIndependently = savedDetail
      ? savedDetail.independent
      : (currentCheckpointState.solved && currentCheckpointState.hintLevel === 0 && currentCheckpointState.wrongAttempts === 0);

    const hints = cp.hints || [];
    const shownHints = hints.slice(0, currentCheckpointState.hintLevel);

    host.innerHTML = `
      <section class="checkpoint-card ${currentCheckpointState.solved ? 'is-solved' : ''}" aria-label="互动小挑战">
        <div class="checkpoint-head">
          <span class="checkpoint-badge">${
            currentCheckpointState.solved
              ? (solvedIndependently ? '✅ 独立通关' : '✅ 提示辅助通关')
              : '🎯 动画互动挑战'
          }</span>
          ${!currentCheckpointState.solved && cp.type === 'click-atom' ? '<small style="color:var(--accent-sky);font-weight:600;">请在左侧 2D 画布上直接点击原子</small>' : ''}
        </div>
        <p class="checkpoint-prompt">${escapeHtml(cp.prompt)}</p>

        ${cp.type === 'choice' ? `
          <div class="checkpoint-choices">
            ${(cp.choices || []).map(ch => `
              <button type="button" class="choice-btn ${currentCheckpointState.solved && ch.id === cp.correctChoiceId ? 'is-correct' : ''}"
                data-cp-choice="${escapeHtml(ch.id)}" ${currentCheckpointState.solved ? 'disabled' : ''}>
                ${escapeHtml(ch.text)}
              </button>
            `).join('')}
          </div>
        ` : ''}

        ${!currentCheckpointState.solved ? `
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            ${currentCheckpointState.hintLevel < hints.length ? `
              <button type="button" class="btn btn-secondary btn-sm" id="btn-cp-hint">
                💡 需要提示（第 ${currentCheckpointState.hintLevel + 1}/${hints.length} 级支架）
              </button>
            ` : ''}
            ${cp.type === 'click-atom' && activePane === '3d' ? `
              <button type="button" class="btn btn-accent btn-sm" id="btn-cp-goto-2d">切回 2D 画布点选</button>
            ` : ''}
          </div>
        ` : ''}

        ${shownHints.length > 0 && !currentCheckpointState.solved ? `
          <div class="hint-ladder">
            ${shownHints.map((h, i) => `
              <div class="hint-box"><strong>脚手架第 ${i + 1} 级提示：</strong>${escapeHtml(h)}</div>
            `).join('')}
          </div>
        ` : ''}

        ${currentCheckpointState.lastWrong && !currentCheckpointState.solved ? `
          <div class="checkpoint-feedback is-retry">再观察一下哦！已为你自动解锁更清晰的提示，大胆试一试。</div>
        ` : ''}

        ${currentCheckpointState.solved ? `
          <div class="checkpoint-feedback is-ok">🌟 ${escapeHtml(cp.successText || '太棒了，准确命中关键位点！')}</div>
        ` : ''}
      </section>
    `;

    // Bind checkpoint actions
    if (!currentCheckpointState.solved && cp.type === 'click-atom') {
      stage2d.activateCheckpoint(cp);
      if (currentCheckpointState.hintLevel >= 2) {
        stage2d.revealCheckpointHint(currentCheckpointState.hintLevel);
      }
    } else {
      stage2d.clearCheckpoint();
    }

    host.querySelector('#btn-cp-hint')?.addEventListener('click', () => {
      currentCheckpointState.hintLevel = Math.min(hints.length, currentCheckpointState.hintLevel + 1);
      if (cp.type === 'click-atom') {
        stage2d.revealCheckpointHint(currentCheckpointState.hintLevel);
      }
      renderCheckpoint();
    });

    host.querySelector('#btn-cp-goto-2d')?.addEventListener('click', () => switchPane('2d'));

    host.querySelectorAll('[data-cp-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.cpChoice;
        if (picked === cp.correctChoiceId) {
          currentCheckpointState.solved = true;
          currentCheckpointState.lastWrong = false;
          stateManager.markCheckpointDone(moduleData.id, cp.id, {
            hintLevel: currentCheckpointState.hintLevel,
            wrongAttempts: currentCheckpointState.wrongAttempts
          });
          showToast(currentCheckpointState.hintLevel === 0 && currentCheckpointState.wrongAttempts === 0 ? '独立通关互动关卡！' : '提示辅助通关互动关卡！');
        } else {
          currentCheckpointState.wrongAttempts += 1;
          currentCheckpointState.lastWrong = true;
          currentCheckpointState.hintLevel = Math.min(hints.length, currentCheckpointState.hintLevel + 1);
        }
        renderCheckpoint();
      });
    });
  }

  function handleAtomCheckpointResult(correct) {
    const cp = getCurrentStep().checkpoint;
    if (!cp) return;
    if (correct) {
      currentCheckpointState.solved = true;
      currentCheckpointState.lastWrong = false;
      stateManager.markCheckpointDone(moduleData.id, cp.id, {
        hintLevel: currentCheckpointState.hintLevel,
        wrongAttempts: currentCheckpointState.wrongAttempts
      });
      showToast(currentCheckpointState.hintLevel === 0 && currentCheckpointState.wrongAttempts === 0 ? '独立精准命中！互动挑战通关 🎉' : '精准命中（提示辅助通关）🎉');
      renderCheckpoint();
    } else {
      currentCheckpointState.wrongAttempts += 1;
      currentCheckpointState.lastWrong = true;
      currentCheckpointState.hintLevel = Math.min((cp.hints || []).length, currentCheckpointState.hintLevel + 1);
      stage2d.revealCheckpointHint(currentCheckpointState.hintLevel);
      renderCheckpoint();
    }
  }

  function getEffectiveEnergyProfile(step) {
    return step?.energyProfile || moduleData.energyProfile;
  }

  function getEffectiveScene3D(step) {
    const base = moduleData.scene3d || {};
    const stepScene = step?.scene3d || null;
    const id = stepScene?.id || base.id || moduleData.id;
    const map = base.stepProgressMap;
    const progress =
      stepScene?.progress !== undefined
        ? stepScene.progress
        : Array.isArray(map) && map[stepIndex] !== undefined
        ? map[stepIndex]
        : (totalSteps > 1 ? stepIndex / (totalSteps - 1) : 0);
    return {
      id,
      progress,
      title: stepScene?.title || base.title || '3D 立体分子视角',
      caption: stepScene?.caption || base.caption || '手指或鼠标拖拽 360° 旋转'
    };
  }

  let active3DSceneId = null;

  function syncScenarioUI(step) {
    const switcher = container.querySelector('#scenario-switcher');
    if (switcher && step?.scenarioId) {
      switcher.querySelectorAll('.scenario-pill').forEach(btn => {
        const isActive = btn.dataset.scenarioId === step.scenarioId;
        btn.classList.toggle('btn-primary', isActive);
        btn.classList.toggle('btn-secondary', !isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
    }
    const deltaEl = container.querySelector('#energy-delta-label');
    const effEnergy = getEffectiveEnergyProfile(step);
    if (deltaEl) {
      deltaEl.textContent = effEnergy?.deltaHLabel || '';
    }
    const eff3d = getEffectiveScene3D(step);
    const titleEl = container.querySelector('#viewer-3d-title');
    const capEl = container.querySelector('#viewer-3d-caption');
    if (titleEl) titleEl.textContent = eff3d.title;
    if (capEl) capEl.textContent = eff3d.caption;
  }

  function sync3DToStep() {
    const step = getCurrentStep();
    const eff3d = getEffectiveScene3D(step);
    syncScenarioUI(step);
    if (!viewer3d || !viewer3dLoaded) return;
    if (active3DSceneId !== eff3d.id) {
      viewer3d.loadScene(eff3d.id, eff3d.progress);
      active3DSceneId = eff3d.id;
    } else {
      viewer3d.setProgress(eff3d.progress);
    }
  }

  function switchPane(pane) {
    activePane = pane;
    container.querySelector('#tab-view-2d').classList.toggle('is-active', pane === '2d');
    container.querySelector('#tab-view-3d').classList.toggle('is-active', pane === '3d');
    container.querySelector('#pane-2d').classList.toggle('is-hidden', pane !== '2d');
    container.querySelector('#pane-3d').classList.toggle('is-hidden', pane !== '3d');
    container.querySelector('#btn-replay-arrows').style.display = pane === '2d' ? '' : 'none';
    container.querySelector('#stage-tip-text').textContent = pane === '2d'
      ? '💡 点击画布任意原子查档案'
      : '👆 拖拽画布 360° 观察立体构型';

    if (pane === '3d') {
      const eff3d = getEffectiveScene3D(getCurrentStep());
      if (!viewer3d) {
        viewer3d = new MoleculeViewer3D(viewer3dHost);
        viewer3d.loadScene(eff3d.id, eff3d.progress);
        active3DSceneId = eff3d.id;
        viewer3dLoaded = true;
      } else {
        viewer3d.resize();
        sync3DToStep();
      }
    }
  }

  function goToStep(nextIdx, { animate = true, autoSpeak = false } = {}) {
    clearAutoAdvance();
    hideAudioError();
    audioEngine.stop();
    updateAudioButtonUI('idle');

    stepIndex = Math.max(0, Math.min(totalSteps - 1, nextIdx));
    currentCheckpointState = { solved: false, hintLevel: 0, wrongAttempts: 0, lastWrong: false };

    stateManager.markStepVisited(moduleData.id, stepIndex, totalSteps);
    const step = getCurrentStep();
    const mode = stateManager.getState().mode;
    const effEnergy = getEffectiveEnergyProfile(step);

    stage2d.renderStep(stepIndex, { mode, animate });
    energyChart.render(effEnergy, step.energyX ?? (stepIndex / Math.max(1, totalSteps - 1)) * 90 + 5);
    sync3DToStep();
    renderStepDots();
    renderNarration();
    renderCheckpoint();

    container.querySelector('#btn-prev-step').disabled = stepIndex === 0;
    container.querySelector('#btn-next-step').disabled = stepIndex === totalSteps - 1;

    if (autoSpeak) {
      speakCurrentStep(true);
    }
  }

  // Click delegation for glossary underlined terms anywhere inside module view
  container.addEventListener('click', e => {
    const termBtn = e.target.closest('.glossary-term');
    if (termBtn) {
      e.stopPropagation();
      audioEngine.unlock();
      showGlossaryPopover(termBtn.dataset.term, termBtn, audioEngine);
    }
  });

  // Scenario switcher (e.g. E2 vs E1)
  container.querySelector('#scenario-switcher')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-scenario-step]');
    if (!btn) return;
    goToStep(Number(btn.dataset.scenarioStep));
  });

  // UI Button Listeners
  container.querySelector('#btn-back-home')?.addEventListener('click', () => onBackHome());
  container.querySelector('#btn-module-qr')?.addEventListener('click', () => onOpenQR(moduleData.id));
  container.querySelector('#tab-view-2d')?.addEventListener('click', () => switchPane('2d'));
  container.querySelector('#tab-view-3d')?.addEventListener('click', () => switchPane('3d'));
  container.querySelector('#btn-replay-arrows')?.addEventListener('click', () => stage2d.replayArrows());

  container.querySelector('#btn-prev-step')?.addEventListener('click', () => goToStep(stepIndex - 1));
  container.querySelector('#btn-next-step')?.addEventListener('click', () => goToStep(stepIndex + 1));

  playBtn.addEventListener('click', () => {
    const st = audioEngine.getState();
    if (st.playing) {
      clearAutoAdvance();
      if (audioEngine.pause()) {
        updateAudioButtonUI('paused');
        updateAudioSourceBadge();
      }
    } else if (st.paused) {
      if (audioEngine.resume()) {
        updateAudioButtonUI('playing');
        updateAudioSourceBadge();
      } else {
        speakCurrentStep(false);
      }
    } else {
      speakCurrentStep(false);
    }
  });

  stopBtn?.addEventListener('click', () => {
    clearAutoAdvance();
    if (stateManager.getState().autoPlay) {
      stateManager.setAudioSettings({ autoPlay: false });
    }
    audioEngine.stop();
    highlightSentence(-1);
    updateAudioButtonUI('idle');
    updateAudioSourceBadge();
  });

  container.querySelector('#btn-retry-voice')?.addEventListener('click', () => {
    speakCurrentStep(false);
  });

  autoPlayBtn.addEventListener('click', () => {
    const nextAuto = !stateManager.getState().autoPlay;
    stateManager.setAudioSettings({ autoPlay: nextAuto });
    const st = audioEngine.getState();
    updateAudioButtonUI(st.playing ? 'playing' : st.paused ? 'paused' : 'idle');
    if (nextAuto) {
      speakCurrentStep(true);
    } else {
      clearAutoAdvance();
      audioEngine.stop();
      highlightSentence(-1);
      updateAudioButtonUI('idle');
      updateAudioSourceBadge();
    }
  });

  rateSelect.addEventListener('change', () => {
    const r = Number(rateSelect.value) || 1.0;
    stateManager.setAudioSettings({ playbackRate: r });
    audioEngine.setRate(r);
  });

  container.querySelector('#btn-prev-mod')?.addEventListener('click', () => onOpenModule(adjacent.prev.id));
  container.querySelector('#btn-next-mod')?.addEventListener('click', () => onOpenModule(adjacent.next.id));
  container.querySelector('#btn-finish-report')?.addEventListener('click', () => onOpenReport());

  // Update audio badge once async manifest fetch resolves (F14)
  const unsubManifest = audioEngine.onManifestReady(() => {
    updateAudioSourceBadge();
  });

  // React to global Mode / Theme switches live!
  const unsubState = stateManager.subscribe((st, changeType) => {
    if (changeType === 'mode') {
      stage2d.setMode(st.mode);
      renderNarration();
      if (audioEngine.getState().playing) {
        speakCurrentStep(st.autoPlay);
      }
    } else if (changeType === 'theme') {
      const curStep = getCurrentStep();
      stage2d.renderStep(stepIndex, { mode: st.mode, animate: false });
      energyChart.render(getEffectiveEnergyProfile(curStep), curStep.energyX ?? 10);
      if (viewer3d) viewer3d.resize();
    }
  });

  // Keyboard shortcuts for classroom projection
  const onKeyDown = e => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (document.querySelector('.modal-backdrop')) return;
    if (e.key === 'ArrowRight') {
      if (stepIndex < totalSteps - 1) goToStep(stepIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      if (stepIndex > 0) goToStep(stepIndex - 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      playBtn.click();
    }
  };
  window.addEventListener('keydown', onKeyDown);

  // Initial render of Step 0
  goToStep(0, { animate: false });

  // Return cleanup hook
  return () => {
    clearAutoAdvance();
    audioEngine.stop();
    stateManager.setAudioSettings({ autoPlay: false });
    unsubManifest();
    unsubState();
    window.removeEventListener('keydown', onKeyDown);
    if (stage2d) stage2d.destroy();
    if (viewer3d) viewer3d.destroy();
  };
}

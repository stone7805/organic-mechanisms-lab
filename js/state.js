/* ==========================================================================
   Local State, Multi-Learner Isolation & Mastery Engine
   (Zero Login, localStorage only)
   ========================================================================== */

const STORAGE_KEY = 'organic_mechanisms_lab_v1';
export const MASTERY_QUIZ_THRESHOLD = 0.75; // >= 75% (e.g., 3/4 on 4-question quizzes)

export const MODES = {
  BEGINNER: 'beginner',
  HIGHSCHOOL: 'highschool',
  PRO: 'pro'
};

export const MODE_META = {
  beginner: {
    label: '零基础启蒙',
    shortLabel: '零基础',
    icon: '🌱',
    desc: '连初三化学也没学过也能懂：元素标中文名，全生活类比'
  },
  highschool: {
    label: '高一衔接',
    shortLabel: '高一衔接',
    icon: '📘',
    desc: '形象比喻结合极性键、弯箭头与核心化学概念'
  },
  pro: {
    label: '大学专业术语',
    shortLabel: '专业术语',
    icon: '🎓',
    desc: '完整规范的中英双语有机化学机理表述'
  }
};

function makeLearnerId() {
  return `learner-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function createEmptyLearner(id, name = '', className = '', progress = {}) {
  const now = new Date().toISOString();
  return {
    id: id || makeLearnerId(),
    name: String(name || '').trim().slice(0, 24),
    className: String(className || '').trim().slice(0, 28),
    createdAt: now,
    updatedAt: now,
    progress: progress && typeof progress === 'object' ? progress : {}
  };
}

function hasAnyProgress(progress) {
  if (!progress || typeof progress !== 'object') return false;
  return Object.values(progress).some(entry => {
    if (!entry || typeof entry !== 'object') return false;
    return (
      (Array.isArray(entry.visitedSteps) && entry.visitedSteps.length > 0) ||
      (Array.isArray(entry.completedCheckpoints) && entry.completedCheckpoints.length > 0) ||
      entry.quizBest !== null && entry.quizBest !== undefined ||
      entry.quizFirst !== null && entry.quizFirst !== undefined
    );
  });
}

function defaultState() {
  const defaultLearner = createEmptyLearner('learner-default', '', '', {});
  return {
    schemaVersion: 2,
    mode: MODES.HIGHSCHOOL,
    theme: 'light',
    audioEnabled: true,
    autoPlay: false,
    playbackRate: 1.0,
    starterPath: null, // 'zero' | 'highschool' | 'direct'
    activeLearnerId: defaultLearner.id,
    learners: {
      [defaultLearner.id]: defaultLearner
    },
    // Active learner mirrors (kept in sync automatically)
    studentName: '',
    studentClass: '',
    progress: defaultLearner.progress
  };
}

function getStorage() {
  if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  if (typeof globalThis !== 'undefined' && globalThis.localStorage) return globalThis.localStorage;
  return null;
}

export class StateManager {
  constructor() {
    this.state = this._load();
    this.listeners = new Set();
    this._syncActiveMirrors();
    this._applyTheme(this.state.theme);
  }

  _load() {
    try {
      const storage = getStorage();
      const raw = storage ? storage.getItem(STORAGE_KEY) : null;
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();

      // Migrate v1 single-profile storage cleanly into v2 multi-learner store
      if (!parsed.learners || typeof parsed.learners !== 'object' || Object.keys(parsed.learners).length === 0) {
        const legacyLearner = createEmptyLearner(
          'learner-default',
          parsed.studentName || '',
          parsed.studentClass || '',
          parsed.progress || {}
        );
        return {
          ...base,
          ...parsed,
          schemaVersion: 2,
          activeLearnerId: legacyLearner.id,
          learners: { [legacyLearner.id]: legacyLearner },
          studentName: legacyLearner.name,
          studentClass: legacyLearner.className,
          progress: legacyLearner.progress
        };
      }

      const learners = {};
      for (const [id, rec] of Object.entries(parsed.learners)) {
        if (!rec || typeof rec !== 'object') continue;
        learners[id] = {
          id: rec.id || id,
          name: String(rec.name || '').trim().slice(0, 24),
          className: String(rec.className || '').trim().slice(0, 28),
          createdAt: rec.createdAt || new Date().toISOString(),
          updatedAt: rec.updatedAt || new Date().toISOString(),
          progress: rec.progress && typeof rec.progress === 'object' ? rec.progress : {}
        };
      }

      const activeId =
        parsed.activeLearnerId && learners[parsed.activeLearnerId]
          ? parsed.activeLearnerId
          : Object.keys(learners)[0];

      return {
        ...base,
        ...parsed,
        schemaVersion: 2,
        activeLearnerId: activeId,
        learners
      };
    } catch {
      return defaultState();
    }
  }

  _syncActiveMirrors() {
    if (!this.state.learners || Object.keys(this.state.learners).length === 0) {
      const fresh = createEmptyLearner('learner-default');
      this.state.learners = { [fresh.id]: fresh };
      this.state.activeLearnerId = fresh.id;
    }
    let active = this.state.learners[this.state.activeLearnerId];
    if (!active) {
      const firstId = Object.keys(this.state.learners)[0];
      this.state.activeLearnerId = firstId;
      active = this.state.learners[firstId];
    }
    this.state.studentName = active.name;
    this.state.studentClass = active.className;
    this.state.progress = active.progress;
    return active;
  }

  _save() {
    try {
      this._syncActiveMirrors();
      const storage = getStorage();
      if (storage) {
        storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      }
    } catch {
      // Ignore private browsing quota errors gracefully
    }
  }

  _emit(changeType = 'change') {
    this._save();
    for (const fn of this.listeners) {
      try {
        fn(this.state, changeType);
      } catch (err) {
        console.error('State listener error:', err);
      }
    }
  }

  _applyTheme(theme) {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B1120' : '#0F766E');
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  getState() {
    this._syncActiveMirrors();
    return this.state;
  }

  setMode(mode) {
    if (!Object.values(MODES).includes(mode)) return;
    if (this.state.mode === mode) return;
    this.state.mode = mode;
    this._emit('mode');
  }

  setTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    this.state.theme = next;
    this._applyTheme(next);
    this._emit('theme');
  }

  toggleTheme() {
    this.setTheme(this.state.theme === 'dark' ? 'light' : 'dark');
  }

  setStarterPath(path) {
    this.state.starterPath = path;
    if (path === 'zero') {
      this.state.mode = MODES.BEGINNER;
    } else if (path === 'highschool') {
      this.state.mode = MODES.HIGHSCHOOL;
    } else if (path === 'direct') {
      this.state.mode = MODES.PRO;
    }
    this._emit('mode');
  }

  setAudioSettings(partial) {
    if (typeof partial.audioEnabled === 'boolean') this.state.audioEnabled = partial.audioEnabled;
    if (typeof partial.autoPlay === 'boolean') this.state.autoPlay = partial.autoPlay;
    if (typeof partial.playbackRate === 'number') this.state.playbackRate = partial.playbackRate;
    this._emit('audio');
  }

  /* ---- Multi-Learner Identity & Profile Isolation (F10) ---- */

  getActiveLearner() {
    return this._syncActiveMirrors();
  }

  listLearners() {
    this._syncActiveMirrors();
    return Object.values(this.state.learners)
      .map(l => ({
        id: l.id,
        name: l.name,
        className: l.className,
        createdAt: l.createdAt,
        updatedAt: l.updatedAt,
        isActive: l.id === this.state.activeLearnerId,
        hasProgress: hasAnyProgress(l.progress)
      }))
      .sort((a, b) => (a.isActive === b.isActive ? (b.updatedAt || '').localeCompare(a.updatedAt || '') : a.isActive ? -1 : 1));
  }

  /**
   * Explicitly corrects the name/class of the CURRENT learner without changing
   * learner ID or clearing/transferring progress.
   */
  updateCurrentLearnerProfile(name, cls) {
    const active = this._syncActiveMirrors();
    active.name = String(name || '').trim().slice(0, 24);
    active.className = String(cls || '').trim().slice(0, 28);
    active.updatedAt = new Date().toISOString();
    this._syncActiveMirrors();
    this._emit('profile');
    return active;
  }

  /**
   * Creates a brand-new isolated learner record with empty progress and activates it,
   * preserving all previous learners' records for later switching/recovery.
   */
  createLearner(name = '', cls = '') {
    const fresh = createEmptyLearner(makeLearnerId(), name, cls, {});
    this.state.learners[fresh.id] = fresh;
    this.state.activeLearnerId = fresh.id;
    this._syncActiveMirrors();
    this._emit('profile');
    return fresh;
  }

  /**
   * Switches active learner to an existing saved learner by ID, restoring their
   * isolated progress records.
   */
  switchLearner(learnerId) {
    if (!learnerId || !this.state.learners[learnerId]) return null;
    this.state.activeLearnerId = learnerId;
    const active = this._syncActiveMirrors();
    this._emit('profile');
    return active;
  }

  /**
   * Safe profile setter:
   * - options.mode === 'rename': explicitly corrects current learner's name/class in place.
   * - options.mode === 'new': always creates a new blank learner.
   * - Default ('auto'): if current learner already has a distinct non-empty identity AND
   *   recorded progress, isolates progress by switching to a matching saved learner or
   *   creating a new blank learner instead of leaking the previous person's scores.
   */
  setStudentProfile(name, cls, options = {}) {
    const cleanName = String(name || '').trim().slice(0, 24);
    const cleanCls = String(cls || '').trim().slice(0, 28);
    const mode = options.mode || 'auto';

    if (mode === 'rename') {
      return this.updateCurrentLearnerProfile(cleanName, cleanCls);
    }
    if (mode === 'new') {
      return this.createLearner(cleanName, cleanCls);
    }

    const active = this._syncActiveMirrors();
    const identityChanged =
      Boolean(active.name) &&
      Boolean(cleanName) &&
      (active.name !== cleanName || (Boolean(active.className) && Boolean(cleanCls) && active.className !== cleanCls));

    if (identityChanged && hasAnyProgress(active.progress)) {
      const existing = Object.values(this.state.learners).find(
        l => l.id !== active.id && l.name === cleanName && (!cleanCls || !l.className || l.className === cleanCls)
      );
      if (existing) {
        if (cleanCls && !existing.className) {
          existing.className = cleanCls;
          existing.updatedAt = new Date().toISOString();
        }
        return this.switchLearner(existing.id);
      }
      return this.createLearner(cleanName, cleanCls);
    }

    return this.updateCurrentLearnerProfile(cleanName, cleanCls);
  }

  /* ---- Per-Module Progress, Checkpoints & Mastery (F09 & L5) ---- */

  _ensureModuleEntry(moduleId) {
    const active = this._syncActiveMirrors();
    if (!active.progress[moduleId]) {
      active.progress[moduleId] = {
        visitedSteps: [],
        completedCheckpoints: [],
        checkpointDetails: {},
        quizScore: null,
        quizTotal: 0,
        quizBest: null,
        quizIndependentBest: null,
        quizFirst: null,
        quizAttempts: 0,
        quizLastMode: null,
        lastUpdated: new Date().toISOString()
      };
    } else {
      const entry = active.progress[moduleId];
      if (!Array.isArray(entry.visitedSteps)) entry.visitedSteps = [];
      if (!Array.isArray(entry.completedCheckpoints)) entry.completedCheckpoints = [];
      if (!entry.checkpointDetails || typeof entry.checkpointDetails !== 'object') {
        entry.checkpointDetails = {};
      }
      if (entry.quizAttempts === undefined) entry.quizAttempts = entry.quizBest !== null ? 1 : 0;
      if (entry.quizFirst === undefined) entry.quizFirst = null;
      if (entry.quizIndependentBest === undefined) entry.quizIndependentBest = null;
      if (entry.quizLastMode === undefined) entry.quizLastMode = null;
    }
    return active.progress[moduleId];
  }

  markStepVisited(moduleId, stepIdx, totalSteps = 1) {
    const active = this._syncActiveMirrors();
    const entry = this._ensureModuleEntry(moduleId);
    if (!entry.visitedSteps.includes(stepIdx)) {
      entry.visitedSteps.push(stepIdx);
      entry.visitedSteps.sort((a, b) => a - b);
    }
    entry.totalStepsSnapshot = Math.max(entry.totalStepsSnapshot || 0, Number(totalSteps) || 0);
    entry.lastUpdated = new Date().toISOString();
    active.updatedAt = entry.lastUpdated;
    this._emit('progress');
  }

  markCheckpointDone(moduleId, checkpointId, meta = {}) {
    const active = this._syncActiveMirrors();
    const entry = this._ensureModuleEntry(moduleId);
    const hintLevel = Number(meta.hintLevel || 0);
    const wrongAttempts = Number(meta.wrongAttempts || 0);
    const isIndependent = meta.independent !== undefined
      ? Boolean(meta.independent)
      : (hintLevel === 0 && wrongAttempts === 0);

    let changed = false;
    if (!entry.completedCheckpoints.includes(checkpointId)) {
      entry.completedCheckpoints.push(checkpointId);
      changed = true;
    }
    const prev = entry.checkpointDetails[checkpointId];
    if (!prev) {
      entry.checkpointDetails[checkpointId] = {
        solved: true,
        independent: isIndependent,
        maxHintLevel: hintLevel,
        wrongAttempts,
        solvedAt: new Date().toISOString()
      };
      changed = true;
    }
    if (changed) {
      entry.lastUpdated = new Date().toISOString();
      active.updatedAt = entry.lastUpdated;
      this._emit('progress');
    }
  }

  saveQuizResult(moduleId, score, total, totalSteps = 1, meta = {}) {
    const active = this._syncActiveMirrors();
    const entry = this._ensureModuleEntry(moduleId);
    const safeTotal = Math.max(0, Number(total) || 0);
    const safeScore = Math.max(0, Math.min(safeTotal, Number(score) || 0));
    const quizMode = meta.mode === 'practice' ? 'practice' : 'independent';
    const hintedCount = Math.max(0, Number(meta.hintedCount || 0));
    const independentCount =
      meta.independentCount !== undefined
        ? Math.max(0, Math.min(safeScore, Number(meta.independentCount) || 0))
        : (quizMode === 'independent' && hintedCount === 0 ? safeScore : Math.max(0, safeScore - hintedCount));

    entry.quizAttempts = (entry.quizAttempts || 0) + 1;
    entry.quizScore = safeScore;
    entry.quizTotal = safeTotal;
    entry.quizLastMode = quizMode;
    entry.quizBest = entry.quizBest === null ? safeScore : Math.max(entry.quizBest, safeScore);
    entry.quizIndependentBest =
      entry.quizIndependentBest === null
        ? independentCount
        : Math.max(entry.quizIndependentBest, independentCount);

    // Preserve immutable first submission so retries never erase initial performance
    if (!entry.quizFirst) {
      entry.quizFirst = {
        score: safeScore,
        total: safeTotal,
        independentCount,
        hintedCount,
        mode: quizMode,
        seed: meta.seed ?? null,
        timestamp: new Date().toISOString()
      };
    }

    entry.totalStepsSnapshot = Math.max(entry.totalStepsSnapshot || 0, Number(totalSteps) || 0);
    entry.lastUpdated = new Date().toISOString();
    active.updatedAt = entry.lastUpdated;
    this._emit('progress');
  }

  /**
   * Computes honest, separated browsing, checkpoint, quiz, and mastery metrics.
   * NEVER marks a module mastered/100% if steps are skipped, checkpoints are undone,
   * or quiz score is below the 75% mastery threshold (e.g., 0/4 is NEVER mastered).
   */
  getModuleProgress(moduleData) {
    const active = this._syncActiveMirrors();
    const id = typeof moduleData === 'string' ? moduleData : moduleData.id;
    const totalSteps =
      typeof moduleData === 'object' && Array.isArray(moduleData.steps)
        ? Math.max(1, moduleData.steps.length)
        : 1;
    const requiredCheckpointIds =
      typeof moduleData === 'object' && Array.isArray(moduleData.steps)
        ? moduleData.steps.filter(s => s && s.checkpoint && s.checkpoint.id).map(s => s.checkpoint.id)
        : [];
    const quizTotal =
      typeof moduleData === 'object' && Array.isArray(moduleData.quiz)
        ? moduleData.quiz.length
        : 0;

    const entry = active.progress[id];
    const checkpointsTotal = requiredCheckpointIds.length;
    const quizPassScore = quizTotal > 0 ? Math.ceil(quizTotal * MASTERY_QUIZ_THRESHOLD) : 0;

    if (!entry) {
      return {
        visitedSteps: [],
        completedCheckpoints: [],
        checkpointDetails: {},
        checkpointsTotal,
        checkpointsDone: 0,
        checkpointsIndependentDone: 0,
        checkpointsCompleted: checkpointsTotal === 0,
        browseCompleted: false,
        browsePercent: 0,
        quizScore: null,
        quizTotal,
        quizBest: null,
        quizIndependentBest: null,
        quizFirst: null,
        quizAttempts: 0,
        quizPassScore,
        quizTaken: false,
        quizPassed: false,
        quizBestPercent: 0,
        mastered: false,
        independentMastered: false,
        completed: false,
        status: 'not-started',
        percent: 0
      };
    }

    const validVisited = entry.visitedSteps.filter(i => Number.isInteger(i) && i >= 0 && i < totalSteps);
    const browseCompleted = validVisited.length >= totalSteps;
    const stepRatio = Math.min(1, validVisited.length / totalSteps);
    const browsePercent = Math.round(stepRatio * 100);

    const checkpointsDone =
      checkpointsTotal > 0
        ? requiredCheckpointIds.filter(cid => entry.completedCheckpoints.includes(cid)).length
        : entry.completedCheckpoints.length;
    const checkpointsIndependentDone =
      checkpointsTotal > 0
        ? requiredCheckpointIds.filter(cid => entry.checkpointDetails?.[cid]?.independent).length
        : 0;
    const checkpointsCompleted = checkpointsTotal === 0 || checkpointsDone >= checkpointsTotal;
    const cpRatio = checkpointsTotal > 0 ? Math.min(1, checkpointsDone / checkpointsTotal) : 1;

    const effectiveQuizTotal = quizTotal || entry.quizTotal || 0;
    const effectivePassScore = effectiveQuizTotal > 0 ? Math.ceil(effectiveQuizTotal * MASTERY_QUIZ_THRESHOLD) : 0;
    const quizTaken = entry.quizBest !== null && entry.quizBest !== undefined && effectiveQuizTotal > 0;
    const clampedBest = quizTaken ? Math.min(entry.quizBest, effectiveQuizTotal) : 0;
    const quizPassed = effectiveQuizTotal === 0 ? true : (quizTaken && clampedBest >= effectivePassScore);
    const quizScoreRatio = effectiveQuizTotal > 0 && quizTaken ? clampedBest / effectiveQuizTotal : 0;
    const quizBestPercent = Math.round(quizScoreRatio * 100);

    // Honest weighted composite percent — NEVER artificially boosted to 100 on completion!
    const percent =
      checkpointsTotal > 0
        ? Math.round(stepRatio * 30 + cpRatio * 20 + quizScoreRatio * 50)
        : Math.round(stepRatio * 40 + quizScoreRatio * 60);

    const mastered = browseCompleted && checkpointsCompleted && quizPassed;
    const firstPassedIndependently = Boolean(
      entry.quizFirst &&
      entry.quizFirst.mode === 'independent' &&
      entry.quizFirst.hintedCount === 0 &&
      entry.quizFirst.independentCount >= effectivePassScore
    );
    const independentMastered =
      mastered &&
      firstPassedIndependently &&
      (checkpointsTotal === 0 || checkpointsIndependentDone >= checkpointsTotal);

    let status = 'not-started';
    if (mastered) status = 'mastered';
    else if (browseCompleted || quizTaken || validVisited.length > 0 || checkpointsDone > 0) {
      status = browseCompleted && !quizPassed ? 'needs-quiz' : 'in-progress';
    }

    return {
      ...entry,
      visitedSteps: validVisited,
      checkpointsTotal,
      checkpointsDone,
      checkpointsIndependentDone,
      checkpointsCompleted,
      browseCompleted,
      browsePercent,
      quizTotal: effectiveQuizTotal,
      quizPassScore: effectivePassScore,
      quizTaken,
      quizPassed,
      quizBestPercent,
      mastered,
      independentMastered,
      completed: mastered,
      status,
      percent
    };
  }

  getOverallStats(modules) {
    let masteredModules = 0;
    let browsedModules = 0;
    let quizPassedModules = 0;
    let percentSum = 0;
    let totalQuizScore = 0;
    let totalQuizFirstScore = 0;
    let totalQuizIndependentBest = 0;
    let totalQuizPossible = 0;
    let checkpointsSolved = 0;
    let checkpointsIndependent = 0;
    let checkpointsTotal = 0;

    for (const mod of modules) {
      const p = this.getModuleProgress(mod);
      if (p.mastered) masteredModules++;
      if (p.browseCompleted) browsedModules++;
      if (p.quizPassed && p.quizTotal > 0) quizPassedModules++;
      percentSum += p.percent;
      checkpointsSolved += p.checkpointsDone;
      checkpointsIndependent += p.checkpointsIndependentDone;
      checkpointsTotal += p.checkpointsTotal;

      const qCount = mod.quiz?.length || 0;
      totalQuizPossible += qCount;
      if (p.quizBest !== null && p.quizBest !== undefined) {
        totalQuizScore += Math.min(p.quizBest, qCount);
      }
      if (p.quizFirst && typeof p.quizFirst.score === 'number') {
        totalQuizFirstScore += Math.min(p.quizFirst.score, qCount);
      }
      if (p.quizIndependentBest !== null && p.quizIndependentBest !== undefined) {
        totalQuizIndependentBest += Math.min(p.quizIndependentBest, qCount);
      }
    }

    const totalModules = modules.length;
    const overallPercent = totalModules > 0 ? Math.round(percentSum / totalModules) : 0;
    return {
      totalModules,
      completedModules: masteredModules,
      masteredModules,
      browsedModules,
      quizPassedModules,
      overallPercent,
      totalQuizScore,
      totalQuizFirstScore,
      totalQuizIndependentBest,
      totalQuizPossible,
      checkpointsSolved,
      checkpointsIndependent,
      checkpointsTotal
    };
  }

  resetProgress() {
    const active = this._syncActiveMirrors();
    active.progress = {};
    active.updatedAt = new Date().toISOString();
    this._syncActiveMirrors();
    this._emit('progress');
  }
}

export const stateManager = new StateManager();

export function showToast(message) {
  if (typeof document === 'undefined') return;
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast-item';
  el.textContent = message;
  root.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 220ms ease';
    window.setTimeout(() => el.remove(), 240);
  }, 2400);
}

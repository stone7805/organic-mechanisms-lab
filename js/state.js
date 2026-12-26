/* ==========================================================================
   Local State & Learning Progress Engine (Zero Login, localStorage only)
   ========================================================================== */

const STORAGE_KEY = 'organic_mechanisms_lab_v1';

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

function defaultState() {
  return {
    mode: MODES.HIGHSCHOOL,
    theme: 'light',
    audioEnabled: true,
    autoPlay: false,
    playbackRate: 1.0,
    studentName: '',
    studentClass: '',
    starterPath: null, // 'zero' | 'highschool' | 'direct'
    progress: {}
  };
}

class StateManager {
  constructor() {
    this.state = this._load();
    this.listeners = new Set();
    this._applyTheme(this.state.theme);
  }

  _load() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        ...defaultState(),
        ...parsed,
        progress: parsed.progress || {}
      };
    } catch {
      return defaultState();
    }
  }

  _save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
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

  setStudentProfile(name, cls) {
    this.state.studentName = String(name || '').trim().slice(0, 24);
    this.state.studentClass = String(cls || '').trim().slice(0, 28);
    this._emit('profile');
  }

  _ensureModuleEntry(moduleId) {
    if (!this.state.progress[moduleId]) {
      this.state.progress[moduleId] = {
        visitedSteps: [],
        completedCheckpoints: [],
        quizScore: null,
        quizTotal: 0,
        quizBest: null,
        completed: false,
        lastUpdated: new Date().toISOString()
      };
    }
    return this.state.progress[moduleId];
  }

  markStepVisited(moduleId, stepIdx, totalSteps) {
    const entry = this._ensureModuleEntry(moduleId);
    if (!entry.visitedSteps.includes(stepIdx)) {
      entry.visitedSteps.push(stepIdx);
      entry.visitedSteps.sort((a, b) => a - b);
    }
    entry.lastUpdated = new Date().toISOString();
    if (totalSteps > 0 && entry.visitedSteps.length >= totalSteps && entry.quizBest !== null) {
      entry.completed = true;
    }
    this._emit('progress');
  }

  markCheckpointDone(moduleId, checkpointId) {
    const entry = this._ensureModuleEntry(moduleId);
    if (!entry.completedCheckpoints.includes(checkpointId)) {
      entry.completedCheckpoints.push(checkpointId);
      entry.lastUpdated = new Date().toISOString();
      this._emit('progress');
    }
  }

  saveQuizResult(moduleId, score, total, totalSteps = 1) {
    const entry = this._ensureModuleEntry(moduleId);
    entry.quizScore = score;
    entry.quizTotal = total;
    entry.quizBest = entry.quizBest === null ? score : Math.max(entry.quizBest, score);
    if (entry.visitedSteps.length >= Math.max(1, totalSteps - 1) || score >= Math.ceil(total * 0.6)) {
      entry.completed = true;
    }
    entry.lastUpdated = new Date().toISOString();
    this._emit('progress');
  }

  getModuleProgress(moduleData) {
    const id = typeof moduleData === 'string' ? moduleData : moduleData.id;
    const totalSteps = typeof moduleData === 'object' ? (moduleData.steps?.length || 1) : 1;
    const entry = this.state.progress[id];
    if (!entry) {
      return {
        visitedSteps: [],
        completedCheckpoints: [],
        quizScore: null,
        quizTotal: typeof moduleData === 'object' ? (moduleData.quiz?.length || 0) : 0,
        quizBest: null,
        completed: false,
        percent: 0
      };
    }
    const stepRatio = Math.min(1, entry.visitedSteps.length / Math.max(1, totalSteps));
    const quizRatio = entry.quizBest !== null && entry.quizTotal > 0 ? 1 : 0;
    const percent = Math.round(stepRatio * 70 + quizRatio * 30);
    return {
      ...entry,
      percent: entry.completed ? Math.max(percent, 100) : percent
    };
  }

  getOverallStats(modules) {
    let completedModules = 0;
    let percentSum = 0;
    let totalQuizScore = 0;
    let totalQuizPossible = 0;
    let checkpointsSolved = 0;

    for (const mod of modules) {
      const p = this.getModuleProgress(mod);
      if (p.completed) completedModules++;
      percentSum += p.percent;
      checkpointsSolved += p.completedCheckpoints.length;
      const qCount = mod.quiz?.length || 0;
      totalQuizPossible += qCount;
      if (p.quizBest !== null) {
        totalQuizScore += Math.min(p.quizBest, qCount);
      }
    }

    const totalModules = modules.length;
    const overallPercent = totalModules > 0 ? Math.round(percentSum / totalModules) : 0;
    return {
      totalModules,
      completedModules,
      overallPercent,
      totalQuizScore,
      totalQuizPossible,
      checkpointsSolved
    };
  }

  resetProgress() {
    this.state.progress = {};
    this._emit('progress');
  }
}

export const stateManager = new StateManager();

export function showToast(message) {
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

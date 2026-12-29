/**
 * Dual-tier Audio Narration Engine for Organic Mechanisms Lab.
 * Priority 1: Pre-generated Google TTS MP3 clips from ./audio/manifest.json
 * Priority 2: Browser Web Speech API (zh-CN) sentence-by-sentence fallback
 *
 * Reliability guarantees (F12, F13, F14):
 * - Non-blocking manifest fetch with AbortController + timeout (never stalls first paint).
 * - True 3-state playback: playing / paused / idle (pause preserves MP3 currentTime).
 * - Explicit onError callback when MP3 & Web Speech both fail or are blocked
 *   (NEVER fires onEnd on playback failure, preventing silent auto-advance).
 */

// 1-sample silent PCM WAV data URI for unlocking iOS Safari / WeChat audio playback
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const SENTENCE_SPLIT_RE = /[^。！？；.!?\n]+[。！？；.!?\n]*/g;

/**
 * Normalizes organic chemistry notation into natural spoken Mandarin Chinese
 * for browser TTS fallback.
 * @param {string} rawText
 * @returns {string}
 */
export function normalizeChemicalSpeech(rawText) {
  if (!rawText) return '';
  let text = String(rawText);

  const replacements = [
    // Charges & partial charges
    [/δ\+|𝛿\+|δ⁺/g, '德尔塔正'],
    [/δ-|δ−|δ–|𝛿-|δ⁻/g, '德尔塔负'],
    [/过渡态\s*[（(]?\s*‡\s*[)）]?/g, '过渡态'],
    [/‡/g, '过渡态'],
    // Unambiguous locant pronunciation (F01)
    [/2-溴丙烷[（(]\s*溴连在\s*2\s*号碳上\s*[)）]/g, '溴连在二号碳上的溴丙烷'],
    [/2-溴丙烷/g, '溴连在二号碳上的溴丙烷'],
    [/2-溴丁烷/g, '溴连在二号碳上的溴丁烷'],
    // Ions & radicals
    [/HO⁻|OH⁻|HO-|OH-/g, '氢氧根离子'],
    [/H₃O⁺/g, '水合氢离子'],
    [/H⁺/g, '氢离子'],
    [/Br⁻/g, '溴负离子'],
    [/Br⁺/g, '溴正离子'],
    [/Cl⁻/g, '氯负离子'],
    [/Cl•|Cl·/g, '氯自由基'],
    [/•CH₃|·CH₃|CH₃•|CH₃·/g, '甲基自由基'],
    [/FeBr₄⁻/g, '四溴合铁负离子'],
    [/FeBr₃/g, '三溴化铁'],
    // Common molecules & formulas
    [/CH₃Br/g, '溴甲烷'],
    [/CH₃OH/g, '甲醇'],
    [/CH₃Cl/g, '一氯甲烷'],
    [/CH₃COOH/g, '乙酸'],
    [/CH₃CH₂OH|C₂H₅OH/g, '乙醇'],
    [/CH₄/g, '甲烷'],
    [/Cl₂/g, '氯气'],
    [/Br₂/g, '溴分子'],
    [/HBr/g, '溴化氢'],
    [/HCl/g, '氯化氢'],
    [/H₂O/g, '水'],
    [/H₂SO₄/g, '硫酸'],
    [/C₆H₆/g, '苯'],
    // Bonds
    [/C=O/g, '碳氧双键'],
    [/C=C/g, '碳碳双键'],
    [/C[–—-]Br/g, '碳溴键'],
    [/C[–—-]Cl/g, '碳氯键'],
    [/C[–—-]O/g, '碳氧键'],
    [/C[–—-]H/g, '碳氢键'],
    [/C[–—-]C/g, '碳碳键'],
    [/O[–—-]H/g, '氧氢键'],
    [/H[–—-]Br/g, '氢溴键'],
    [/Cl[–—-]Cl/g, '氯氯键'],
    // Mechanism abbreviations
    [/\bS[Nn]2\b|Sₙ2/g, 'S N 2'],
    [/\bS[Nn]1\b|Sₙ1/g, 'S N 1'],
    [/\bE2\b/g, 'E 2'],
    [/\bE1\b/g, 'E 1'],
    [/SEAr|SₑAr/g, '芳香亲电取代'],
    // Greek letters & reaction arrows
    [/π/g, '派'],
    [/σ/g, '西格玛'],
    [/α/g, '阿尔法'],
    [/β/g, '贝塔'],
    [/⇌|⇄/g, '可逆生成'],
    [/→|➔|➜/g, '生成'],
    // Clean remaining superscript/subscript symbols
    [/⁺/g, '正'],
    [/⁻/g, '负'],
    [/•|·/g, '自由基'],
  ];

  for (const [pattern, spoken] of replacements) {
    text = text.replace(pattern, spoken);
  }
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Splits narration text into display sentences for synchronized caption highlighting.
 * @param {string} text
 * @returns {string[]}
 */
export function splitNarrationSentences(text) {
  if (!text || typeof text !== 'string') return [];
  const matches = text.match(SENTENCE_SPLIT_RE);
  if (!matches) {
    const trimmed = text.trim();
    return trimmed ? [trimmed] : [];
  }
  return matches.map((s) => s.trim()).filter(Boolean);
}

export class AudioEngine {
  constructor(manifestUrl = './audio/manifest.json', options = {}) {
    this.manifestUrl = manifestUrl;
    this.manifestTimeoutMs = Math.max(200, Number(options.manifestTimeoutMs) || 3500);
    this.mp3LoadTimeoutMs = Math.max(500, Number(options.mp3LoadTimeoutMs) || 6000);
    this.manifest = { generatedAt: null, engine: 'none', clipCount: 0, clips: {} };
    this._manifestLoaded = false;
    this.manifestStatus = 'loading'; // 'loading' | 'loaded' | 'timeout' | 'error'
    this._manifestListeners = new Set();

    this._audio = null;
    this._audioHandlers = null;
    this._mp3LoadTimer = null;
    this._utterance = null;
    this._unlocked = false;
    this._sessionId = 0;

    this.playbackRate = 1.0;
    this.isPlaying = false;
    this.isPaused = false;
    this.sourceType = 'idle'; // 'google-mp3' | 'browser-tts' | 'idle'
    this.lastError = null;

    this._cachedVoices = [];
    this._ttsResumeContext = null;

    this._initSpeechVoices();
    this._readyPromise = this._loadManifest();
  }

  _initSpeechVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => {
      try {
        this._cachedVoices = window.speechSynthesis.getVoices() || [];
      } catch {
        this._cachedVoices = [];
      }
    };
    refresh();
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    } catch {
      // Older Safari fallback
      if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = refresh;
      }
    }
  }

  onManifestReady(listener) {
    if (typeof listener !== 'function') return () => {};
    if (this._manifestLoaded) {
      try {
        listener(this.manifest, this.manifestStatus);
      } catch {
        // ignore
      }
      return () => {};
    }
    this._manifestListeners.add(listener);
    return () => this._manifestListeners.delete(listener);
  }

  _notifyManifestListeners() {
    for (const fn of this._manifestListeners) {
      try {
        fn(this.manifest, this.manifestStatus);
      } catch {
        // ignore
      }
    }
    this._manifestListeners.clear();
  }

  async _loadManifest() {
    if (typeof fetch !== 'function') {
      this._manifestLoaded = true;
      this.manifestStatus = 'error';
      this._notifyManifestListeners();
      return this.manifest;
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    let timerId = null;
    let timedOut = false;

    const timeoutPromise = new Promise((resolve) => {
      timerId = setTimeout(() => {
        timedOut = true;
        try {
          controller?.abort();
        } catch {
          // ignore
        }
        resolve(null);
      }, this.manifestTimeoutMs);
    });

    try {
      const fetchPromise = fetch(this.manifestUrl, {
        cache: 'no-cache',
        signal: controller?.signal,
      }).catch(() => null);

      const resp = await Promise.race([fetchPromise, timeoutPromise]);
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }

      if (timedOut) {
        this.manifestStatus = 'timeout';
      } else if (resp && resp.ok) {
        const data = await resp.json();
        if (data && typeof data === 'object' && data.clips && typeof data.clips === 'object') {
          this.manifest = {
            generatedAt: data.generatedAt ?? null,
            engine: data.engine ?? 'unknown',
            clipCount: Number(data.clipCount ?? Object.keys(data.clips).length) || 0,
            clips: data.clips,
          };
          this.manifestStatus = 'loaded';
        } else {
          this.manifestStatus = 'error';
        }
      } else {
        this.manifestStatus = 'error';
      }
    } catch {
      this.manifestStatus = timedOut ? 'timeout' : 'error';
    } finally {
      if (timerId !== null) clearTimeout(timerId);
      this._manifestLoaded = true;
      this._notifyManifestListeners();
    }
    return this.manifest;
  }

  /**
   * Resolves once the initial manifest fetch attempt has settled (bounded by manifestTimeoutMs).
   */
  async ready() {
    return this._readyPromise;
  }

  /**
   * Unlocks audio playback on iOS Safari and WeChat built-in browsers on first user interaction.
   */
  unlock() {
    if (this._unlocked || typeof window === 'undefined') return;
    this._unlocked = true;

    try {
      const audio = this._ensureAudioElement();
      if (audio && audio.paused && !this.isPlaying && !this.isPaused) {
        const unlockSession = this._sessionId;
        audio.src = SILENT_WAV_DATA_URI;
        audio.volume = 0.01;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (this._sessionId === unlockSession && !this.isPlaying && !this.isPaused) {
              audio.pause();
              audio.currentTime = 0;
              audio.volume = 1.0;
            }
          }).catch(() => {
            if (this._sessionId === unlockSession) {
              audio.volume = 1.0;
            }
          });
        } else {
          audio.volume = 1.0;
        }
      }
    } catch {
      // Ignore unlock failure on restricted environments
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        setTimeout(() => {
          ctx.close?.().catch?.(() => {});
        }, 250);
      }
    } catch {
      // Optional AudioContext resume
    }
  }

  _ensureAudioElement() {
    if (typeof Audio === 'undefined') return null;
    if (!this._audio) {
      this._audio = new Audio();
      this._audio.preload = 'auto';
      this._audio.setAttribute?.('playsinline', '');
      this._audio.setAttribute?.('webkit-playsinline', '');
    }
    return this._audio;
  }

  _clearMp3LoadTimer() {
    if (this._mp3LoadTimer !== null) {
      clearTimeout(this._mp3LoadTimer);
      this._mp3LoadTimer = null;
    }
  }

  _detachAudioListeners() {
    this._clearMp3LoadTimer();
    if (!this._audio || !this._audioHandlers) return;
    for (const [evt, fn] of Object.entries(this._audioHandlers)) {
      this._audio.removeEventListener(evt, fn);
    }
    this._audioHandlers = null;
  }

  _selectBestZhVoice() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    let voices = this._cachedVoices;
    if (!voices || voices.length === 0) {
      try {
        voices = window.speechSynthesis.getVoices() || [];
        this._cachedVoices = voices;
      } catch {
        voices = [];
      }
    }
    if (voices.length === 0) return null;

    const zhVoices = voices.filter((v) => {
      const lang = (v.lang || '').toLowerCase();
      const name = (v.name || '').toLowerCase();
      return (
        lang.startsWith('zh-cn') ||
        lang.startsWith('zh_cn') ||
        lang === 'zh' ||
        lang.startsWith('cmn') ||
        name.includes('chinese') ||
        name.includes('tingting') ||
        name.includes('普通话')
      );
    });

    const pool = zhVoices.length > 0
      ? zhVoices
      : voices.filter((v) => (v.lang || '').toLowerCase().startsWith('zh'));

    if (pool.length === 0) return null;

    const scoreVoice = (v) => {
      const name = (v.name || '').toLowerCase();
      const lang = (v.lang || '').toLowerCase();
      let score = 0;
      if (lang === 'zh-cn' || lang === 'zh_cn') score += 40;
      else if (lang.startsWith('zh-cn') || lang.startsWith('cmn-hans')) score += 35;
      else if (lang.startsWith('zh')) score += 15;

      if (name.includes('google')) score += 50;
      if (name.includes('microsoft') && (name.includes('xiaoxiao') || name.includes('yunxi') || name.includes('natural'))) {
        score += 55;
      } else if (name.includes('microsoft')) {
        score += 45;
      }
      if (name.includes('tingting')) score += 42;
      if (name.includes('chinese')) score += 25;
      if (name.includes('普通话') || name.includes('mandarin')) score += 20;
      if (v.localService) score += 4;
      return score;
    };

    return pool.slice().sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] || null;
  }

  /**
   * Plays step narration with Google TTS MP3 priority and Web Speech API fallback.
   * Calls onEnd ONLY when playback truly finishes; calls onError when neither engine can speak.
   */
  async playStepAudio({
    audioId,
    text = '',
    rate,
    onStart,
    onEnd,
    onError,
    onSentenceIndex,
    onSourceChange,
  } = {}) {
    this.stop();
    this.lastError = null;
    const sessionId = ++this._sessionId;

    const effectiveRate =
      typeof rate === 'number' && Number.isFinite(rate)
        ? Math.min(2.0, Math.max(0.5, rate))
        : this.playbackRate;
    this.playbackRate = effectiveRate;

    if (!this._manifestLoaded) {
      await Promise.race([
        this._readyPromise,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
      if (sessionId !== this._sessionId) return { ok: false, canceled: true };
    }

    const sentences = splitNarrationSentences(text);
    const clipUrl = audioId && this.manifest?.clips?.[audioId];

    if (clipUrl) {
      const mp3Result = await this._playGoogleMp3({
        sessionId,
        clipUrl,
        sentences,
        rate: effectiveRate,
        onStart,
        onEnd,
        onError,
        onSentenceIndex,
        onSourceChange,
        onFallback: (mp3Err) => {
          if (sessionId !== this._sessionId) return;
          this._playBrowserTTS({
            sessionId,
            sentences,
            rate: this.playbackRate,
            onStart,
            onEnd,
            onError,
            onSentenceIndex,
            onSourceChange,
            priorError: mp3Err,
          });
        },
      });
      if (sessionId !== this._sessionId) {
        return { ok: false, canceled: true };
      }
      if (mp3Result.started) {
        return { ok: true, source: 'google-mp3' };
      }
      if (mp3Result.reason === 'not-allowed') {
        const errObj = {
          code: 'not-allowed',
          source: 'google-mp3',
          message: '浏览器阻止了自动播放，请点击「听讲解」手动播放或阅读文字旁白。',
        };
        this.lastError = errObj;
        this.isPlaying = false;
        this.isPaused = false;
        this.sourceType = 'idle';
        onSourceChange?.('error');
        onError?.(errObj);
        return { ok: false, error: errObj };
      }
      // Otherwise fall through to Browser TTS fallback
      return this._playBrowserTTS({
        sessionId,
        sentences,
        rate: effectiveRate,
        onStart,
        onEnd,
        onError,
        onSentenceIndex,
        onSourceChange,
        priorError: mp3Result.reason || 'mp3-failed',
      });
    }

    // Priority 2: Browser Web Speech API fallback
    return this._playBrowserTTS({
      sessionId,
      sentences,
      rate: effectiveRate,
      onStart,
      onEnd,
      onError,
      onSentenceIndex,
      onSourceChange,
      priorError: 'no-mp3-clip',
    });
  }

  _playGoogleMp3({
    sessionId,
    clipUrl,
    sentences,
    rate,
    onStart,
    onEnd,
    onSentenceIndex,
    onSourceChange,
    onFallback,
  }) {
    const audio = this._ensureAudioElement();
    if (!audio) return Promise.resolve({ started: false, reason: 'no-audio-element' });

    // Build proportional character thresholds for smooth caption syncing
    const weights = sentences.map((s) => Math.max(1, s.replace(/\s+/g, '').length));
    const totalWeight = weights.reduce((acc, w) => acc + w, 0) || 1;
    const cumulative = [];
    let running = 0;
    for (const w of weights) {
      running += w;
      cumulative.push(running / totalWeight);
    }

    let started = false;
    let settled = false;
    let fellBack = false;
    let lastSentenceIdx = -1;

    const finishInit = (result) => {
      if (settled) return;
      settled = true;
      this._clearMp3LoadTimer();
      resolveInit(result);
    };

    const triggerFallback = (reason) => {
      if (fellBack || sessionId !== this._sessionId) return;
      fellBack = true;
      this._detachAudioListeners();
      try {
        audio.pause();
      } catch {
        // ignore
      }
      this.isPlaying = false;
      this.isPaused = false;
      onFallback?.(reason);
    };

    let resolveInit;
    return new Promise((resolve) => {
      resolveInit = resolve;

      const onTimeUpdate = () => {
        if (sessionId !== this._sessionId) return;
        if (sentences.length === 0) return;
        const dur = audio.duration;
        if (!dur || !Number.isFinite(dur) || dur <= 0) return;
        const progress = Math.min(0.9999, Math.max(0, audio.currentTime / dur));
        let idx = cumulative.findIndex((threshold) => progress < threshold);
        if (idx === -1) idx = sentences.length - 1;
        if (idx !== lastSentenceIdx) {
          lastSentenceIdx = idx;
          onSentenceIndex?.(idx);
        }
      };

      const onPlaying = () => {
        if (sessionId !== this._sessionId) return;
        this._clearMp3LoadTimer();
        this.isPlaying = true;
        this.isPaused = false;
        this.sourceType = 'google-mp3';
        if (!started) {
          started = true;
          onSourceChange?.('google-mp3');
          onStart?.();
          if (sentences.length > 0 && lastSentenceIdx === -1) {
            lastSentenceIdx = 0;
            onSentenceIndex?.(0);
          }
          finishInit({ started: true });
        }
      };

      const onEnded = () => {
        if (sessionId !== this._sessionId) return;
        this._detachAudioListeners();
        this.isPlaying = false;
        this.isPaused = false;
        this.sourceType = 'idle';
        onSourceChange?.('idle');
        onEnd?.({ ok: true, source: 'google-mp3' });
      };

      const onMediaError = () => {
        if (sessionId !== this._sessionId) return;
        if (!started) {
          this._detachAudioListeners();
          finishInit({ started: false, reason: 'media-error' });
        } else {
          triggerFallback('media-error');
        }
      };

      const onStalled = () => {
        if (sessionId !== this._sessionId || started || this.isPaused) return;
        this._clearMp3LoadTimer();
        this._mp3LoadTimer = setTimeout(() => {
          if (sessionId !== this._sessionId || started) return;
          this._detachAudioListeners();
          finishInit({ started: false, reason: 'stalled' });
        }, Math.min(2500, this.mp3LoadTimeoutMs));
      };

      this._detachAudioListeners();
      this._audioHandlers = {
        timeupdate: onTimeUpdate,
        playing: onPlaying,
        ended: onEnded,
        error: onMediaError,
        stalled: onStalled,
      };
      for (const [evt, fn] of Object.entries(this._audioHandlers)) {
        audio.addEventListener(evt, fn);
      }

      // Guard against indefinite MP3 buffering hang
      this._mp3LoadTimer = setTimeout(() => {
        if (sessionId !== this._sessionId || started) return;
        this._detachAudioListeners();
        try {
          audio.pause();
        } catch {
          // ignore
        }
        finishInit({ started: false, reason: 'load-timeout' });
      }, this.mp3LoadTimeoutMs);

      try {
        audio.pause();
        audio.src = clipUrl;
        audio.volume = 1.0;
        audio.playbackRate = rate;
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err) => {
            if (sessionId !== this._sessionId) {
              finishInit({ started: false, reason: 'canceled' });
              return;
            }
            if (err && err.name === 'AbortError') {
              finishInit({ started: false, reason: 'canceled' });
              return;
            }
            const reason = err && err.name === 'NotAllowedError' ? 'not-allowed' : 'play-rejected';
            if (!started) {
              this._detachAudioListeners();
              finishInit({ started: false, reason });
            } else {
              triggerFallback(reason);
            }
          });
        }
      } catch {
        this._detachAudioListeners();
        finishInit({ started: false, reason: 'play-exception' });
      }
    });
  }

  _playBrowserTTS({
    sessionId,
    sentences,
    rate,
    onStart,
    onEnd,
    onError,
    onSentenceIndex,
    onSourceChange,
    startIdx = 0,
    priorError = null,
    succeededSoFar = 0,
  }) {
    const emitFailure = (code, reason, message) => {
      if (sessionId !== this._sessionId) return { ok: false, canceled: true };
      const errObj = { code, reason, priorError, source: 'browser-tts', message };
      this.lastError = errObj;
      this._utterance = null;
      this._ttsResumeContext = null;
      this.isPlaying = false;
      this.isPaused = false;
      this.sourceType = 'idle';
      onSourceChange?.('error');
      onError?.(errObj);
      return { ok: false, error: errObj };
    };

    const synthObj =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? window.speechSynthesis
        : typeof globalThis !== 'undefined' && 'speechSynthesis' in globalThis
        ? globalThis.speechSynthesis
        : null;
    const UtteranceCtor =
      typeof SpeechSynthesisUtterance !== 'undefined'
        ? SpeechSynthesisUtterance
        : typeof globalThis !== 'undefined'
        ? globalThis.SpeechSynthesisUtterance
        : undefined;

    if (!synthObj || typeof synthObj.speak !== 'function' || typeof UtteranceCtor === 'undefined') {
      return emitFailure(
        'audio-unavailable',
        'no-speech-synthesis',
        '语音不可用（当前浏览器不支持语音合成且未加载到 MP3），请直接阅读文字旁白或点击重试。'
      );
    }

    if (sentences.length === 0) {
      return emitFailure('empty-text', 'empty-narration', '当前步骤暂无可朗读的旁白文本。');
    }

    try {
      synthObj.cancel?.();
    } catch {
      // ignore
    }

    const voice = this._selectBestZhVoice();
    let hasNotifiedStart = startIdx > 0 && succeededSoFar > 0;
    let succeededCount = succeededSoFar;
    let failedCount = 0;
    let lastTtsErr = null;

    const speakSentence = (idx) => {
      if (sessionId !== this._sessionId) return;
      if (idx >= sentences.length) {
        this._utterance = null;
        this._ttsResumeContext = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.sourceType = 'idle';
        if (succeededCount > 0) {
          onSourceChange?.('idle');
          onEnd?.({ ok: true, source: 'browser-tts', succeededCount, failedCount });
        } else {
          const code = lastTtsErr === 'not-allowed' ? 'not-allowed' : 'tts-all-failed';
          const msg =
            code === 'not-allowed'
              ? '浏览器阻止了语音朗读，请点击「听讲解」手动重试或直接阅读文字旁白。'
              : `语音不可用（${lastTtsErr || 'voice-unavailable'}），可直接阅读文字旁白或点击重试。`;
          emitFailure(code, lastTtsErr || 'voice-unavailable', msg);
        }
        return;
      }

      this._ttsResumeContext = {
        sessionId,
        sentences,
        currentIdx: idx,
        succeededSoFar: succeededCount,
        onStart,
        onEnd,
        onError,
        onSentenceIndex,
        onSourceChange,
      };

      const spokenText = normalizeChemicalSpeech(sentences[idx]);
      if (!spokenText) {
        speakSentence(idx + 1);
        return;
      }

      const utter = new UtteranceCtor(spokenText);
      utter.lang = voice?.lang || 'zh-CN';
      if (voice) utter.voice = voice;
      utter.rate = this.playbackRate || rate || 1.0;
      utter.pitch = 1.0;
      this._utterance = utter;

      utter.onstart = () => {
        if (sessionId !== this._sessionId) return;
        this.isPlaying = true;
        this.isPaused = false;
        this.sourceType = 'browser-tts';
        if (!hasNotifiedStart) {
          hasNotifiedStart = true;
          onSourceChange?.('browser-tts');
          onStart?.();
        }
        onSentenceIndex?.(idx);
      };

      utter.onend = () => {
        if (sessionId !== this._sessionId) return;
        succeededCount++;
        if (!hasNotifiedStart) {
          hasNotifiedStart = true;
          onSourceChange?.('browser-tts');
          onStart?.();
        }
        speakSentence(idx + 1);
      };

      utter.onerror = (ev) => {
        if (sessionId !== this._sessionId) return;
        const errCode = ev?.error || 'synthesis-failed';
        if (errCode === 'canceled' || errCode === 'interrupted') return;
        failedCount++;
        lastTtsErr = errCode;
        // If autoplay permission was denied, fail fast instead of looping all sentences
        if (errCode === 'not-allowed') {
          emitFailure(
            'not-allowed',
            'not-allowed',
            '浏览器阻止了语音自动朗读，请点击「听讲解」手动播放或阅读文字旁白。'
          );
          return;
        }
        speakSentence(idx + 1);
      };

      try {
        synthObj.speak(utter);
      } catch {
        failedCount++;
        lastTtsErr = 'speak-exception';
        emitFailure(
          'tts-exception',
          'speak-exception',
          '浏览器语音合成调用失败，请直接阅读文字旁白或点击重试。'
        );
      }
    };

    speakSentence(startIdx);
    return { ok: true, source: 'browser-tts' };
  }

  /**
   * Speaks short glossary, atom popover, or hint text via Web Speech API
   * with chemical notation normalized to spoken Chinese.
   */
  speakFallback(text, rate = 1.0) {
    if (!text) return;
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return;
    }

    this.stop();
    const sessionId = ++this._sessionId;
    const spoken = normalizeChemicalSpeech(text);
    if (!spoken) return;

    const synth = window.speechSynthesis;
    const voice = this._selectBestZhVoice();
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = voice?.lang || 'zh-CN';
    if (voice) utter.voice = voice;
    utter.rate = Math.min(2.0, Math.max(0.5, Number(rate) || this.playbackRate || 1.0));
    this._utterance = utter;

    utter.onstart = () => {
      if (sessionId !== this._sessionId) return;
      this.isPlaying = true;
      this.isPaused = false;
      this.sourceType = 'browser-tts';
    };
    utter.onend = () => {
      if (sessionId !== this._sessionId) return;
      this._utterance = null;
      this.isPlaying = false;
      this.isPaused = false;
      this.sourceType = 'idle';
    };
    utter.onerror = () => {
      if (sessionId !== this._sessionId) return;
      this._utterance = null;
      this.isPlaying = false;
      this.isPaused = false;
      this.sourceType = 'idle';
    };

    try {
      synth.cancel();
      synth.speak(utter);
    } catch {
      this.isPlaying = false;
      this.isPaused = false;
      this.sourceType = 'idle';
    }
  }

  /**
   * True pause without resetting playback position (F12).
   * Returns true if playback transitioned to paused state.
   */
  pause() {
    if (!this.isPlaying || this.isPaused) return false;
    if (this.sourceType === 'google-mp3' && this._audio) {
      try {
        this._audio.pause();
      } catch {
        // ignore
      }
      this.isPlaying = false;
      this.isPaused = true;
      return true;
    } else if (this.sourceType === 'browser-tts' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // ignore
      }
      this.isPlaying = false;
      this.isPaused = true;
      return true;
    }
    return false;
  }

  /**
   * Resumes paused MP3 from exact currentTime, or resumes Browser TTS
   * (with sentence-level fallback on browsers where speechSynthesis.resume() is a no-op).
   */
  resume() {
    if (!this.isPaused) return false;
    if (this.sourceType === 'google-mp3' && this._audio) {
      this.isPaused = false;
      this.isPlaying = true;
      const p = this._audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          this.isPlaying = false;
          this.isPaused = true;
        });
      }
      return true;
    } else if (this.sourceType === 'browser-tts' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.isPaused = false;
      this.isPlaying = true;
      try {
        window.speechSynthesis.resume();
        // Workaround for mobile browsers where speechSynthesis.resume() is a no-op
        if (!window.speechSynthesis.speaking && this._ttsResumeContext) {
          const ctx = this._ttsResumeContext;
          if (ctx.sessionId === this._sessionId) {
            this._playBrowserTTS({
              sessionId: ctx.sessionId,
              sentences: ctx.sentences,
              rate: this.playbackRate,
              onStart: ctx.onStart,
              onEnd: ctx.onEnd,
              onError: ctx.onError,
              onSentenceIndex: ctx.onSentenceIndex,
              onSourceChange: ctx.onSourceChange,
              startIdx: ctx.currentIdx,
              succeededSoFar: ctx.succeededSoFar || 0,
            });
          }
        }
        return true;
      } catch {
        this.isPlaying = false;
        this.isPaused = false;
        return false;
      }
    }
    return false;
  }

  stop() {
    this._sessionId++;
    this._ttsResumeContext = null;

    if (this._audio) {
      this._detachAudioListeners();
      try {
        this._audio.pause();
        this._audio.currentTime = 0;
      } catch {
        // ignore
      }
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }

    this._utterance = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.sourceType = 'idle';
  }

  setRate(rate) {
    const parsed = Number(rate);
    if (!Number.isFinite(parsed)) return;
    this.playbackRate = Math.min(2.0, Math.max(0.5, parsed));
    if (this._audio && this.sourceType === 'google-mp3') {
      try {
        this._audio.playbackRate = this.playbackRate;
      } catch {
        // ignore
      }
    }
  }

  /**
   * Returns true if a pre-generated Google TTS MP3 clip exists in the loaded manifest.
   * @param {string} audioId
   * @returns {boolean}
   */
  hasClip(audioId) {
    return Boolean(audioId && this.manifest && this.manifest.clips && this.manifest.clips[audioId]);
  }

  getState() {
    return {
      playing: this.isPlaying,
      paused: this.isPaused,
      source: this.sourceType,
      rate: this.playbackRate,
      manifestLoaded: this._manifestLoaded,
      manifestStatus: this.manifestStatus,
      clipCount: this.manifest?.clipCount || 0,
      lastError: this.lastError,
    };
  }
}

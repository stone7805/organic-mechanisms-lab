/**
 * Dual-tier Audio Narration Engine for Organic Mechanisms Lab.
 * Priority 1: Pre-generated Google TTS MP3 clips from ./audio/manifest.json
 * Priority 2: Browser Web Speech API (zh-CN) sentence-by-sentence fallback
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
  constructor(manifestUrl = './audio/manifest.json') {
    this.manifestUrl = manifestUrl;
    this.manifest = { generatedAt: null, engine: 'none', clipCount: 0, clips: {} };
    this._manifestLoaded = false;

    this._audio = null;
    this._audioHandlers = null;
    this._utterance = null;
    this._unlocked = false;
    this._sessionId = 0;

    this.playbackRate = 1.0;
    this.isPlaying = false;
    this.isPaused = false;
    this.sourceType = 'idle'; // 'google-mp3' | 'browser-tts' | 'idle'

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

  async _loadManifest() {
    if (typeof fetch !== 'function') {
      this._manifestLoaded = true;
      return this.manifest;
    }
    try {
      const resp = await fetch(this.manifestUrl, { cache: 'no-cache' });
      if (resp.ok) {
        const data = await resp.json();
        if (data && typeof data === 'object' && data.clips && typeof data.clips === 'object') {
          this.manifest = {
            generatedAt: data.generatedAt ?? null,
            engine: data.engine ?? 'unknown',
            clipCount: Number(data.clipCount ?? Object.keys(data.clips).length) || 0,
            clips: data.clips,
          };
        }
      }
    } catch {
      // Missing manifest or file:// origin: gracefully fall back to browser TTS
    } finally {
      this._manifestLoaded = true;
    }
    return this.manifest;
  }

  /**
   * Resolves once the initial manifest fetch attempt has settled.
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
      if (audio && audio.paused && !this.isPlaying) {
        audio.src = SILENT_WAV_DATA_URI;
        audio.volume = 0.01;
        const p = audio.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            audio.pause();
            audio.currentTime = 0;
            audio.volume = 1.0;
          }).catch(() => {
            audio.volume = 1.0;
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

  _detachAudioListeners() {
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
   * Plays step narration with Google TTS MP3 priority and seamless Web Speech API fallback.
   */
  async playStepAudio({
    audioId,
    text = '',
    rate,
    onStart,
    onEnd,
    onSentenceIndex,
    onSourceChange,
  } = {}) {
    this.stop();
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
      if (sessionId !== this._sessionId) return;
    }

    const sentences = splitNarrationSentences(text);
    const clipUrl = audioId && this.manifest?.clips?.[audioId];

    if (clipUrl) {
      const started = await this._playGoogleMp3({
        sessionId,
        clipUrl,
        sentences,
        rate: effectiveRate,
        onStart,
        onEnd,
        onSentenceIndex,
        onSourceChange,
        onFallback: () => {
          if (sessionId !== this._sessionId) return;
          this._playBrowserTTS({
            sessionId,
            sentences,
            rate: this.playbackRate,
            onStart,
            onEnd,
            onSentenceIndex,
            onSourceChange,
          });
        },
      });
      if (started || sessionId !== this._sessionId) {
        return;
      }
    }

    // Priority 2: Browser Web Speech API fallback
    this._playBrowserTTS({
      sessionId,
      sentences,
      rate: effectiveRate,
      onStart,
      onEnd,
      onSentenceIndex,
      onSourceChange,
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
    if (!audio) return Promise.resolve(false);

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
    let fellBack = false;
    let lastSentenceIdx = -1;

    const triggerFallback = () => {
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
      onFallback?.();
    };

    return new Promise((resolve) => {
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
          resolve(true);
        }
      };

      const onEnded = () => {
        if (sessionId !== this._sessionId) return;
        this._detachAudioListeners();
        this.isPlaying = false;
        this.isPaused = false;
        this.sourceType = 'idle';
        onSourceChange?.('idle');
        onEnd?.();
      };

      const onError = () => {
        if (sessionId !== this._sessionId) return;
        if (!started) {
          this._detachAudioListeners();
          resolve(false);
        } else {
          triggerFallback();
        }
      };

      this._detachAudioListeners();
      this._audioHandlers = {
        timeupdate: onTimeUpdate,
        playing: onPlaying,
        ended: onEnded,
        error: onError,
      };
      for (const [evt, fn] of Object.entries(this._audioHandlers)) {
        audio.addEventListener(evt, fn);
      }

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
              resolve(false);
              return;
            }
            if (err && err.name === 'AbortError') {
              resolve(false);
              return;
            }
            if (!started) {
              this._detachAudioListeners();
              resolve(false);
            } else {
              triggerFallback();
            }
          });
        }
      } catch {
        this._detachAudioListeners();
        resolve(false);
      }
    });
  }

  _playBrowserTTS({
    sessionId,
    sentences,
    rate,
    onStart,
    onEnd,
    onSentenceIndex,
    onSourceChange,
    startIdx = 0,
  }) {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined' ||
      sentences.length === 0
    ) {
      this.isPlaying = false;
      this.isPaused = false;
      this.sourceType = 'idle';
      onSourceChange?.('idle');
      onEnd?.();
      return;
    }

    const synth = window.speechSynthesis;
    try {
      synth.cancel();
    } catch {
      // ignore
    }

    const voice = this._selectBestZhVoice();
    let hasNotifiedStart = startIdx > 0;

    const speakSentence = (idx) => {
      if (sessionId !== this._sessionId) return;
      if (idx >= sentences.length) {
        this._utterance = null;
        this._ttsResumeContext = null;
        this.isPlaying = false;
        this.isPaused = false;
        this.sourceType = 'idle';
        onSourceChange?.('idle');
        onEnd?.();
        return;
      }

      this._ttsResumeContext = {
        sessionId,
        sentences,
        currentIdx: idx,
        onStart,
        onEnd,
        onSentenceIndex,
        onSourceChange,
      };

      const spokenText = normalizeChemicalSpeech(sentences[idx]);
      if (!spokenText) {
        speakSentence(idx + 1);
        return;
      }

      const utter = new SpeechSynthesisUtterance(spokenText);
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
        speakSentence(idx + 1);
      };

      utter.onerror = (ev) => {
        if (sessionId !== this._sessionId) return;
        if (ev?.error === 'canceled' || ev?.error === 'interrupted') return;
        // Skip failed sentence cleanly instead of locking UI
        speakSentence(idx + 1);
      };

      try {
        synth.speak(utter);
      } catch {
        this.isPlaying = false;
        this.isPaused = false;
        this.sourceType = 'idle';
        onSourceChange?.('idle');
        onEnd?.();
      }
    };

    // Emit initial state synchronously so UI updates cleanly even if browser delays onstart
    this.isPlaying = true;
    this.isPaused = false;
    this.sourceType = 'browser-tts';
    if (!hasNotifiedStart) {
      hasNotifiedStart = true;
      onSourceChange?.('browser-tts');
      onStart?.();
    }
    onSentenceIndex?.(startIdx);
    speakSentence(startIdx);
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

  pause() {
    if (!this.isPlaying || this.isPaused) return;
    if (this.sourceType === 'google-mp3' && this._audio) {
      try {
        this._audio.pause();
      } catch {
        // ignore
      }
      this.isPlaying = false;
      this.isPaused = true;
    } else if (this.sourceType === 'browser-tts' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // ignore
      }
      this.isPlaying = false;
      this.isPaused = true;
    }
  }

  resume() {
    if (!this.isPaused) return;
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
              onSentenceIndex: ctx.onSentenceIndex,
              onSourceChange: ctx.onSourceChange,
              startIdx: ctx.currentIdx,
            });
          }
        }
      } catch {
        this.isPlaying = false;
        this.isPaused = false;
      }
    }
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
      sourceType: this.sourceType,
      rate: this.playbackRate,
      hasPreGeneratedAudio: Boolean(
        this.manifest &&
          this.manifest.clips &&
          Object.keys(this.manifest.clips).length > 0
      ),
    };
  }
}

export default AudioEngine;

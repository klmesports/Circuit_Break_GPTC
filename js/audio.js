/**
 * CIRCUIT BREAK: GPTC PUNALUR - Web Audio SFX & Malayalam Voice Narrator
 * KLM Esports | Version 2.0.0
 */

let voiceEnabled = true;
let lastSpokenText = "";
let malayalamVoice = null;

function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  const voices = window.speechSynthesis.getVoices();
  malayalamVoice =
    voices.find((v) => v.lang && v.lang.toLowerCase().includes("ml")) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().includes("hi")) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().includes("en-in")) ||
    null;
}

if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function speakMalayalam(text, force = false) {
  lastSpokenText = text;
  if (!voiceEnabled && !force) return;

  // Android KLM ആപ്പിനുള്ളിൽ ആണെങ്കിൽ നേറ്റീവ് TTS ഉപയോഗിക്കും
  if (window.AndroidTTS && typeof window.AndroidTTS.speak === "function") {
    try {
      window.AndroidTTS.speak(String(text));
    } catch (e) {}
    return;
  }

  // വെബ് ബ്രൗസറുകളിൽ (Chrome/Safari) പഴയതുപോലെ തന്നെ പ്രവർത്തിക്കും
  if (!("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "ml-IN";
    if (malayalamVoice) utter.voice = malayalamVoice;
    utter.rate = 0.96;
    utter.pitch = 1.02;
    window.speechSynthesis.speak(utter);
  } catch (e) {}
}

class SoundEngine {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  }
  tone(freq, type, duration, vol = 0.12) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }
  playCollect() {
    this.tone(580, "triangle", 0.12, 0.15);
    setTimeout(() => this.tone(880, "sine", 0.18, 0.15), 80);
  }
  playAlert() {
    this.tone(220, "sawtooth", 0.25, 0.18);
    setTimeout(() => this.tone(180, "sawtooth", 0.3, 0.18), 140);
  }
  playBoost() {
    this.tone(440, "sine", 0.1, 0.12);
    setTimeout(() => this.tone(660, "sine", 0.15, 0.14), 70);
  }
  playWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.tone(f, "triangle", 0.28, 0.16), i * 110);
    });
  }
}

const sfx = new SoundEngine();

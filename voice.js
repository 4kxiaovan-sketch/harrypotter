/* Standalone English audio. Load audio-data.js before this classic script. */
(() => {
  'use strict';
  const { speechSynthesis: synth } = window;
  const normalise = text => text.normalize('NFKC').trim().replace(/[‘’]/g, "'")
    .replace(/[“”"「」]/g, '').replace(/[。！？.!?]+$/g, '').replace(/\s+/g, ' ').toLowerCase();
  const clips = new Map(Object.entries(window.ENGLISH_AUDIO || {}).map(([key, uri]) => [normalise(key), uri]));
  let current = null;
  let utterance = null;
  let pending = null;
  let generation = 0;

  function stopEnglish() {
    generation++;
    if (current) {
      current.onended = current.onerror = null;
      current.pause();
      current.removeAttribute('src');
      current = null;
    }
    if (pending) pending();
    if (utterance) {
      utterance = null;
      synth.cancel();
    }
  }

  function speakLocal(text, id) {
    if (id !== generation || !synth || !window.SpeechSynthesisUtterance) return false;
    const speak = () => {
      if (id !== generation) return false;
      const voices = synth.getVoices().filter(v => v.localService && /^en([-_]|$)/i.test(v.lang));
      const voice = voices.find(v => /^en[-_]GB$/i.test(v.lang)) || voices[0];
      if (!voice) return false;
      const line = new SpeechSynthesisUtterance(text);
      line.voice = voice;
      line.lang = voice.lang;
      line.rate = 0.86;
      line.onend = line.onerror = () => { if (utterance === line) utterance = null; };
      utterance = line;
      synth.speak(line);
      return true;
    };
    if (speak()) return true;
    // Some browsers fill their local voice list asynchronously at first use.
    const ready = () => { if (speak()) clear(); };
    const clear = () => {
      clearTimeout(timer);
      synth.removeEventListener('voiceschanged', ready);
      pending = null;
    };
    const timer = setTimeout(clear, 1600);
    synth.addEventListener('voiceschanged', ready);
    pending = clear;
    return true;
  }

  function readEnglish(value) {
    stopEnglish();
    const text = String(value ?? '').trim();
    if (!text) return false;
    const id = generation;
    const uri = clips.get(normalise(text));
    if (!uri || !window.Audio) return speakLocal(text, id);
    const audio = new Audio();
    current = audio;
    const fallback = () => {
      if (id !== generation || current !== audio) return;
      audio.onerror = audio.onended = null;
      current = null;
      speakLocal(text, id);
    };
    audio.onended = () => { if (current === audio) current = null; };
    audio.onerror = fallback;
    audio.src = uri;
    try {
      audio.play()?.catch(fallback);
    } catch {
      fallback();
    }
    return true;
  }

  window.readEnglish = readEnglish;
  window.stopEnglish = stopEnglish;
  window.addEventListener('pagehide', stopEnglish);
})();

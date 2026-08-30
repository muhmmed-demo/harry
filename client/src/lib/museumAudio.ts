// Design philosophy: audio is an optional atmospheric layer. One original ambient track follows the visitor's physical location and starts only when background music is enabled.
export type AudioSettings = { music: boolean; effects: boolean; voices: boolean; musicVolume: number };
export type MuseumMusicTrack = "entrance" | "forest" | "sky" | "water" | "danger" | "restricted";

const audioKey = "magical-creatures-museum-audio-v1";
const museumMusicSources: Record<MuseumMusicTrack, string> = {
  entrance: "/audio/music-sample-entrance-hall.mp3",
  forest: "/audio/music-v2-forest-whispering.mp3",
  sky: "/audio/music-sample-sky-wing.mp3",
  water: "/audio/music-v2-water-beneath-surface.mp3",
  danger: "/audio/music-sample-danger-wing.mp3",
  restricted: "/audio/music-v2-restricted-must-not-wake.mp3",
};
let context: AudioContext | null = null;
let museumMusic: HTMLAudioElement | null = null;
let activeMuseumTrack: MuseumMusicTrack | null = null;
let musicFadeTimer: number | null = null;

export function loadAudioSettings(): AudioSettings {
  if (typeof window === "undefined") return { music: false, effects: true, voices: true, musicVolume: 0.3 };
  try {
    return { music: false, effects: true, voices: true, musicVolume: 0.3, ...JSON.parse(window.localStorage.getItem(audioKey) ?? "{}") };
  } catch {
    return { music: false, effects: true, voices: true, musicVolume: 0.3 };
  }
}

export function saveAudioSettings(settings: AudioSettings) {
  if (typeof window !== "undefined") window.localStorage.setItem(audioKey, JSON.stringify(settings));
}

function audioContext() {
  if (!context) context = new AudioContext();
  return context;
}

function stopMusicFade() {
  if (musicFadeTimer !== null && typeof window !== "undefined") window.clearInterval(musicFadeTimer);
  musicFadeTimer = null;
}

function fadeMuseumMusic(target: number, afterFade?: () => void) {
  if (!museumMusic || typeof window === "undefined") return;
  stopMusicFade();
  const start = museumMusic.volume;
  const startedAt = window.performance.now();
  const duration = target === 0 ? 320 : 560;
  musicFadeTimer = window.setInterval(() => {
    if (!museumMusic) return;
    const progress = Math.min(1, (window.performance.now() - startedAt) / duration);
    museumMusic.volume = start + (target - start) * progress;
    if (progress < 1) return;
    stopMusicFade();
    afterFade?.();
  }, 32);
}

function getMuseumMusic() {
  if (museumMusic || typeof window === "undefined") return museumMusic;
  museumMusic = new Audio();
  museumMusic.loop = true;
  museumMusic.preload = "auto";
  museumMusic.volume = 0;
  return museumMusic;
}

export async function setMuseumMusicTrack(track: MuseumMusicTrack, enabled: boolean, volume = 0.3) {
  const player = getMuseumMusic();
  if (!player) return;
  if (!enabled) {
    fadeMuseumMusic(0, () => { player.pause(); });
    return;
  }
  const source = museumMusicSources[track];
  const hasNewTrack = activeMuseumTrack !== track || player.src !== new URL(source, window.location.href).href;
  if (hasNewTrack) {
    player.pause();
    player.src = source;
    player.currentTime = 0;
    player.volume = 0;
    activeMuseumTrack = track;
  }
  try {
    await player.play();
    fadeMuseumMusic(Math.min(.55, Math.max(.08, volume)));
  } catch {
    // Browsers may require a later visitor gesture before audible media can start.
  }
}

export function playMuseumEffect(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = audioContext();
    void ctx.resume();
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.type = "triangle";
    tone.frequency.setValueAtTime(440, ctx.currentTime);
    tone.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.035, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);
    tone.connect(gain).connect(ctx.destination);
    tone.start();
    tone.stop(ctx.currentTime + 0.22);
  } catch {
    // AudioContext blocked before gesture
  }
}

export function playClockTick(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = audioContext();
    void ctx.resume();
    const strike = (offset: number, frequency: number) => {
      const tone = ctx.createOscillator();
      const gain = ctx.createGain();
      const at = ctx.currentTime + offset;
      tone.type = "square";
      tone.frequency.setValueAtTime(frequency, at);
      tone.frequency.exponentialRampToValueAtTime(frequency * 0.72, at + 0.055);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.022, at + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.07);
      tone.connect(gain).connect(ctx.destination);
      tone.start(at);
      tone.stop(at + 0.08);
    };
    strike(0, 1320);
    strike(0.18, 1060);
  } catch {
    // AudioContext blocked
  }
}


export const creatureAudioFiles: Record<string, string[]> = {
  niffler: [
    "/sounds/Niffler.1dialogue.mp3.m4a",
    "/sounds/Niffler.2dialogue.mp3.m4a",
    "/sounds/Niffler.3dialogue.mp3.m4a",
    "/sounds/Niffler.4dialogue.mp3.m4a",
    "/sounds/Niffler.5dialogue.mp3.m4a",
    "/sounds/Niffler.6dialogue.mp3.m4a",
    "/sounds/Niffler.7dialogue.mp3.m4a",
    "/sounds/Niffler.8dialogue.mp3.m4a",
    "/sounds/Niffler.9dialogue.mp3.m4a"
  ],
  bowtruckle: [
    "/sounds/bowtruckle.1dialogue.mp3",
    "/sounds/bowtruckle.2dialogue.mp3",
    "/sounds/bowtruckle.3dialogue.mp3",
    "/sounds/bowtruckle.4dialogue.mp3",
    "/sounds/bowtruckle.5dialogue.mp3",
    "/sounds/bowtruckle.6dialogue.mp3"
  ],
  grindylow: [
    "/sounds/Grindylow.1dialogue.mp3.mp3",
    "/sounds/Grindylow.2dialogue.mp3.mp3",
    "/sounds/Grindylow.3dialogue.mp3.mp3",
    "/sounds/Grindylow.4dialogue.mp3.mp3"
  ],
  grindlow: [
    "/sounds/Grindylow.1dialogue.mp3.mp3",
    "/sounds/Grindylow.2dialogue.mp3.mp3",
    "/sounds/Grindylow.3dialogue.mp3.mp3",
    "/sounds/Grindylow.4dialogue.mp3.mp3"
  ],
  hippogriff: [
    "/sounds/Hippogriff.1.dialogue.mp3.m4a",
    "/sounds/Hippogriff.2.dialogue.mp3.m4a",
    "/sounds/Hippogriff.3.dialogue.mp3.m4a"
  ],
  merperson: [
    "/sounds/Merpeople.1dialogue.mp3.m4a",
    "/sounds/Merpeople.2dialogue.mp3.m4a",
    "/sounds/Merpeople.3dialogue.mp3.m4a",
    "/sounds/Merpeople.4dialogue.mp3.m4a",
    "/sounds/Merpeople song.m4a"
  ],
  merpeople: [
    "/sounds/Merpeople.1dialogue.mp3.m4a",
    "/sounds/Merpeople.2dialogue.mp3.m4a",
    "/sounds/Merpeople.3dialogue.mp3.m4a",
    "/sounds/Merpeople.4dialogue.mp3.m4a",
    "/sounds/Merpeople song.m4a"
  ],
  thestral: [
    "/sounds/Thestral...1dialogue.mp3.m4a",
    "/sounds/Thestral...2dialogue.mp3.m4a"
  ],
  manticore: [
    "/sounds/Manticore.dialogue.mp3.mp3"
  ],
  dementor: [
    "/sounds/Dementor .dialogue.mp3.wav"
  ]
};

export const creatureClueFiles: Record<string, string> = {
  niffler: "/audio/clues/niffler.m4a",
  bowtruckle: "/audio/clues/bowtruckle.mp3",
  chimaera: "/audio/clues/chimaera.mp3",
  dragon: "/audio/clues/dragon.m4a",
  kelpie: "/audio/clues/kelpie.wav",
  selkie: "/audio/clues/selkie.wav",
  grindylow: "/audio/clues/grindylow.mp3",
  occamy: "/audio/clues/occamy.m4a"
};

let currentVoiceAudio: HTMLAudioElement | null = null;
let currentGuideAudio: HTMLAudioElement | null = null;

export function stopVoiceAudio() {
  if (currentVoiceAudio) {
    currentVoiceAudio.pause();
    currentVoiceAudio = null;
  }
}

export function playGuideAudio(enabled: boolean, trackUrl: string) {
  if (!enabled || typeof window === "undefined") return;
  if (currentGuideAudio) {
    currentGuideAudio.pause();
    if (currentGuideAudio.src.endsWith(trackUrl)) {
      currentGuideAudio = null;
      return;
    }
  }
  const audio = new Audio(trackUrl);
  audio.loop = false;
  audio.onended = () => {
    if (currentGuideAudio === audio) {
      currentGuideAudio = null;
    }
  };
  currentGuideAudio = audio;
  audio.play().catch(() => {});
}

export function playClueAudio(enabled: boolean, creatureId: string) {
  if (!enabled || typeof window === "undefined") return;
  stopVoiceAudio();
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  if (creatureClueFiles[creatureId]) {
    const audio = new Audio(creatureClueFiles[creatureId]);
    audio.loop = false;
    audio.onended = () => {
      if (currentVoiceAudio === audio) {
        currentVoiceAudio = null;
      }
    };
    currentVoiceAudio = audio;
    audio.play().catch(() => {});
  }
}

export function speakMuseumLine(enabled: boolean, text: string, language: "ar" | "en", creatureId?: string) {
  if (!enabled || typeof window === "undefined") return;
  stopVoiceAudio();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  if (creatureId && creatureAudioFiles[creatureId] && creatureAudioFiles[creatureId].length > 0) {
    const files = creatureAudioFiles[creatureId];
    const randomFile = files[0];
    const audio = new Audio(randomFile);
    audio.loop = false;
    audio.onended = () => {
      if (currentVoiceAudio === audio) {
        currentVoiceAudio = null;
      }
    };
    currentVoiceAudio = audio;
    audio.play().catch(() => {});
    return;
  }

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "ar" ? "ar-EG" : "en-GB";
    utterance.rate = 0.9;
    utterance.pitch = 0.86;
    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn("Speech synthesis unavailable:", e);
  }
}

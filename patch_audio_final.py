import sys

with open('client/src/lib/museumAudio.ts', 'r', encoding='utf-8') as f:
    content = f.read()

audio_extensions = '''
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
    "/sounds/bowtruckle..1dialogue.mp3.mov",
    "/sounds/bowtruckle.2dialogue.mp3.mov",
    "/sounds/bowtruckle.3dialogue.mp3.mov",
    "/sounds/bowtruckle.4dialogue.mp3.mov",
    "/sounds/bowtruckle.5dialogue.mp3.mov",
    "/sounds/bowtruckle.6dialogue.mp3.mov"
  ],
  grindylow: [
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
  niffler: "/sounds/Niffler.clue.mp3.m4a",
  bowtruckle: "/sounds/bowtruckle.clue.mp3.mov",
  chimaera: "/sounds/Chimaera._clue.mp3.ogg",
  dragon: "/sounds/Dragon _clue.mp3.m4a",
  kelpie: "/sounds/Kelpie._clue.mp3.wav",
  selkie: "/sounds/Selkie_clue.mp3.wav"
};

let currentVoiceAudio: HTMLAudioElement | null = null;
let currentGuideAudio: HTMLAudioElement | null = null;

export function playGuideAudio(enabled: boolean, trackUrl: string) {
  if (!enabled || typeof window === "undefined") return;
  if (currentGuideAudio) {
    currentGuideAudio.pause();
    if (currentGuideAudio.src.endsWith(trackUrl)) {
      currentGuideAudio = null;
      return;
    }
  }
  currentGuideAudio = new Audio(trackUrl);
  currentGuideAudio.play().catch(() => {});
}

export function playClueAudio(enabled: boolean, creatureId: string) {
  if (!enabled || typeof window === "undefined") return;
  if (currentVoiceAudio) {
    currentVoiceAudio.pause();
    currentVoiceAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  if (creatureClueFiles[creatureId]) {
    currentVoiceAudio = new Audio(creatureClueFiles[creatureId]);
    currentVoiceAudio.play().catch(() => {});
  }
}
'''

# Replace speakMuseumLine implementation to check for creatureId and play audio file if found
old_speak = '''export function speakMuseumLine(enabled: boolean, text: string, language: "ar" | "en") {
  if (!enabled || typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "ar" ? "ar-EG" : "en-GB";
    utterance.rate = 0.9;
    utterance.pitch = 0.86;
    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn("Speech synthesis unavailable:", e);
  }
}'''

new_speak = '''export function speakMuseumLine(enabled: boolean, text: string, language: "ar" | "en", creatureId?: string) {
  if (!enabled || typeof window === "undefined") return;
  if (currentVoiceAudio) {
    currentVoiceAudio.pause();
    currentVoiceAudio = null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  if (creatureId && creatureAudioFiles[creatureId] && creatureAudioFiles[creatureId].length > 0) {
    const files = creatureAudioFiles[creatureId];
    const randomFile = files[Math.floor(Math.random() * files.length)];
    currentVoiceAudio = new Audio(randomFile);
    currentVoiceAudio.play().catch(() => {});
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
}'''

if old_speak in content:
    content = content.replace(old_speak, audio_extensions + "\n" + new_speak)

with open('client/src/lib/museumAudio.ts', 'w', encoding='utf-8') as f:
    f.write(content)

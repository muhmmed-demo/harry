import "@/creature-master-exhibit.css";
// Design philosophy: a cinematic magical creatures museum — a readable gothic hall with a physical side knowledge booth, never a generic dashboard.
/** Water travel integration: lock the viewport during the physical water route so its scenes replace the hall rather than entering normal page flow. */
import { useEffect, useState, useRef } from "react";
import { CreatureModelCanvas } from "@/components/CreatureModelCanvas";
import { MagicalWandCursor } from "@/components/MagicalWandCursor";
import { MagizoologistAtelier } from "@/components/MagizoologistAtelier";
import { ForestLivingAtmosphere, SkyLivingAtmosphere, WaterLivingAtmosphere, DangerLivingAtmosphere } from "@/components/LivingAtmosphere";
import { basiliskMystery, creatureRecords, galleryRecords, type CreatureId, type GalleryId } from "@/data/museumData";
import { discoverCreature, getForestCreatureState, grantBadge, loadMuseumProgress, saveMuseumProgress, updateForestCreatureState, type MuseumProgress } from "@/lib/museumProgress";
import { loadAudioSettings, playClockTick, playMuseumEffect, saveAudioSettings, setMuseumMusicTrack, speakMuseumLine, playClueAudio, playGuideAudio, stopVoiceAudio, creatureAudioFiles, creatureClueFiles, type AudioSettings, type MuseumMusicTrack } from "@/lib/museumAudio";

/** Design reminder: Forest Hall stays a cinematic Gothic museum location; discovery cues are physical, sparse, and never HUD-like. Water Wing is an independent submerged realm of living rock, glass-water, and contextual discoveries—not a blue-lit hall. */

type Language = "ar" | "en";
type Overlay = "map" | "journal" | "audio" | "quiz" | "gallery" | "creature" | "restricted" | "atelier" | null;
type ForestTravel = "hall" | "opening" | "corridor" | "wing" | "returning";
type SkyTravel = "hall" | "opening" | "corridor" | "wing" | "returning";
type WaterTravel = "hall" | "opening" | "corridor" | "wing" | "returning";
type DangerTravel = "hall" | "opening" | "corridor" | "wing" | "returning";
type RestrictedTravel = "hall" | "opening" | "corridor" | "wing" | "returning";
type AudioToggleKey = "music" | "effects" | "voices";
type WingMusicControls = {
  musicEnabled: boolean;
  musicVolume: number;
  onToggleMusic: () => void;
  onMusicVolumeChange: (value: number) => void;
  musicLabel: string;
  muteMusicLabel: string;
};

const forestResidents = [
  { id: "bowtruckle", clue: "forest-branch-watch" },
  { id: "niffler", clue: "forest-burrow-glint" },
  { id: "centaur", clue: "forest-clearing-watch" },
  { id: "pixie", clue: "forest-flower-light" },
] as const satisfies readonly { id: CreatureId; clue: string }[];

const content = {
  ar: {
    title: "متحف المخلوقات السحرية", hall: "بهو الدخول", number: "01", intro: "تحرّكي بهدوء؛ بعض المعروضات تلاحظك قبل أن تكتشفيها.", enter: "ابدأ التجربة", map: "الخريطة", memory: "ذاكرة", sound: "جاهز للصوت", exhibit: "عرض حي", sculpture: "منحوتة الجناح", sculptureText: "منحوتة زجاجية تستجيب لحركة الضوء في البهو.", console: "منصة المعرفة", challenge: "اسألي سجلّ المخلوقات", challengeText: "قطعة معرفة محفوظة داخل البهو لمن يريد أن يقرأ قبل أن يعبر.", start: "ابدأ التحدي", locations: "المسارات المتاحة", select: "اختر جناحًا", current: "أنت هنا", close: "إغلاق", next: "التالي", retry: "حاول مرة أخرى", correct: "إجابة صحيحة", wrong: "ليست الإجابة الصحيحة", complete: "تم حفظ النتيجة", score: "نتيجتك", scholar: "باحث المخلوقات", scholarText: "أكملت تحدّي بهو الدخول بنتيجة كاملة.", memoryEmpty: "ما زالت الذاكرة فارغة. ابدأ تحدّي المعرفة لتضيف أول اكتشاف.", question: "السؤال", interact: "INTERACT", questions: [
      { q: "لماذا يتخذ البوجارت شكل خوف الشخص؟", options: ["لأنه لا يملك شكلًا ثابتًا", "لأن شكله يعتمد على ما يدركه الشخص ويخشاه", "لأنه يظهر في الأحلام فقط"], correct: 1 },
      { q: "ما الذي يجعل تعويذة ريديكولوس فعالة؟", options: ["تحويل الخوف إلى شيء مضحك", "إطفاء الضوء حوله", "إجباره على العودة للخزانة"], correct: 0 },
      { q: "كيف يضلل الهينكي بانك المسافرين؟", options: ["بالضوء والصوت بعيدًا عن الطريق", "بتحويلهم إلى أشباح", "بالاختباء تحت الماء"], correct: 0 },
      { q: "أي مخلوق يستطيع تغيير حجمه حسب رغبة صاحبه؟", options: ["Niffler", "Occamy", "Bowtruckle"], correct: 1 },
      { q: "ما المخلوق الذي يتغذى على المعادن الثمينة والعملات؟", options: ["Niffler", "Pixie", "Selkie"], correct: 0 },
      { q: "ما المخلوق الذي لا يستطيع رؤيته إلا الأشخاص الذين شهدوا الموت؟", options: ["Phoenix", "Thestral", "Hippogriff"], correct: 1 },
      { q: "أي مخلوق يُعرف بقدرته على النهوض من الرماد؟", options: ["Phoenix", "Dragon", "Centaur"], correct: 0 },
      { q: "ما المخلوق الذي يجمع بين جسم حصان ورأس وأجنحة نسر؟", options: ["Centaur", "Hippogriff", "Kelpie"], correct: 1 },
      { q: "ما المخلوق الذي يعيش في الماء ويشتهر بمهاجمة البشر وسحبهم تحت الماء؟", options: ["Grindylow", "Bowtruckle", "Pixie"], correct: 0 },
      { q: "أي مخلوق نصفه إنسان ونصفه حصان؟", options: ["Centaur", "Mermaid", "Manticore"], correct: 0 },
      { q: "ما المخلوق الذي يشبه الحصان ويمكنه تقليد صوت الإنسان؟", options: ["Thestral", "Kelpie", "Hippogriff"], correct: 1 },
      { q: "أي مخلوق سحري يشبه شجرة صغيرة ويحرس الأشجار؟", options: ["Bowtruckle", "Niffler", "Pixie"], correct: 0 },
      { q: "ما المخلوق الذي يُعرف بأنه من أخطر الوحوش ويمكن أن يقتل بنظراته؟", options: ["Manticore", "Basilisk", "Dragon"], correct: 1 },
      { q: "أي مخلوق سحري يُعرف بأنه طائر ناري ضخم؟", options: ["Phoenix", "Thunderbird", "Occamy"], correct: 0 },
      { q: "ما المخلوق الذي لديه جسد أسد ورأس إنسان وذيل عقرب؟", options: ["Sphinx", "Manticore", "Centaur"], correct: 1 },
      { q: "أي مخلوق صغير معروف بأنه يحب سرقة الأشياء اللامعة؟", options: ["Pixie", "Niffler", "Bowtruckle"], correct: 1 },
      { q: "ما اسم المخلوقات التي تعيش تحت الماء وتشبه البشر؟", options: ["Merpeople", "Selkies", "Centaurs"], correct: 0 },
      { q: "أي مخلوق يُعد من أخطر الكائنات السحرية، ويُصنف كزاحف عملاق؟", options: ["Basilisk", "Grindylow", "Pixie"], correct: 0 },
    ],
  },
  en: {
    title: "MAGICAL CREATURES MUSEUM", hall: "ENTRANCE HALL", number: "01", intro: "Move quietly. Some exhibits notice you before you discover them.", enter: "BEGIN EXPERIENCE", map: "MAP", memory: "MEMORY", sound: "AUDIO READY", exhibit: "LIVE EXHIBIT", sculpture: "WING SCULPTURE", sculptureText: "A glass work that responds to the light moving through the hall.", console: "KNOWLEDGE CONSOLE", challenge: "CONSULT THE CREATURE LEDGER", challengeText: "A preserved piece of knowledge for visitors who read before they cross.", start: "BEGIN CHALLENGE", locations: "AVAILABLE PATHS", select: "CHOOSE A WING", current: "YOU ARE HERE", close: "CLOSE", next: "CONTINUE", retry: "TRY AGAIN", correct: "Correct answer", wrong: "Not quite", complete: "RESULT SAVED", score: "YOUR SCORE", scholar: "CREATURE SCHOLAR", scholarText: "You completed the Entrance Hall knowledge challenge perfectly.", memoryEmpty: "Your memory is empty. Begin the knowledge challenge to add your first discovery.", question: "QUESTION", interact: "EXAMINE", questions: [
      { q: "Why does a Boggart take the form of a person’s fear?", options: ["It has no fixed form", "Its form relies on what a person perceives and fears", "It only appears in dreams"], correct: 1 },
      { q: "What makes the Riddikulus charm effective?", options: ["Turning fear into something funny", "Extinguishing the light around it", "Forcing it back into a cupboard"], correct: 0 },
      { q: "How does a Hinkypunk mislead travellers?", options: ["With light and sound away from the path", "By turning them into ghosts", "By hiding under water"], correct: 0 },
      { q: "Which creature can change its size at its owner’s will?", options: ["Niffler", "Occamy", "Bowtruckle"], correct: 1 },
      { q: "Which creature feeds on precious metals and coins?", options: ["Niffler", "Pixie", "Selkie"], correct: 0 },
      { q: "Which creature can be seen only by people who have witnessed death?", options: ["Phoenix", "Thestral", "Hippogriff"], correct: 1 },
      { q: "Which creature is known for rising from the ashes?", options: ["Phoenix", "Dragon", "Centaur"], correct: 0 },
      { q: "Which creature has a horse’s body and an eagle’s head and wings?", options: ["Centaur", "Hippogriff", "Kelpie"], correct: 1 },
      { q: "Which water-dwelling creature is known for attacking people and pulling them underwater?", options: ["Grindylow", "Bowtruckle", "Pixie"], correct: 0 },
      { q: "Which creature is half human and half horse?", options: ["Centaur", "Mermaid", "Manticore"], correct: 0 },
      { q: "Which horse-like creature can imitate a human voice?", options: ["Thestral", "Kelpie", "Hippogriff"], correct: 1 },
      { q: "Which magical creature resembles a small tree and guards trees?", options: ["Bowtruckle", "Niffler", "Pixie"], correct: 0 },
      { q: "Which creature is among the most dangerous beasts and can kill with its gaze?", options: ["Manticore", "Basilisk", "Dragon"], correct: 1 },
      { q: "Which magical creature is known as a large fiery bird?", options: ["Phoenix", "Thunderbird", "Occamy"], correct: 0 },
      { q: "Which creature has a lion’s body, a human head, and a scorpion’s tail?", options: ["Sphinx", "Manticore", "Centaur"], correct: 1 },
      { q: "Which small creature is known for stealing shiny things?", options: ["Pixie", "Niffler", "Bowtruckle"], correct: 1 },
      { q: "What are the human-like creatures that live underwater called?", options: ["Merpeople", "Selkies", "Centaurs"], correct: 0 },
      { q: "Which extremely dangerous magical creature is classified as a giant reptile?", options: ["Basilisk", "Grindylow", "Pixie"], correct: 0 },
    ],
  },
} as const;

const medalContent = {
  ar: {
    title: "وسام المعرفة",
    badgeTitle: "بطاقة إنجاز الباحث",
    download: "تحميل البطاقة",
    nameLabel: "اسمك في سجل القاعة",
    namePlaceholder: "اكتبي الاسم كما تريدينه على البطاقة",
    certificateFor: "مُمنح إلى",
    visitorFallback: "ضيف القاعة",
    gold: "الوسام الذهبي",
    silver: "الوسام الفضي",
    bronze: "الوسام البرونزي",
    goldText: "انفتح لك سجلّ القاعة؛ اسمك الآن بين حراس أسرار المخلوقات السحرية.",
    silverText: "سجّل حضورك بين باحثي القاعة؛ وما زالت أسرارها في انتظارك.",
    bronzeText: "بدأ اسمك يُكتب في سجل القاعة؛ عُد لتكشف مزيدًا من أسرارها.",
  },
  en: {
    title: "KNOWLEDGE MEDAL",
    badgeTitle: "CREATURE SCHOLAR CARD",
    download: "DOWNLOAD BADGE",
    nameLabel: "YOUR NAME IN THE HALL RECORD",
    namePlaceholder: "Enter the name for your certificate",
    certificateFor: "PRESENTED TO",
    visitorFallback: "HALL VISITOR",
    gold: "GOLD MEDAL",
    silver: "SILVER MEDAL",
    bronze: "BRONZE MEDAL",
    goldText: "The Hall’s hidden ledger now bears your name among its creature keepers.",
    silverText: "Your mark is in the Hall’s archive; more secrets await your return.",
    bronzeText: "Your name has entered the Hall’s ledger; return to uncover what remains.",
  },
} as const;

const museumText = {
  ar: {
    map: "خريطة المتحف", journal: "جورنال المتحف", sound: "الصوت", settings: "إعدادات الصوت", backgroundMusic: "موسيقى الخلفية", musicLevel: "مستوى الموسيقى", effects: "المؤثرات", voices: "أصوات المخلوقات", mapTitle: "خريطة المتحف", mapCopy: "اختاري معرضًا لفتح سجلاته ومعروضاته الحية.", journalTitle: "جورنال الزائر", journalCopy: "سجل خاص بكل قاعة ومخلوق ودليل ووسام اكتشفته.", galleries: "الأقسام المستكشفة", creatures: "المخلوقات المكتشفة", clues: "الأدلة المكتشفة", badges: "الأوسمة", noDiscoveries: "ما زال الجورنال ينتظر أول اكتشاف.", enterMap: "دخول المتحف", explore: "استكشفي المعرض", selectCreature: "اختاري مخلوقًا", returnMap: "العودة للخريطة", returnGallery: "العودة للمعرض", facts: "سجل الحقائق", personality: "الطبع", dialogue: "رسالة المعروض", animation: "الحركة", listen: "استمع", readSource: "مصدر السجل", restricted: "الجناح المحظور", locked: "مقفل", unlocked: "تم فتح الجناح", lockedCopy: "ثلاثة أختام تحرس هذا الجناح. ابدئي لغز البازيليسك لفتح السجل.", solve: "حل اللغز", seal: "الختم", clueFound: "تمت إضافة دليل إلى الجورنال", honorBadge: "وسام الشرف", honorBadgeCopy: "نجحت في اختبار عالم المخلوقات داخل بهو الدخول.", quizOptional: "اختبار اختياري", mysterySolved: "تم فك أختام الجناح المحظور.", next: "التالي", correct: "إجابة صحيحة", wrong: "إجابة غير صحيحة، راجعي السجل وحاولي مرة أخرى.", retryMystery: "إعادة اللغز", atelier: "المرسم السحري 🎨", atelierTitle: "كراسة الرسام السحري",
  },
  en: {
    map: "MUSEUM MAP", journal: "MUSEUM JOURNAL", sound: "SOUND CONTROL", settings: "SOUND SETTINGS", backgroundMusic: "BACKGROUND MUSIC", musicLevel: "MUSIC LEVEL", effects: "SOUND EFFECTS", voices: "CREATURE VOICE-OVERS", mapTitle: "MUSEUM MAP", mapCopy: "Choose a gallery to open its living records and exhibits.", journalTitle: "VISITOR JOURNAL", journalCopy: "A personal record of every gallery, creature, clue, and badge you have uncovered.", galleries: "EXPLORED GALLERIES", creatures: "DISCOVERED CREATURES", clues: "DISCOVERED CLUES", badges: "EARNED BADGES", noDiscoveries: "The journal is waiting for its first discovery.", enterMap: "ENTER MUSEUM", explore: "EXPLORE GALLERY", selectCreature: "CHOOSE A CREATURE", returnMap: "RETURN TO MAP", returnGallery: "RETURN TO GALLERY", facts: "FACT FILE", personality: "PERSONALITY", dialogue: "EXHIBIT MESSAGE", animation: "ANIMATION", listen: "LISTEN", readSource: "RECORD SOURCE", restricted: "RESTRICTED WING", locked: "LOCKED", unlocked: "UNLOCKED", lockedCopy: "Three seals guard this wing. Begin the Basilisk mystery to open its record.", solve: "SOLVE THE MYSTERY", seal: "SEAL", clueFound: "A clue has been added to the journal", honorBadge: "HONOR BADGE", honorBadgeCopy: "Awarded for completing the optional Entrance Hall Magizoologist Quiz.", quizOptional: "OPTIONAL QUIZ", mysterySolved: "The Restricted Wing seals have been released.", next: "CONTINUE", correct: "Correct answer", wrong: "Not quite. Review the record and try again.", retryMystery: "RESTART MYSTERY", atelier: "ARTISTIC HANDS 🎨", atelierTitle: "THE MAGIZOOLOGIST'S SKETCHBOOK",
  },
} as const;

type MedalTier = "gold" | "silver" | "bronze";

function getMedalTier(score: number, total: number): MedalTier {
  const percentage = total === 0 ? 0 : score / total;
  if (percentage >= 0.85) return "gold";
  if (percentage >= 0.65) return "silver";
  return "bronze";
}

function escapeXml(value: string) {
  const replacements: Record<string, string> = { "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", "\"": "&quot;" };
  return value.replace(/[<>&'\"]/g, (character) => replacements[character]);
}

function downloadAchievementBadge({ tier, label, score, total, language, name }: { tier: MedalTier; label: string; score: number; total: number; language: Language; name: string }) {
  const palettes = {
    gold: { edge: "#fff0b7", light: "#f7ca5f", core: "#a86b1f", shadow: "#42220c" },
    silver: { edge: "#f7fbff", light: "#cbd7e1", core: "#788897", shadow: "#293744" },
    bronze: { edge: "#ffd2a4", light: "#d88953", core: "#854221", shadow: "#3c1b0d" },
  }[tier];
  const museumTitle = language === "ar" ? "متحف المخلوقات السحرية" : "MAGICAL CREATURES MUSEUM";
  const scoreLabel = language === "ar" ? `النتيجة ${score} / ${total}` : `SCORE ${score} / ${total}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img" aria-label="${escapeXml(label)}"><defs><radialGradient id="night" cx="50%" cy="0%"><stop stop-color="#23354a"/><stop offset=".56" stop-color="#101925"/><stop offset="1" stop-color="#060b12"/></radialGradient><radialGradient id="seal" cx="35%" cy="23%"><stop stop-color="${palettes.edge}"/><stop offset=".22" stop-color="${palettes.light}"/><stop offset=".65" stop-color="${palettes.core}"/><stop offset="1" stop-color="${palettes.shadow}"/></radialGradient><filter id="glow"><feGaussianBlur stdDeviation="10" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="1200" height="675" fill="url(#night)"/><rect x="18" y="18" width="1164" height="639" fill="none" stroke="${palettes.light}" stroke-opacity=".55" stroke-width="5"/><circle cx="600" cy="334" r="228" fill="none" stroke="#e7c979" stroke-opacity=".34" stroke-width="2"/><circle cx="600" cy="334" r="205" fill="none" stroke="#e7c979" stroke-opacity=".4" stroke-width="2" stroke-dasharray="3 14"/><g transform="translate(600 334)" filter="url(#glow)"><path d="M0-150L38-112L91-129L105-78L153-52L126 0L153 52L105 78L91 129L38 112L0 150L-38 112L-91 129L-105 78L-153 52L-126 0L-153-52L-105-78L-91-129L-38-112Z" fill="url(#seal)" stroke="${palettes.edge}" stroke-width="7"/><circle r="106" fill="none" stroke="${palettes.edge}" stroke-opacity=".84" stroke-width="3"/><circle r="78" fill="none" stroke="${palettes.shadow}" stroke-opacity=".65" stroke-width="5"/><text x="0" y="20" fill="#fff7d7" font-size="78" text-anchor="middle" font-family="serif">✦</text><text x="0" y="57" fill="${palettes.shadow}" font-size="23" font-weight="700" letter-spacing="7" text-anchor="middle" font-family="sans-serif">${tier.toUpperCase()}</text></g><text x="600" y="110" fill="#f6e7c5" font-size="25" font-weight="700" letter-spacing="7" text-anchor="middle" font-family="sans-serif">${escapeXml(museumTitle)}</text><text x="600" y="570" fill="${palettes.edge}" font-size="45" font-weight="700" text-anchor="middle" font-family="serif">${escapeXml(label)}</text><text x="600" y="615" fill="#d8c9a9" font-size="25" font-weight="600" letter-spacing="4" text-anchor="middle" font-family="sans-serif">${escapeXml(scoreLabel)}</text></svg>`;
  const recipientName = name.trim() || (language === "ar" ? "ضيف القاعة" : "HALL VISITOR");
  const certificateFor = language === "ar" ? "مُمنح إلى" : "PRESENTED TO";
  const certificateFrame = svg
    .replaceAll('cx="600" cy="334" r="228"', 'cx="600" cy="266" r="156"')
    .replaceAll('cx="600" cy="334" r="205"', 'cx="600" cy="266" r="136"')
    .replace('translate(600 334)', 'translate(600 266)')
    .replace('y="110"', 'y="70"')
    .replace('y="570"', 'y="566"')
    .replace('y="615"', 'y="614"');
  const personalizedSvg = certificateFrame.replace("</svg>", `<path d="M300 442H900M390 532H810" fill="none" stroke="${palettes.light}" stroke-opacity=".42" stroke-width="2"/><text x="600" y="472" fill="#bca274" font-size="18" font-weight="700" letter-spacing="4" text-anchor="middle" font-family="sans-serif">${escapeXml(certificateFor)}</text><text x="600" y="512" fill="${palettes.edge}" font-size="35" font-weight="700" text-anchor="middle" font-family="serif">${escapeXml(recipientName)}</text></svg>`);
  const blob = new Blob([personalizedSvg], { type: "image/svg+xml;charset=utf-8" });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = `magical-creatures-museum-${tier}-badge.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(downloadUrl);
}

export default function GameCanvas() {
  const [language, setLanguage] = useState<Language>("ar");
  const [overlay, setOverlay] = useState<Overlay>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("creature")) return "creature";
    if (params.has("map")) return "map";
    return null;
  });
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [visitorName, setVisitorName] = useState("");
  const [progress, setProgress] = useState<MuseumProgress>(() => loadMuseumProgress());
  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => loadAudioSettings());
  const [activeGallery, setActiveGallery] = useState<GalleryId | null>(null);
  const [activeCreature, setActiveCreature] = useState<CreatureId | null>(() => (new URLSearchParams(window.location.search).get("creature") as CreatureId) || null);
  const [forestTravel, setForestTravel] = useState<ForestTravel>(() => new URLSearchParams(window.location.search).get("wing") === "forest" ? "wing" : "hall");
  const [skyTravel, setSkyTravel] = useState<SkyTravel>(() => new URLSearchParams(window.location.search).get("wing") === "sky" ? "wing" : "hall");
  const [waterTravel, setWaterTravel] = useState<WaterTravel>(() => new URLSearchParams(window.location.search).get("wing") === "water" ? "wing" : "hall");
  const [dangerTravel, setDangerTravel] = useState<DangerTravel>(() => new URLSearchParams(window.location.search).get("wing") === "danger" ? "wing" : "hall");
  const [restrictedTravel, setRestrictedTravel] = useState<RestrictedTravel>(() => new URLSearchParams(window.location.search).get("wing") === "restricted" ? "wing" : "hall");
  const [restrictedGateNotice, setRestrictedGateNotice] = useState<"midnight" | "riddle" | "open" | null>(null);
  const [restrictedConclusion, setRestrictedConclusion] = useState("");
  const [restrictedConclusionState, setRestrictedConclusionState] = useState<"idle" | "insufficient" | "wrong">("idle");
  const [restrictedCluesOpen, setRestrictedCluesOpen] = useState(false);
  const [isMidnight, setIsMidnight] = useState(() => new URLSearchParams(window.location.search).has("midnight"));
  const [experienceStarted, setExperienceStarted] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.has("entered") || params.has("map") || params.has("wing") || params.has("midnight") || params.has("creature");
  });
  const [introLeaving, setIntroLeaving] = useState(false);
  const [clockCloseup, setClockCloseup] = useState(() => new URLSearchParams(window.location.search).has("clock"));
  const [clockHoverPreview] = useState(() => new URLSearchParams(window.location.search).has("clockhover"));
  const [clockEngaged, setClockEngaged] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const t = content[language];
  const medal = medalContent[language];
  const ui = museumText[language];
  const dir = language === "ar" ? "rtl" : "ltr";
  const hero = "/images/entrance-hall-four-wing-doors-danger.png";
  const quizLength = t.questions.length;
  const currentQuestion = t.questions[Math.min(activeQuestion, quizLength - 1)];
  const hasRestrictedEvidence = progress.discoveredClues.filter(c => ["basilisk-reflection", "basilisk-gaze", "parseltongue-seal"].includes(c)).length >= 3;
  const activeMusicTrack: MuseumMusicTrack = restrictedTravel !== "hall" ? "restricted" : dangerTravel !== "hall" ? "danger" : waterTravel !== "hall" ? "water" : skyTravel !== "hall" ? "sky" : forestTravel !== "hall" ? "forest" : "entrance";

  useEffect(() => { document.documentElement.lang = language; document.documentElement.dir = dir; }, [language, dir]);
  useEffect(() => {
    const waterActive = waterTravel !== "hall";
    const skyActive = skyTravel !== "hall";
    const dangerActive = dangerTravel !== "hall";
    const restrictedActive = restrictedTravel !== "hall";
    document.documentElement.classList.toggle("museum-water-active", waterActive);
    document.body.classList.toggle("museum-water-active", waterActive);
    document.documentElement.classList.toggle("museum-sky-active", skyActive);
    document.body.classList.toggle("museum-sky-active", skyActive);
    document.documentElement.classList.toggle("museum-danger-active", dangerActive);
    document.body.classList.toggle("museum-danger-active", dangerActive);
    document.documentElement.classList.toggle("museum-restricted-active", restrictedActive);
    document.body.classList.toggle("museum-restricted-active", restrictedActive);
    return () => {
      document.documentElement.classList.remove("museum-water-active", "museum-sky-active", "museum-danger-active", "museum-restricted-active");
      document.body.classList.remove("museum-water-active", "museum-sky-active", "museum-danger-active", "museum-restricted-active");
    };
  }, [dangerTravel, restrictedTravel, skyTravel, waterTravel]);
  useEffect(() => { saveMuseumProgress(progress); }, [progress]);
  useEffect(() => { saveAudioSettings(audioSettings); }, [audioSettings]);
  useEffect(() => { void setMuseumMusicTrack(activeMusicTrack, audioSettings.music, audioSettings.musicVolume); }, [activeMusicTrack, audioSettings.music, audioSettings.musicVolume]);
  const startChallenge = () => { setActiveQuestion(0); setAnswer(null); setScore(0); setOverlay("quiz"); };
  const activateClock = () => {
    if (isMidnight || clockCloseup) return;
    playClockTick(audioSettings.effects);
    setClockCloseup(true);
    window.setTimeout(() => { setIsMidnight(true); setClockCloseup(false); }, 2900);
  };
  const chooseAnswer = (index: number) => { if (answer !== null) return; setAnswer(index); if (index === currentQuestion.correct) setScore((previous) => previous + 1); };
  const continueChallenge = () => {
    if (answer === null) return;
    if (activeQuestion === quizLength - 1) { if (score / quizLength >= 0.7) setProgress((current) => grantBadge(current, "honor")); setActiveQuestion(quizLength); return; }
    setActiveQuestion((previous) => previous + 1); setAnswer(null);
  };
  const quizComplete = activeQuestion >= quizLength;
  const isAnyTravelling = forestTravel !== "hall" || skyTravel !== "hall" || waterTravel !== "hall" || dangerTravel !== "hall" || restrictedTravel !== "hall";
  const openMap = () => { playMuseumEffect(audioSettings.effects); setOverlay("map"); };
  const beginForestJourney = () => {
    if (isAnyTravelling) return;
    playMuseumEffect(audioSettings.effects);
    setOverlay(null);
    setForestTravel("opening");
    window.setTimeout(() => setForestTravel("corridor"), 950);
    window.setTimeout(() => {
      setForestTravel("wing");
      setProgress((current) => ({ ...current, exploredGalleries: Array.from(new Set<GalleryId>([...current.exploredGalleries, "forest"])) }));
    }, 2550);
  };
  const returnFromForest = () => {
    if (forestTravel !== "wing") return;
    setForestTravel("returning");
    window.setTimeout(() => setForestTravel("hall"), 1700);
  };
  const beginSkyJourney = () => {
    if (isAnyTravelling) return;
    playMuseumEffect(audioSettings.effects);
    setOverlay(null);
    setSkyTravel("opening");
    window.setTimeout(() => setSkyTravel("corridor"), 900);
    window.setTimeout(() => {
      setSkyTravel("wing");
      setProgress((current) => ({ ...current, exploredGalleries: Array.from(new Set<GalleryId>([...current.exploredGalleries, "sky"])), discoveredClues: Array.from(new Set([...current.discoveredClues, "basilisk-gaze"])) }));
    }, 2480);
  };
  const returnFromSky = () => {
    if (skyTravel !== "wing") return;
    setSkyTravel("returning");
    window.setTimeout(() => setSkyTravel("hall"), 1650);
  };
  const beginWaterJourney = () => {
    if (isAnyTravelling) return;
    playMuseumEffect(audioSettings.effects);
    setOverlay(null);
    setWaterTravel("opening");
    window.setTimeout(() => setWaterTravel("corridor"), 900);
    window.setTimeout(() => {
      setWaterTravel("wing");
      setProgress((current) => ({ ...current, exploredGalleries: Array.from(new Set<GalleryId>([...current.exploredGalleries, "water"])), discoveredClues: Array.from(new Set([...current.discoveredClues, "parseltongue-seal"])) }));
    }, 2480);
  };
  const returnFromWater = () => {
    if (waterTravel !== "wing") return;
    setWaterTravel("returning");
    window.setTimeout(() => setWaterTravel("hall"), 1650);
  };
  const beginDangerJourney = () => {
    if (isAnyTravelling) return;
    playMuseumEffect(audioSettings.effects);
    setOverlay(null);
    setDangerTravel("opening");
    window.setTimeout(() => setDangerTravel("corridor"), 950);
    window.setTimeout(() => {
      setDangerTravel("wing");
      setProgress((current) => ({ ...current, exploredGalleries: Array.from(new Set<GalleryId>([...current.exploredGalleries, "dangerous"])) }));
    }, 2580);
  };
  const returnFromDanger = () => {
    if (dangerTravel !== "wing") return;
    setDangerTravel("returning");
    window.setTimeout(() => setDangerTravel("hall"), 1700);
  };
  const openGallery = (galleryId: GalleryId) => {
    if (isAnyTravelling) return;
    playMuseumEffect(audioSettings.effects);
    if (galleryId === "forest") { beginForestJourney(); return; }
    if (galleryId === "sky") { beginSkyJourney(); return; }
    if (galleryId === "water") { beginWaterJourney(); return; }
    if (galleryId === "dangerous") { beginDangerJourney(); return; }
    setActiveGallery(galleryId);
    setProgress((current) => ({ ...current, exploredGalleries: Array.from(new Set([...current.exploredGalleries, galleryId])) }));
    setOverlay("gallery");
  };
  const openCreature = (creatureId: CreatureId) => {
    const creature = creatureRecords[creatureId];
    playMuseumEffect(audioSettings.effects);
    setActiveCreature(creatureId);
    setProgress((current) => discoverCreature(current, creatureId, creature.gallery, creature.clue));
    setOverlay("creature");
  };
  const updateAudio = (key: AudioToggleKey, value: boolean) => {
    const next = { ...audioSettings, [key]: value };
    setAudioSettings(next);
    if (key === "music") void setMuseumMusicTrack(activeMusicTrack, value, audioSettings.musicVolume);
    if (key === "effects") playMuseumEffect(value);
  };
  const updateMusicVolume = (value: number) => {
    const musicVolume = Math.min(.55, Math.max(.08, value));
    setAudioSettings((current) => ({ ...current, musicVolume }));
    void setMuseumMusicTrack(activeMusicTrack, audioSettings.music, musicVolume);
  };
  const musicControlCopy = language === "ar" ? "الموسيقى" : "MUSIC";
  const muteMusicCopy = language === "ar" ? "كتم الموسيقى" : "MUTE MUSIC";
  const enterMuseumHall = () => {
    if (introLeaving) return;
    playMuseumEffect(audioSettings.effects);
    setIntroLeaving(true);
    window.setTimeout(() => setExperienceStarted(true), 460);
  };
  const openRestrictedWing = () => {
    if (isAnyTravelling) return;
    playMuseumEffect(audioSettings.effects);
    setOverlay(null);
    setRestrictedGateNotice(null);
    setRestrictedTravel("opening");
    window.setTimeout(() => setRestrictedTravel("corridor"), 880);
    window.setTimeout(() => setRestrictedTravel("wing"), 2380);
  };
  const beginRestrictedJourney = () => {
    if (isAnyTravelling) return;
    playMuseumEffect(audioSettings.effects);
    if (!isMidnight) { setRestrictedGateNotice("midnight"); return; }
    if (!progress.restrictedMidnightUnlocked) { setRestrictedConclusion(""); setRestrictedConclusionState("idle"); setRestrictedCluesOpen(false); setRestrictedGateNotice("riddle"); return; }
    openRestrictedWing();
  };
  const returnFromRestricted = () => {
    if (restrictedTravel !== "wing") return;
    setRestrictedTravel("returning");
    window.setTimeout(() => setRestrictedTravel("hall"), 1650);
  };
  const submitRestrictedConclusion = () => {
    if (!hasRestrictedEvidence) { setRestrictedConclusionState("insufficient"); return; }
    const normalized = restrictedConclusion.toLocaleLowerCase().replace(/[\s\-_.،,!?]/g, "");
    const isCorrect = normalized === "basilisk" || normalized === "البازيليسك";
    if (!isCorrect) { setRestrictedConclusionState("wrong"); return; }
    setProgress((current) => ({ ...current, restrictedUnlocked: true, restrictedMidnightUnlocked: true, discoveredClues: Array.from(new Set([...current.discoveredClues, "basilisk-reflection", "basilisk-gaze", "parseltongue-seal"])) }));
    setRestrictedGateNotice("open");
  };

  if (!experienceStarted) return <MuseumIntroScreen language={language} leaving={introLeaving} onEnter={enterMuseumHall} onLanguageChange={setLanguage} />;

  return <div className="mobile-wide-frame">
    <MagicalWandCursor />
    <main className={`atlas-root ${isMidnight ? "is-midnight" : ""} is-entered ${clockCloseup ? "clock-closeup" : ""} ${clockHoverPreview ? "clock-hover-preview" : ""} ${clockEngaged || clockHoverPreview ? "is-clock-engaged" : ""} forest-${forestTravel} sky-${skyTravel} water-${waterTravel} danger-${dangerTravel} restricted-${restrictedTravel}`} dir={dir}>
    <div className="atlas-hero" style={{ backgroundImage: `url(${hero})` }} />
    <div className="atlas-wash" />
    <div className="atlas-light-line atlas-line-one" /><div className="atlas-light-line atlas-line-two" />
    <div className="clock-aura" aria-hidden="true"><i className="clock-hour" /><b className="clock-minute" /><em /></div>
    <button className="clock-hotspot" onClick={activateClock} onMouseEnter={() => setClockEngaged(true)} onMouseLeave={() => setClockEngaged(false)} onFocus={() => setClockEngaged(true)} onBlur={() => setClockEngaged(false)} aria-label={language === "ar" ? "الساعة الكبرى" : "Grand Clock"}><i /></button>
    <button className="sky-entrance" onClick={beginSkyJourney} aria-label={language === "ar" ? "الانتقال إلى جناح السماء" : "Enter the Sky Wing"}><span>{language === "ar" ? "جناح السماء" : "SKY WING"}</span><i aria-hidden="true" /></button>
    <button className="forest-entrance" onClick={beginForestJourney} aria-label={language === "ar" ? "الانتقال إلى جناح الغابة" : "Enter the Forest Wing"}><span>{language === "ar" ? "جناح الغابة" : "FOREST WING"}</span></button>
    <button className="water-entrance" onClick={beginWaterJourney} aria-label={language === "ar" ? "الانتقال إلى جناح الماء" : "Enter the Water Wing"}><span>{language === "ar" ? "جناح الماء" : "WATER WING"}</span><i aria-hidden="true" /></button>
    <button className="danger-entrance" onClick={beginDangerJourney} aria-label={language === "ar" ? "الانتقال إلى جناح المخلوقات الخطيرة" : "Enter the Dangerous Creatures Wing"}><span>{language === "ar" ? "جناح المخلوقات الخطيرة" : "DANGEROUS CREATURES"}</span><i aria-hidden="true" /></button>
    <button className="atelier-entrance-hotspot" onClick={() => setOverlay("atelier")} aria-label={language === "ar" ? "مرسم المستكشف السحري" : "Magizoologist's Atelier"}><span>🎨 {language === "ar" ? "المرسم السحري" : "Artistic Hands"}</span><i aria-hidden="true">✦</i></button>
    <button className={`restricted-entrance ${progress.restrictedMidnightUnlocked ? "is-unsealed" : "is-locked"}`} onClick={beginRestrictedJourney} aria-label={language === "ar" ? (progress.restrictedMidnightUnlocked ? "دخول الجناح المحظور" : "ممنوع الدخول حتى منتصف الليل وحل اللغز") : (progress.restrictedMidnightUnlocked ? "Enter the Restricted Wing" : "No entry until midnight and the riddle is solved")}><span>{language === "ar" ? "ممنوع الدخول" : "NO ENTRY"}</span><em>{language === "ar" ? "مختوم" : "SEALED"}</em><i aria-hidden="true" /></button>
    {forestTravel !== "hall" && <ForestJourney language={language} phase={forestTravel} progress={progress} onProgress={setProgress} onReturn={returnFromForest} onInspectCreature={openCreature} musicEnabled={audioSettings.music} musicVolume={audioSettings.musicVolume} onToggleMusic={() => updateAudio("music", !audioSettings.music)} onMusicVolumeChange={updateMusicVolume} musicLabel={musicControlCopy} muteMusicLabel={muteMusicCopy} />}
    {skyTravel !== "hall" && <SkyHall language={language} phase={skyTravel} onReturn={returnFromSky} onInspectCreature={openCreature} musicEnabled={audioSettings.music} musicVolume={audioSettings.musicVolume} onToggleMusic={() => updateAudio("music", !audioSettings.music)} onMusicVolumeChange={updateMusicVolume} musicLabel={musicControlCopy} muteMusicLabel={muteMusicCopy} />}
    {waterTravel !== "hall" && <WaterHall language={language} phase={waterTravel} onReturn={returnFromWater} onInspectCreature={openCreature} musicEnabled={audioSettings.music} musicVolume={audioSettings.musicVolume} onToggleMusic={() => updateAudio("music", !audioSettings.music)} onMusicVolumeChange={updateMusicVolume} musicLabel={musicControlCopy} muteMusicLabel={muteMusicCopy} />}
    {dangerTravel !== "hall" && <DangerHall language={language} phase={dangerTravel} onReturn={returnFromDanger} onInspectCreature={openCreature} musicEnabled={audioSettings.music} musicVolume={audioSettings.musicVolume} onToggleMusic={() => updateAudio("music", !audioSettings.music)} onMusicVolumeChange={updateMusicVolume} musicLabel={musicControlCopy} muteMusicLabel={muteMusicCopy} />}
    {restrictedTravel !== "hall" && <RestrictedWing language={language} phase={restrictedTravel} progress={progress} onReturn={returnFromRestricted} onInspectCreature={openCreature} musicEnabled={audioSettings.music} musicVolume={audioSettings.musicVolume} onToggleMusic={() => updateAudio("music", !audioSettings.music)} onMusicVolumeChange={updateMusicVolume} musicLabel={musicControlCopy} muteMusicLabel={muteMusicCopy} />}
    {restrictedGateNotice && restrictedTravel === "hall" && <RestrictedConclusionGate language={language} stage={restrictedGateNotice} evidenceReady={hasRestrictedEvidence} clues={progress.discoveredClues.filter(c => ["basilisk-reflection", "basilisk-gaze", "parseltongue-seal"].includes(c))} conclusion={restrictedConclusion} conclusionState={restrictedConclusionState} cluesOpen={restrictedCluesOpen} onClose={() => setRestrictedGateNotice(null)} onConclusionChange={(value) => { setRestrictedConclusion(value); setRestrictedConclusionState("idle"); }} onToggleClues={() => setRestrictedCluesOpen((open) => !open)} onSubmit={submitRestrictedConclusion} onEnter={openRestrictedWing} />}

    <header className="atlas-header">
      <div className="atlas-brand"><i className="atlas-symbol" aria-hidden="true" /><div><span>{t.title}</span><strong>{t.hall}</strong></div></div>
      <nav className="atlas-nav" aria-label="Museum tools"><button className="mobile-tools-trigger" onClick={() => setMobileToolsOpen((open) => !open)} aria-expanded={mobileToolsOpen} aria-label={language === "ar" ? "أدوات المتحف" : "Museum tools"}>☰</button><div className={`atlas-tool-cluster ${mobileToolsOpen ? "is-open" : ""}`}><button className="atlas-tool-menu-item atlas-knowledge-menu-item" onClick={() => { startChallenge(); setMobileToolsOpen(false); }}><i aria-hidden="true">◉</i><span>{t.console}</span><b>{t.challenge}</b></button><button onClick={() => { openMap(); setMobileToolsOpen(false); }}>{ui.map}</button><button onClick={() => { setOverlay("journal"); setMobileToolsOpen(false); }}>{ui.journal}</button><button className="atlas-tool-menu-item" onClick={() => { setOverlay("atelier"); setMobileToolsOpen(false); }}>{ui.atelier}</button><button className="audio-pill" onClick={() => { setOverlay("audio"); setMobileToolsOpen(false); }}>● {ui.sound}</button><div className="language-switch" dir="ltr"><button className={language === "en" ? "active" : ""} onClick={() => { setLanguage("en"); setMobileToolsOpen(false); }}>EN</button><button className={language === "ar" ? "active" : ""} onClick={() => { setLanguage("ar"); setMobileToolsOpen(false); }}>ع</button></div></div></nav>
    </header>

    <p className="hall-wayfinding" aria-hidden="true">{t.hall}</p>

    {overlay === "map" && <Overlay onClose={() => setOverlay(null)}><MuseumMap language={language} ui={ui} progress={progress} onGallery={openGallery} onRestricted={beginRestrictedJourney} /></Overlay>}
    {overlay === "journal" && <Overlay onClose={() => setOverlay(null)}><MuseumJournal language={language} ui={ui} progress={progress} onOpenAtelier={() => setOverlay("atelier")} /></Overlay>}
    {overlay === "audio" && <Overlay onClose={() => setOverlay(null)}><AudioSettingsPanel ui={ui} settings={audioSettings} onChange={updateAudio} onMusicVolumeChange={updateMusicVolume} /></Overlay>}
    {overlay === "gallery" && activeGallery && activeGallery !== "forest" && activeGallery !== "water" && activeGallery !== "dangerous" && <Overlay onClose={() => setOverlay(null)}><GalleryView language={language} ui={ui} galleryId={activeGallery} onBack={openMap} onCreature={openCreature} /></Overlay>}
    {overlay === "creature" && activeCreature && <CreatureExhibit language={language} ui={ui} creatureId={activeCreature} audioSettings={audioSettings} isMidnight={isMidnight} onBack={() => setOverlay(null)} />}
    {overlay === "atelier" && <MagizoologistAtelier language={language} onBack={() => setOverlay(null)} onInspectCreature={(creatureId) => { setOverlay("creature"); setActiveCreature(creatureId); }} />}
    {overlay === "quiz" && <Overlay onClose={() => setOverlay(null)}><SequentialQuiz t={t} medal={medal} activeQuestion={activeQuestion} answer={answer} score={score} complete={quizComplete} visitorName={visitorName} onVisitorNameChange={setVisitorName} onAnswer={chooseAnswer} onContinue={continueChallenge} onRestart={startChallenge} onDownload={(tier, label, name) => downloadAchievementBadge({ tier, label, score, total: quizLength, language, name })} /></Overlay>}
    {(() => {
      const getGuideTrack = () => {
        if (overlay === "audio" || overlay === "journal" || overlay === "creature") return "/sounds/guide_buttons.m4a";
        if (overlay === "quiz") return "/sounds/guide_ending1.m4a";
        if (forestTravel === "wing") return "/sounds/guide_niffler_bowtruckle.m4a";
        if (waterTravel === "wing") return "/sounds/guide_merpeople_grindylow.m4a";
        if (skyTravel === "wing") return "/sounds/guide_hippogriff_thestral.m4a";
        if (dangerTravel === "wing") return "/sounds/guide_manticore.m4a";
        if (restrictedTravel === "wing" || restrictedTravel === "corridor") return "/sounds/guide_restricted_section.m4a";
        return "/sounds/guide_intro.m4a";
      };
      const guideTrack = getGuideTrack();
      return (
        <button 
          onClick={() => playGuideAudio(audioSettings.voices, guideTrack)} 
          style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, padding: '12px', background: '#d4af37', color: '#1a1a1a', border: '2px solid #fff', borderRadius: '50%', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.5)', width: '56px', height: '56px', fontSize: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title="Tour Guide / المرشد السياحي"
        >
          🎧
        </button>
      );
    })()}
  </main></div>;
}

function Overlay({ children, onClose }: { children: React.ReactNode; onClose: () => void }) { return <div className="museum-overlay-modern" onMouseDown={onClose}><div className="overlay-glass" onMouseDown={(event) => event.stopPropagation()}><button className="overlay-close" onClick={onClose} aria-label="Close">×</button>{children}</div></div>; }

/** Opening-screen design reminder: title is a quiet prelude, distinct from the hall; one physical-looking action carries the visitor into the museum. */
function MuseumIntroScreen({ language, leaving, onEnter, onLanguageChange }: { language: Language; leaving: boolean; onEnter: () => void; onLanguageChange: (language: Language) => void }) {
  const copy = language === "ar" ? { eyebrow: "سجلّ الدخول · عند منتصف الليل", title: "متحف المخلوقات السحرية", body: "مفتوح، لكن عليك المغادرة قبل منتصف الليل.", action: "ابدأ التجربة", note: "الدخول للزوار المصرّح لهم" } : { eyebrow: "ACCESSION RECORD · AT MIDNIGHT", title: "MAGICAL CREATURES MUSEUM", body: "OPEN, BUT YOU MUST LEAVE BEFORE MIDNIGHT.", action: "BEGIN THE EXPERIENCE", note: "ENTRY FOR AUTHORISED VISITORS" };
  const dir = language === "ar" ? "rtl" : "ltr";
  return <main className={`museum-intro-screen ${leaving ? "is-leaving" : ""}`} dir={dir}><div className="museum-intro-backdrop" /><div className="museum-intro-vignette" /><header className="museum-intro-header"><i aria-hidden="true" className="museum-intro-seal">◉</i><span>{copy.note}</span><div className="museum-intro-language" dir="ltr"><button className={language === "en" ? "active" : ""} onClick={() => onLanguageChange("en")}>EN</button><button className={language === "ar" ? "active" : ""} onClick={() => onLanguageChange("ar")}>ع</button></div></header><section className="museum-intro-copy"><p>{copy.eyebrow}</p><h1>{copy.title}</h1><i aria-hidden="true" /><h2>{copy.body}</h2><button onClick={onEnter}><span aria-hidden="true">↓</span>{copy.action}</button></section><footer>{language === "ar" ? "قاعة التراث السحري · ١٢:٠٠" : "MAGICAL HERITAGE HALL · 12:00"}</footer>


  </main>;
}

/** Midnight Gate design reminder: the sealed central door stays architectural; the riddle is a restrained keeper's brass record, not an app dialog. */
function MidnightGate({ language, stage, step, answer, onClose, onAnswer, onContinue, onEnter }: { language: Language; stage: "midnight" | "riddle" | "open"; step: number; answer: number | null; onClose: () => void; onAnswer: (index: number) => void; onContinue: () => void; onEnter: () => void }) {
  const copy = language === "ar" ? {
    midnight: "الختم ينتظر منتصف الليل", midnightCopy: "العقارب لم تبلغ موضعها بعد. لامسي الساعة الكبرى أولًا؛ عند الثانية عشرة يبدأ سجل الحارس بالاستماع.", riddle: "سجل حارس منتصف الليل", riddleCopy: "استنتجي هوية السجين من الأدلة الثلاثة. لا تُفتح العتبة إلا لمن يعرف ما يحرسه الختم.", open: "تعرف الختم إلى الحقيقة", openCopy: "استجاب الحجر لاسم السجين. يمكنك الآن عبور الرواق بهدوء.", close: "العودة إلى البهو", next: "ثبّتي الإجابة", retry: "راجعي الدليل", enter: "اعبري الرواق المختوم", correct: "الرمز يستجيب.", wrong: "لا يتحرك الختم.", seal: "ختم الحارس",
  } : {
    midnight: "THE SEAL AWAITS MIDNIGHT", midnightCopy: "The hands have not reached their mark. Touch the Grand Clock first; at twelve, the Keeper's record begins to listen.", riddle: "THE MIDNIGHT KEEPER'S RECORD", riddleCopy: "Infer the prisoner's identity from three clues. The threshold responds only to a visitor who knows what the seal protects.", open: "THE SEAL RECOGNISES THE TRUTH", openCopy: "The stone has answered the prisoner's name. You may now cross the corridor quietly.", close: "RETURN TO THE HALL", next: "CONFIRM ANSWER", retry: "REVIEW THE CLUE", enter: "CROSS THE SEALED CORRIDOR", correct: "The mark responds.", wrong: "The seal does not move.", seal: "KEEPER'S SEAL",
  };
  const complete = step >= basiliskMystery.questions.length;
  const question = basiliskMystery.questions[Math.min(step, basiliskMystery.questions.length - 1)];
  const localized = { q: question[language], options: question.options.map((option: { ar: string; en: string }) => option[language]), correct: question.correct };
  return <div className="midnight-gate-screen" role="dialog" aria-modal="true" aria-label={copy.riddle}><aside className="midnight-gate-plaque"><button className="midnight-gate-close" onClick={onClose} aria-label={copy.close}>×</button><i className="midnight-gate-mark" aria-hidden="true">◉</i><span>{copy.seal}</span>{stage === "midnight" && <><h2>{copy.midnight}</h2><p>{copy.midnightCopy}</p></>}{stage === "riddle" && <><h2>{copy.riddle}</h2><p>{copy.riddleCopy}</p>{!complete && <><div className="midnight-gate-seals" aria-hidden="true">{basiliskMystery.questions.map((_: unknown, index: number) => <i key={index} className={index < step ? "solved" : ""}>{index + 1}</i>)}</div><h3>{localized.q}</h3><div className="midnight-gate-options">{localized.options.map((option: string, index: number) => <button disabled={answer !== null} className={answer !== null && index === localized.correct ? "correct" : answer === index ? "wrong" : ""} onClick={() => onAnswer(index)} key={option}>{option}</button>)}</div>{answer !== null && <div className="midnight-gate-footer"><p>{answer === localized.correct ? copy.correct : copy.wrong}</p><button onClick={onContinue}>{answer === localized.correct ? copy.next : copy.retry}</button></div>}</>}</>}{stage === "open" && <><h2>{copy.open}</h2><p>{copy.openCopy}</p><button className="midnight-gate-enter" onClick={onEnter}>{copy.enter}</button></>}</aside></div>;
}

/** Mystery-resolution design reminder: the conclusion form is an engraved keeper's record; it reveals the prisoner's name only after a correct visitor deduction. */
function RestrictedConclusionGate({ language, stage, evidenceReady, clues, conclusion, conclusionState, cluesOpen, onClose, onConclusionChange, onToggleClues, onSubmit, onEnter }: { language: Language; stage: "midnight" | "riddle" | "open"; evidenceReady: boolean; clues: string[]; conclusion: string; conclusionState: "idle" | "insufficient" | "wrong"; cluesOpen: boolean; onClose: () => void; onConclusionChange: (value: string) => void; onToggleClues: () => void; onSubmit: () => void; onEnter: () => void }) {
  const copy = language === "ar" ? {
    seal: "ختم الحارس", close: "العودة إلى البهو", midnight: "الختم ينتظر منتصف الليل", midnightCopy: "الباب لا يستجيب بعد. لامسي الساعة الكبرى أولًا؛ عند الثانية عشرة يستيقظ سجل الحارس.", wing: "RESTRICTED WING", title: "THE SEALED CREATURE", question: "What sleeps beyond the door?", review: "REVIEW YOUR CLUES", present: "🔮 قدّمي استنتاجك", prompt: "Name the creature hidden within the Restricted Wing.", placeholder: "اكتبي استنتاجك هنا…", submit: "SUBMIT CONCLUSION", insufficient: "ما زال السجل صامتًا. استكشفي الأجنحة واجمعي ثلاث دلائل محفوظة قبل تقديم الاستنتاج.", wrongTitle: "THE SEAL REMAINS INTACT.", wrongBody: "Something still sleeps beyond the door. استنتاجك غير صحيح.", openTitle: "THE SEAL HAS BEEN BROKEN.", openBody: "ارتجف الحجر ثم اتسع الختم. البازيليسك يستيقظ خلف الحاجز المظلم؛ اعبرِي بهدوء.", enter: "اعبري الرواق المختوم", empty: "لم تحفظ ذاكرتك أي دلائل بعد.", more: "دلائل محفوظة في سجل الزائر", clueFallback: "ملاحظة محفوظة من أحد أجنحة المتحف.",
  } : {
    seal: "KEEPER'S SEAL", close: "RETURN TO THE HALL", midnight: "THE SEAL AWAITS MIDNIGHT", midnightCopy: "The door does not answer yet. Touch the Grand Clock first; at twelve, the Keeper's record awakens.", wing: "RESTRICTED WING", title: "THE SEALED CREATURE", question: "What sleeps beyond the door?", review: "REVIEW YOUR CLUES", present: "🔮 PRESENT YOUR CONCLUSION", prompt: "Name the creature hidden within the Restricted Wing.", placeholder: "Enter your conclusion…", submit: "SUBMIT CONCLUSION", insufficient: "The record remains silent. Explore the wings and collect three saved clues before presenting a conclusion.", wrongTitle: "THE SEAL REMAINS INTACT.", wrongBody: "Something still sleeps beyond the door. Your conclusion was incorrect.", openTitle: "THE SEAL HAS BEEN BROKEN.", openBody: "The stone trembles and the seal gives way. The Basilisk awakens behind the dark ward; cross the corridor quietly.", enter: "CROSS THE SEALED CORRIDOR", empty: "No clues have been held in your journal yet.", more: "clues held in the visitor record", clueFallback: "A preserved note from one of the museum wings.",
  };
  const clueLabels: Record<string, string> = language === "ar" ? { "basilisk-reflection": "دليل الانعكاس: سطح يعكس الحقيقة.", "basilisk-gaze": "دليل النظرة: الخطر يسبق اللمس.", "parseltongue-seal": "دليل اللسان القديم: أمر لا يسمعه الجميع." } : { "basilisk-reflection": "Reflection clue: a surface reflects the truth.", "basilisk-gaze": "Gaze clue: the danger comes before touch.", "parseltongue-seal": "Old-language seal: a command not everyone can hear." };
  return <div className={`midnight-gate-screen restricted-conclusion-screen stage-${stage}`} role="dialog" aria-modal="true" aria-label={copy.title}><aside className="midnight-gate-plaque restricted-conclusion-plaque"><button className="midnight-gate-close" onClick={onClose} aria-label={copy.close}>×</button><i className="midnight-gate-mark" aria-hidden="true">◉</i><span>{copy.seal}</span>{stage === "midnight" && <><h2>{copy.midnight}</h2><p>{copy.midnightCopy}</p></>}{stage === "riddle" && <><p className="restricted-conclusion-wing">{copy.wing}</p><h2>{copy.title}</h2><p className="restricted-conclusion-question">{copy.question}</p><button className="review-clues-button" onClick={onToggleClues}>{copy.review}<i aria-hidden="true">{cluesOpen ? "−" : "+"}</i></button>{cluesOpen && <div className="restricted-clue-ledger" aria-live="polite">{clues.length ? <>{clues.slice(0, 5).map((clue, index) => <p key={`${clue}-${index}`}><i>✦</i>{clueLabels[clue] ?? copy.clueFallback}</p>)}{clues.length > 5 && <small>+ {clues.length - 5} {copy.more}</small>}</> : <p>{copy.empty}</p>}</div>}<div className="restricted-conclusion-form"><label><span>{copy.present}</span><b>{copy.prompt}</b><input disabled={!evidenceReady} value={conclusion} onChange={(event) => onConclusionChange(event.target.value.slice(0, 60))} onKeyDown={(event) => { if (event.key === "Enter") onSubmit(); }} placeholder={copy.placeholder} aria-label={copy.prompt} autoComplete="off" /></label><button disabled={!evidenceReady} onClick={onSubmit}>{copy.submit}<i aria-hidden="true">↗</i></button></div>{!evidenceReady && <p className="restricted-conclusion-status is-muted">{copy.insufficient}</p>}{conclusionState === "wrong" && <div className="restricted-conclusion-status is-wrong"><strong>{copy.wrongTitle}</strong><p>{copy.wrongBody}</p></div>}</>}{stage === "open" && <><h2>{copy.openTitle}</h2><p>{copy.openBody}</p><button className="midnight-gate-enter" onClick={onEnter}>{copy.enter}</button></>}</aside></div>;
}

function MuseumMap({ language, ui, progress, onGallery, onRestricted }: { language: Language; ui: (typeof museumText)[Language]; progress: MuseumProgress; onGallery: (gallery: GalleryId) => void; onRestricted: () => void }) {
  return <section className="museum-map-panel"><header className="museum-panel-heading"><span>{ui.map}</span><h2>{ui.mapTitle}</h2><p>{ui.mapCopy}</p></header><div className="museum-map-grid">
    {galleryRecords.map((gallery) => <button className={`map-gallery-card gallery-${gallery.id} ${progress.exploredGalleries.includes(gallery.id) ? "explored" : ""}`} key={gallery.id} onClick={() => onGallery(gallery.id)}><b>{gallery.number}</b><i style={{ backgroundImage: `url(${gallery.backdrop})` }} /><span>{gallery.name[language]}</span><small>{gallery.creatureIds.length} {language === "ar" ? "مخلوقات" : "CREATURES"}</small></button>)}
    <button className={`map-gallery-card restricted-card ${progress.restrictedMidnightUnlocked ? "unlocked" : ""}`} onClick={onRestricted}><b>✦</b><i /><span>{ui.restricted}</span><small>{progress.restrictedMidnightUnlocked ? ui.unlocked : ui.locked}</small></button>
  </div></section>;
}

function MuseumJournal({ language, ui, progress, onOpenAtelier }: { language: Language; ui: (typeof museumText)[Language]; progress: MuseumProgress; onOpenAtelier?: () => void }) {
  const creatureNames = progress.discoveredCreatures.map((id) => creatureRecords[id].name[language]);
  const clueMap: Record<string, string> = {
    "basilisk-reflection": language === "ar" ? "دليل الانعكاس" : "REFLECTION CLUE",
    "basilisk-gaze": language === "ar" ? "دليل النظرة" : "GAZE CLUE",
    "parseltongue-seal": language === "ar" ? "ختم البارسلتونغ" : "PARSELTONGUE SEAL",
    "forest-branch-watch": language === "ar" ? "أثر بين الأغصان" : "BRANCH TRACE",
    "forest-burrow-glint": language === "ar" ? "بريق في الجحر" : "BURROW GLINT",
    "forest-clearing-watch": language === "ar" ? "مراقبة في الساحة" : "CLEARING WATCH",
    "forest-flower-light": language === "ar" ? "ضوء وسط الأزهار" : "FLOWER LIGHT",
  };
  const clueNames = progress.discoveredClues.map((clue) => clueMap[clue] || clue);
  const galleryNames = progress.exploredGalleries.map((id) => galleryRecords.find((gallery) => gallery.id === id)?.name[language] ?? id);
  const badgeNames = progress.badges.map((badge) => badge === "honor" ? ui.honorBadge : badge);
  return <section className="journal-panel"><header className="museum-panel-heading"><span>{ui.journal}</span><h2>{ui.journalTitle}</h2><p>{ui.journalCopy}</p></header><div className="journal-ledger">
    <JournalSection label={ui.galleries} count={galleryNames.length} entries={galleryNames} empty={ui.noDiscoveries} />
    <JournalSection label={ui.creatures} count={creatureNames.length} entries={creatureNames} empty={ui.noDiscoveries} />
    <JournalSection label={ui.clues} count={clueNames.length} entries={clueNames} empty={ui.noDiscoveries} />
    <JournalSection label={ui.badges} count={badgeNames.length} entries={badgeNames} empty={ui.noDiscoveries} emphasis />
    <div className="journal-atelier-banner">
      <div className="journal-atelier-info">
        <span>🎨 {language === "ar" ? "مقتنيات الأيدي المبدعة" : "GALLERY OF HANDCRAFTS"}</span>
        <h3>{language === "ar" ? "كراسة الرسام السحري (6 لوحات)" : "The Magizoologist's Sketchbook (6 Artworks)"}</h3>
        <p>{language === "ar" ? "اسكتشات ميدانية يدوية بالرصاص والزجاج المعشق توثق الكائنات السحرية." : "Handcrafted field studies and luminous stained glass documenting magical beasts."}</p>
      </div>
      {onOpenAtelier && (
        <button onClick={onOpenAtelier} className="journal-atelier-btn">
          <span>{language === "ar" ? "دخول المرسم وفحص اللوحات" : "Explore Atelier"}</span>
          <span> ↗</span>
        </button>
      )}
    </div>
  </div></section>;
}

function JournalSection({ label, count, entries, empty, emphasis = false }: { label: string; count: number; entries: string[]; empty: string; emphasis?: boolean }) {
  return <section className={`journal-section ${emphasis ? "emphasis" : ""}`}><header><span>{label}</span><b>{String(count).padStart(2, "0")}</b></header>{entries.length ? <ul>{entries.map((entry) => <li key={entry}>✦ {entry}</li>)}</ul> : <p>{empty}</p>}</section>;
}

function AudioSettingsPanel({ ui, settings, onChange, onMusicVolumeChange }: { ui: (typeof museumText)[Language]; settings: AudioSettings; onChange: (key: AudioToggleKey, value: boolean) => void; onMusicVolumeChange: (value: number) => void }) {
  const controls: { key: AudioToggleKey; label: string; detail: string }[] = [
    { key: "music", label: ui.backgroundMusic, detail: "LOCATION TRACKS" },
    { key: "effects", label: ui.effects, detail: "MUSEUM CHIMES" },
    { key: "voices", label: ui.voices, detail: "ARCHIVAL NARRATION" },
  ];
  return <section className="audio-panel"><header className="museum-panel-heading"><span>{ui.sound}</span><h2>{ui.settings}</h2></header><div className="sound-controls">{controls.map((control) => <label className="sound-row" key={control.key}><span><b>{control.label}</b><small>{control.detail}</small></span><input type="checkbox" checked={settings[control.key]} onChange={(event) => onChange(control.key, event.target.checked)} /><i /></label>)}<label className="music-volume-row"><span><b>{ui.musicLevel}</b><small>{Math.round(settings.musicVolume * 100)}%</small></span><input type="range" min="0.08" max="0.55" step="0.01" value={settings.musicVolume} onChange={(event) => onMusicVolumeChange(Number(event.target.value))} aria-label={ui.musicLevel} /></label></div></section>;
}

/** Wing tab design reminder: title and sound controls read as one slim brass museum label, leaving the environment unobstructed. */
function WingTopStrip({ eyebrow, title, musicEnabled, musicVolume, onToggleMusic, onMusicVolumeChange, musicLabel, muteMusicLabel }: { eyebrow: string; title: string } & WingMusicControls) {
  const controlLabel = musicEnabled ? muteMusicLabel : musicLabel;
  return <header className="wing-top-strip"><div className="wing-top-title"><span>{eyebrow}</span><h2>{title}</h2></div><div className="wing-top-audio"><button type="button" className={musicEnabled ? "is-playing" : "is-muted"} onClick={onToggleMusic} aria-label={controlLabel} aria-pressed={musicEnabled}><i aria-hidden="true">{musicEnabled ? "♫" : "×"}</i><b>{musicEnabled ? musicLabel : muteMusicLabel}</b></button><input type="range" min="0.08" max="0.55" step="0.01" value={musicVolume} onChange={(event) => onMusicVolumeChange(Number(event.target.value))} aria-label={musicLabel} /></div></header>;
}

function ForestJourney({ language, phase, progress, onProgress, onReturn, onInspectCreature, ...musicControls }: { language: Language; phase: ForestTravel; progress: MuseumProgress; onProgress: React.Dispatch<React.SetStateAction<MuseumProgress>>; onReturn: () => void; onInspectCreature: (creatureId: CreatureId) => void } & WingMusicControls) {
  const copy = language === "ar" ? {
    eyebrow: "01 · جناح الغابة المسحورة", title: "ملاذ الكائنات الخفيّة", subtitle: "حيث تعيش وتتوارى المخلوقات في أحضان الطبيعة القديمة.",
    back: "العودة إلى بهو الدخول", corridor: "ممر الغابة المسحورة", inspect: "فحص المجسم ثلاثي الأبعاد ✦",
    discovered: "تم الاستكشاف", clueUnlocked: "✦ تم كشف أثر سحري: دليل الانعكاس أُضيف لسجل الذكريات!",
  } : {
    eyebrow: "01 · THE ENCHANTED FOREST WING", title: "SANCTUARY OF HIDDEN CREATURES", subtitle: "Where ancient creatures dwell and hide within the wild magic.",
    back: "RETURN TO ENTRANCE HALL", corridor: "THRESHOLD OF THE ENCHANTED FOREST", inspect: "INSPECT 3D MODEL ✦",
    discovered: "EXPLORED", clueUnlocked: "✦ Magical clue discovered: Reflection Clue added to Journal!",
  };
  const places = language === "ar" ? [
    { id: "bowtruckle", title: "حارس الشجرة (البوتراكل)", detail: "حارس الأغصان والأشجار القديمة", glyph: "🌿" },
    { id: "niffler", title: "جحر النيفلر (النفّلر)", detail: "عاشق البريق والكنوز الدفينة", glyph: "✨" },
    { id: "centaur", title: "ساحة القنطور (الحكيم)", detail: "حكيم الغابة ومراقب فلك النجوم", glyph: "🏹" },
    { id: "pixie", title: "حديقة البيكسي (المشاغب)", detail: "جنيات زرقاء ترفرف بخفة بين الأوراق", glyph: "🧚" },
  ] as const : [
    { id: "bowtruckle", title: "BOWTRUCKLE HABITAT", detail: "Warden of the ancient trees", glyph: "🌿" },
    { id: "niffler", title: "NIFFLER BURROW", detail: "Seeker of glints and hidden treasures", glyph: "✨" },
    { id: "centaur", title: "CENTAUR COURT", detail: "Wise watchers of celestial stars", glyph: "🏹" },
    { id: "pixie", title: "PIXIE GARDEN", detail: "Mischievous blue spirits of the leaves", glyph: "🧚" },
  ] as const;

  const [discoveredClueNotice, setDiscoveredClueNotice] = useState(false);
  const [hovered, setHovered] = useState<CreatureId | null>(null);

  const interactResident = (id: CreatureId) => {
    const resident = forestResidents.find((item) => item.id === id);
    onProgress((current) => updateForestCreatureState(current, id, "interacted", resident?.clue));
    if (resident?.clue) {
      setDiscoveredClueNotice(true);
      window.setTimeout(() => setDiscoveredClueNotice(false), 3800);
    }
    onInspectCreature(id);
  };

  if (phase !== "wing") return <section className={`forest-transition-scene phase-${phase}`}><div className="forest-transition-image" /><div className="forest-transition-vignette" /><p>{copy.corridor}</p></section>;

  return <section className="forest-wing-connected">
    <div className="forest-wing-scene" aria-hidden="true" />
    <div className="forest-wing-mist" aria-hidden="true" />
    <div className="forest-museum-architecture" aria-hidden="true"><i /><i /><i /></div>
    <ForestLivingAtmosphere />
    <WingTopStrip eyebrow={copy.eyebrow} title={copy.title} {...musicControls} />
    <div className="forest-environmental-reactions" aria-hidden="true"><i className="forest-lantern-warmth" /><i className="forest-branch-sway" /><i className="forest-branch-sway branch-two" /><i className="forest-ground-fog" /></div>
    <div className="forest-particle-field" aria-hidden="true">{Array.from({ length: 14 }, (_, index) => <i key={index} />)}</div>

    {discoveredClueNotice && (
      <div className="forest-clue-alert" role="alert">
        <span>{copy.clueUnlocked}</span>
      </div>
    )}

    <div className="forest-spatial-landscape">
      {places.map((place) => {
        const state = getForestCreatureState(progress, place.id);
        const isExplored = state === "interacted" || state === "discovered";
        const isHovered = hovered === place.id;
        return (
          <div
            key={place.id}
            className={`forest-spatial-waypoint waypoint-${place.id} ${isExplored ? "is-explored" : ""} ${isHovered ? "is-hovered" : ""}`}
            onMouseEnter={() => setHovered(place.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => interactResident(place.id)}
            role="button"
            tabIndex={0}
            aria-label={`${place.title}: ${place.detail}`}
          >
            <div className="spatial-beacon" aria-hidden="true">
              <span className="beacon-ring" />
              <span className="beacon-core">{place.glyph}</span>
            </div>
            <div className="spatial-plaque">
              <span className="spatial-tag">{isExplored ? "✦ أثر مستكشف" : "✦ استكشف الأثر"}</span>
              <h4>{place.title}</h4>
              <p>{place.detail}</p>
              <span className="spatial-inspect-prompt">{copy.inspect}</span>
            </div>
          </div>
        );
      })}
    </div>

    <button className="forest-return" onClick={onReturn}>← {copy.back}</button>
  </section>;
}

/** Sky Wing design reminder: preserve a quiet museum institution around an open sky—brass, stone and glass remain legible while clouds and light provide the magic. */
function SkyHall({ language, phase, onReturn, onInspectCreature, ...musicControls }: { language: Language; phase: SkyTravel; onReturn: () => void; onInspectCreature: (creatureId: CreatureId) => void } & WingMusicControls) {
  const copy = language === "ar" ? {
    eyebrow: "02 · مرصد الأجنحة السحابية", title: "جناح السماء", subtitle: "مرصد الكائنات المجنحة؛ حيث تلتقي الرياح بالنيران والأطياف.", interact: "فحص المجسم ثلاثي الأبعاد ✦", return: "العودة إلى بهو الدخول", corridor: "ممر فوق السحاب",
    zones: [
      { id: "phoenix", title: "طائر الفينيق الأسطوري", detail: "طائر النار والرماد والخلود المتجدد", glyph: "🔥", tag: "شرفة الفينيق" },
      { id: "hippogriff", title: "الهيبوغريف النبيل", detail: "نصفه نسر فخور ونصفه حصان مهيب", glyph: "🦅", tag: "جسر الهيبوغريف" },
      { id: "thestral", title: "الثيسترال المجنح", detail: "حصان طيفي ذو أجنحة خفاشية غامضة", glyph: "🌑", tag: "مرسى الثيسترال" },
      { id: "occamy", title: "الأفعى المجنحة (الأوكامي)", detail: "أفعى ريشية ساحرة تملأ المساحات", glyph: "🪶", tag: "رواق الأوكامي" },
    ],
  } : {
    eyebrow: "02 · OBSERVATORY OF WINGS", title: "SKY WING", subtitle: "An observatory for winged beings across celestial heights.", interact: "INSPECT 3D MODEL ✦", return: "RETURN TO ENTRANCE HALL", corridor: "PATH ABOVE THE CLOUDS",
    zones: [
      { id: "phoenix", title: "LEGENDARY PHOENIX", detail: "Bird of flame, ash and eternal renewal", glyph: "🔥", tag: "Phoenix Terrace" },
      { id: "hippogriff", title: "NOBLE HIPPOGRIFF", detail: "Proud half-eagle and half-horse", glyph: "🦅", tag: "Hippogriff Bridge" },
      { id: "thestral", title: "SKELETAL THESTRAL", detail: "Mystic winged horse of the unseen", glyph: "🌑", tag: "Thestral Berth" },
      { id: "occamy", title: "FEATHERED OCCAMY", detail: "Serpentine winged creature of pure silver", glyph: "🪶", tag: "Occamy Walkway" },
    ],
  };

  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  if (phase !== "wing") return <section className={`sky-transition-scene phase-${phase}`}><div className="sky-transition-image" /><div className="sky-transition-vignette" /><p>{copy.corridor}</p></section>;

  return (
    <section className="sky-hall-location" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="sky-hall-scene" aria-hidden="true" />
      <div className="sky-hall-atmosphere" aria-hidden="true" />
      <div className="sky-hall-clouds sky-clouds-one" aria-hidden="true"><i /><i /><i /></div>
      <div className="sky-hall-clouds sky-clouds-two" aria-hidden="true"><i /><i /></div>
      <div className="sky-celestial-rings" aria-hidden="true"><i /><i /><i /></div>
      <div className="sky-gold-dust" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} />)}</div>
      <SkyLivingAtmosphere />

      <WingTopStrip eyebrow={copy.eyebrow} title={copy.title} {...musicControls} />

      <div className="sky-waypoints-container">
        {copy.zones.map((zone) => {
          const isHovered = hoveredZone === zone.id;
          return (
            <div
              key={zone.id}
              className={`sky-spatial-waypoint sky-point-${zone.id} ${isHovered ? "is-hovered" : ""}`}
              onMouseEnter={() => setHoveredZone(zone.id)}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onInspectCreature(zone.id as CreatureId)}
              role="button"
              tabIndex={0}
              aria-label={`${zone.title}: ${zone.detail}`}
            >
              <div className="sky-beacon-orb" aria-hidden="true">
                <span className="sky-beacon-glow" />
                <span className="sky-beacon-glyph">{zone.glyph}</span>
              </div>
              <div className="sky-plaque-card">
                <span className="sky-plaque-tag">✦ {zone.tag}</span>
                <h3 className="sky-plaque-title">{zone.title}</h3>
                <p className="sky-plaque-detail">{zone.detail}</p>
                <span className="sky-plaque-prompt">{copy.interact}</span>
              </div>
            </div>
          );
        })}
      </div>

      <button className="sky-return" onClick={onReturn}>← {copy.return}</button>
    </section>
  );
}

function WaterHall({ language, phase, onReturn, onInspectCreature, ...musicControls }: { language: Language; phase: WaterTravel; onReturn: () => void; onInspectCreature: (creatureId: CreatureId) => void } & WingMusicControls) {
  const copy = language === "ar" ? {
    eyebrow: "03 · المملكة الغارقة", title: "جناح الماء", subtitle: "ماءٌ حيّ، وصخرٌ يحفظ أسرار أعماق البحار.", interact: "فحص المجسم ثلاثي الأبعاد ✦", return: "العودة إلى بهو الدخول", corridor: "عتبة المملكة الغارقة",
    zones: [
      { id: "merperson", title: "ملاذ شعب الماء", detail: "عهدٌ محفوظ وموسيقى الأعماق الساحرة", glyph: "🧜", tag: "مستعمرة الأعماق" },
      { id: "grindylow", title: "كهف الغرينديلو", detail: "شيطان مائي متربص بين حشائش البحر", glyph: "🦑", tag: "كهف الطحالب" },
      { id: "selkie", title: "شاطئ السيلكي الاسكتلندي", detail: "حورية البحر وحارسة ألحان البحيرات", glyph: "🌊", tag: "شاطئ السيلكي" },
      { id: "kelpie", title: "مياه الكيلبي الأسطوري", detail: "حصان الماء المتبدل المتربص بالبحيرة", glyph: "🐎", tag: "بحيرة الكيلبي" },
    ],
  } : {
    eyebrow: "03 · THE SUNKEN REALM", title: "WATER WING", subtitle: "Living ocean and broken stone holding ancient submerged secrets.", interact: "INSPECT 3D MODEL ✦", return: "RETURN TO ENTRANCE HALL", corridor: "THRESHOLD OF THE SUNKEN REALM",
    zones: [
      { id: "merperson", title: "MERPEOPLE SANCTUARY", detail: "Ancient deep covenant and haunting songs", glyph: "🧜", tag: "Sunken Colony" },
      { id: "grindylow", title: "GRINDYLOW CAVE", detail: "Horned dark-water demon of weed beds", glyph: "🦑", tag: "Weed Cavern" },
      { id: "selkie", title: "SELKIE SHORE", detail: "Guardian voice of deep lake melodies", glyph: "🌊", tag: "Selkie Cove" },
      { id: "kelpie", title: "LEGENDARY KELPIE", detail: "Shape-shifting water steed of the deep lochs", glyph: "🐎", tag: "Kelpie Waters" },
    ],
  };

  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  if (phase !== "wing") return <section className={`water-transition-scene phase-${phase}`}><div className="water-transition-image" /><div className="water-transition-vignette" /><p>{copy.corridor}</p></section>;

  return (
    <section className="water-hall-location" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="water-hall-scene" aria-hidden="true" />
      <div className="water-hall-depth" aria-hidden="true" />
      <div className="water-light-rays" aria-hidden="true"><i /><i /><i /></div>
      <div className="water-bubbles" aria-hidden="true">{Array.from({ length: 16 }, (_, index) => <i key={index} />)}</div>
      <WaterLivingAtmosphere />

      <WingTopStrip eyebrow={copy.eyebrow} title={copy.title} {...musicControls} />

      <div className="water-waypoints-container">
        {copy.zones.map((zone) => {
          const isHovered = hoveredZone === zone.id;
          return (
            <div
              key={zone.id}
              className={`water-spatial-waypoint water-zone water-point-${zone.id} water-zone-${zone.id} ${isHovered ? "is-hovered" : ""}`}
              onMouseEnter={() => setHoveredZone(zone.id)}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onInspectCreature(zone.id as CreatureId)}
              role="button"
              tabIndex={0}
              aria-label={`${zone.title}: ${zone.detail}`}
            >
              <div className="water-beacon-orb" aria-hidden="true">
                <span className="water-beacon-glow" />
                <span className="water-beacon-glyph">{zone.glyph}</span>
              </div>
              <div className="water-plaque-card">
                <span className="water-plaque-tag">✦ {zone.tag}</span>
                <h3 className="water-plaque-title">{zone.title}</h3>
                <p className="water-plaque-detail">{zone.detail}</p>
                <span className="water-plaque-prompt">{copy.interact}</span>
              </div>
            </div>
          );
        })}
      </div>

      <button className="water-return" onClick={onReturn}>← {copy.return}</button>
    </section>
  );
}

function DangerHall({ language, phase, onReturn, onInspectCreature, ...musicControls }: { language: Language; phase: DangerTravel; onReturn: () => void; onInspectCreature: (creatureId: CreatureId) => void } & WingMusicControls) {
  const copy = language === "ar" ? {
    eyebrow: "04 · سجل الاحتواء والتحصين", title: "جناح المخلوقات الخطيرة", subtitle: "حيث تُحفظ الكائنات عالية الخطورة خلف تعويذات الزجاج والصخر.", interact: "فحص المجسم ثلاثي الأبعاد ✦", return: "العودة إلى بهو الدخول", corridor: "ممر الاحتواء والتحصين",
    zones: [
      { id: "dragon", title: "خزنة التنين الناري", detail: "تنين ضخم محمي بدوائر تعويذية وقوة نارية", glyph: "🐉", tag: "خزنة التنين" },
      { id: "chimaera", title: "حجرة الكيميرا الهجينة", detail: "وحش أسطوري بثلاثة ظلال وطبيعة متقلبة", glyph: "🦁", tag: "حجرة الكيميرا" },
      { id: "manticore", title: "حصن المانتيكور الفتاك", detail: "جسد أسد ورأس بشري وذيل عقرب سام", glyph: "🦂", tag: "حصن المانتيكور" },
      { id: "dementor", title: "ممر الديمينتور المظلم", detail: "طيف جليدي يمتص الضوء والمشاعر الإيجابية", glyph: "👻", tag: "ممر الديمينتور" },
    ],
  } : {
    eyebrow: "04 · CONTAINMENT RECORD", title: "DANGEROUS CREATURES WING", subtitle: "High-risk powers kept behind warded glass and containment stone.", interact: "INSPECT 3D MODEL ✦", return: "RETURN TO ENTRANCE HALL", corridor: "CONTAINMENT CORRIDOR",
    zones: [
      { id: "dragon", title: "FIREBREATHING DRAGON", detail: "Towering firebreather behind reinforced ward glass", glyph: "🐉", tag: "Dragon Vault" },
      { id: "chimaera", title: "THREEFOLD CHIMAERA", detail: "Volatile hybrid beast held in shifting smoke", glyph: "🦁", tag: "Chimaera Chamber" },
      { id: "manticore", title: "MANTICORE BASTION", detail: "Lion body, human face, and venomous stinger", glyph: "🦂", tag: "Manticore Bastion" },
      { id: "dementor", title: "SPECTRAL DEMENTOR", detail: "Freezing darkness draining surrounding joy", glyph: "👻", tag: "Dementor Passage" },
    ],
  };

  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  if (phase !== "wing") return <section className={`danger-transition-scene phase-${phase}`}><div className="danger-transition-image" /><div className="danger-transition-vignette" /><p>{copy.corridor}</p></section>;

  return (
    <section className="danger-wing-location" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="danger-hall-scene" aria-hidden="true" />
      <div className="danger-hall-vignette" aria-hidden="true" />
      <div className="danger-containment-machine" aria-hidden="true"><i /><i /><i /><b /></div>
      <div className="danger-protection-platform" aria-hidden="true"><i /><i /><i /></div>
      <div className="danger-fog" aria-hidden="true"><i /><i /><i /></div>
      <DangerLivingAtmosphere />

      <WingTopStrip eyebrow={copy.eyebrow} title={copy.title} {...musicControls} />

      <div className="danger-waypoints-container">
        {copy.zones.map((zone) => {
          const isHovered = hoveredZone === zone.id;
          return (
            <div
              key={zone.id}
              className={`danger-spatial-waypoint danger-point-${zone.id} ${isHovered ? "is-hovered" : ""}`}
              onMouseEnter={() => setHoveredZone(zone.id)}
              onMouseLeave={() => setHoveredZone(null)}
              onClick={() => onInspectCreature(zone.id as CreatureId)}
              role="button"
              tabIndex={0}
              aria-label={`${zone.title}: ${zone.detail}`}
            >
              <div className="danger-beacon-orb" aria-hidden="true">
                <span className="danger-beacon-glow" />
                <span className="danger-beacon-glyph">{zone.glyph}</span>
              </div>
              <div className="danger-plaque-card">
                <span className="danger-plaque-tag">✦ {zone.tag}</span>
                <h3 className="danger-plaque-title">{zone.title}</h3>
                <p className="danger-plaque-detail">{zone.detail}</p>
                <span className="danger-plaque-prompt">{copy.interact}</span>
              </div>
            </div>
          );
        })}
      </div>

      <button className="danger-return" onClick={onReturn}>← {copy.return}</button>
    </section>
  );
}

function GalleryView({ language, ui, galleryId, onBack, onCreature }: { language: Language; ui: (typeof museumText)[Language]; galleryId: GalleryId; onBack: () => void; onCreature: (creature: CreatureId) => void }) {
  const gallery = galleryRecords.find((record) => record.id === galleryId)!;
  return <section className="gallery-panel"><div className="gallery-backdrop" style={{ backgroundImage: `url(${gallery.backdrop})` }} /><div className="gallery-content"><header className="museum-panel-heading"><span>{gallery.number} · {ui.map}</span><h2>{gallery.name[language]}</h2><p>{gallery.summary[language]}</p></header><div className="creature-card-grid">{gallery.creatureIds.map((id, index) => { const creature = creatureRecords[id]; return <button className="creature-card" onClick={() => onCreature(id)} key={id}><b>{String(index + 1).padStart(2, "0")}</b><i className={`silhouette silhouette-${id}`} /><span>{creature.name[language]}</span><small>{creature.latinLabel}</small></button>; })}</div><button className="panel-back" onClick={onBack}>← {ui.returnMap}</button></div></section>;
}

function CreatureExhibit({ language, ui, creatureId, audioSettings, isMidnight, onBack }: { language: Language; ui: (typeof museumText)[Language]; creatureId: CreatureId; audioSettings: AudioSettings; isMidnight: boolean; onBack: () => void }) {
  const creature = creatureRecords[creatureId];
  const gallery = galleryRecords.find((record) => record.id === creature.gallery)!;
  
  const [isDialogueOpen, setIsDialogueOpen] = useState(false);
  const [activeTrackIndex, setActiveTrackIndex] = useState<number | null>(null);
  const [isAudioPaused, setIsAudioPaused] = useState(false);
  const audioInstanceRef = useRef<HTMLAudioElement | null>(null);

  const dialogueFiles = creatureAudioFiles[creatureId] || [];

  useEffect(() => {
    return () => {
      if (audioInstanceRef.current) {
        audioInstanceRef.current.pause();
        audioInstanceRef.current = null;
      }
      stopVoiceAudio();
    };
  }, [creatureId]);

  const handleToggleTrack = (index: number) => {
    if (!audioSettings.voices) return;
    const trackUrl = dialogueFiles[index];
    if (!trackUrl) return;

    if (activeTrackIndex === index) {
      if (audioInstanceRef.current) {
        if (audioInstanceRef.current.paused) {
          audioInstanceRef.current.play()
            .then(() => setIsAudioPaused(false))
            .catch(() => {});
        } else {
          audioInstanceRef.current.pause();
          setIsAudioPaused(true);
        }
      }
    } else {
      if (audioInstanceRef.current) {
        audioInstanceRef.current.pause();
      }
      stopVoiceAudio();
      const audio = new Audio(trackUrl);
      audio.loop = false;
      audioInstanceRef.current = audio;
      setActiveTrackIndex(index);
      setIsAudioPaused(false);
      audio.play().catch(() => {});
      audio.onended = () => {
        setActiveTrackIndex(null);
        setIsAudioPaused(false);
      };
    }
  };

  const handleMainVoiceClick = () => {
    if (dialogueFiles.length > 0) {
      setIsDialogueOpen((prev) => !prev);
      if (activeTrackIndex === null) {
        handleToggleTrack(0);
      }
    } else {
      speakMuseumLine(audioSettings.voices, creature.voiceLine[language], language, creatureId);
    }
  };

  const clueLabels: Record<string, string> = language === "ar" ? {
    "basilisk-reflection": "الدليل الثالث: ما يحميك من النظرة ليس سيفًا، بل سطحٌ يعكس الحقيقة.",
    "basilisk-gaze": "دليل النظرة: الخطر يسبق اللمس.",
    "parseltongue-seal": "دليل اللسان القديم: أمر لا يسمعه الجميع."
  } : {
    "basilisk-reflection": "Third clue: what protects from the gaze is no sword, but a surface that reflects truth.",
    "basilisk-gaze": "Gaze clue: the danger comes before touch.",
    "parseltongue-seal": "Old-language seal: a command not everyone can hear."
  };

  return (
    <div className="hogwarts-exhibit-overlay" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="hogwarts-exhibit-backdrop" style={{ backgroundImage: `url(${gallery.backdrop})` }} />
      <div className="hogwarts-exhibit-vignette" />

      {/* Floating Close Button */}
      <button className="hogwarts-close-btn" onClick={onBack} aria-label="Close">
        ✕
      </button>

      {/* Main Exhibition Shell */}
      <div className="hogwarts-exhibit-shell">
        {/* 3D Model Stage (Left/Center) */}
        <div className="hogwarts-stage-container">
          <div className="hogwarts-stage-header">
            <span className="hogwarts-wing-tag">✦ {gallery.name[language]}</span>
            <span className="hogwarts-specimen-no">NO. {gallery.number} · {creature.id.toUpperCase()}</span>
          </div>

          <div className="hogwarts-canvas-box">
            <CreatureModelCanvas creature={creature.model} accent={gallery.accent} />
          </div>

          <div className="hogwarts-plaque-footer">
            <span className="hogwarts-plaque-latin">{creature.latinLabel}</span>
            <h2 className="hogwarts-plaque-name">{creature.name[language]}</h2>
            <p className="hogwarts-plaque-motion">« {creature.motion[language]} »</p>
          </div>
        </div>

        {/* Magizoology Ledger Card (Right) */}
        <aside className="hogwarts-ledger-card">
          {/* Card Top Title Block */}
          <div className="ledger-header">
            <div className="ledger-title-line">
              <span className="ledger-seal-badge">{language === "ar" ? "سجل الكائنات السحرية" : "MAGIZOOLOGY ARCHIVE"}</span>
              <span className="ledger-danger-tag">{creature.dangerLevel[language]}</span>
            </div>
            <h1 className="ledger-creature-title">{creature.name[language]}</h1>
            <p className="ledger-lore-text">{creature.fact[language]}</p>
          </div>

          {/* Properties List (Refined, clean layout with icons) */}
          <div className="ledger-props-list">
            <div className="ledger-prop-item">
              <span className="prop-label">🏷️ {language === "ar" ? "التصنيف" : "CLASSIFICATION"}</span>
              <span className="prop-value">{creature.classification[language]}</span>
            </div>
            <div className="ledger-prop-item">
              <span className="prop-label">🌍 {language === "ar" ? "الموطن الطبيعي" : "HABITAT"}</span>
              <span className="prop-value">{creature.habitat[language]}</span>
            </div>
            <div className="ledger-prop-item">
              <span className="prop-label">⚡ {language === "ar" ? "القدرات السحرية" : "ABILITIES"}</span>
              <span className="prop-value">{creature.abilities[language]}</span>
            </div>
            <div className="ledger-prop-item">
              <span className="prop-label">🐾 {language === "ar" ? "السلوك والطباع" : "BEHAVIOR"}</span>
              <span className="prop-value">{creature.behavior[language]}</span>
            </div>
            <div className="ledger-prop-item">
              <span className="prop-label">🍖 {language === "ar" ? "الغذاء" : "DIET"}</span>
              <span className="prop-value">{creature.diet[language]}</span>
            </div>
            <div className="ledger-prop-item highlight">
              <span className="prop-label">✨ {language === "ar" ? "معلومة نادرة" : "SPECIAL NOTE"}</span>
              <span className="prop-value">{creature.distinctiveInfo[language]}</span>
            </div>
          </div>

          {/* Dialogue / Personality Quote */}
          {creature.dialogue[language] && (
            <div className="ledger-quote-box">
              <span className="quote-icon">“</span>
              <p>{creature.dialogue[language]}</p>
            </div>
          )}

          {/* Secret Clue Audio unlocks at midnight to help solve the restricted gate riddle */}
          {isMidnight && creatureClueFiles[creatureId] && (
            <div className="ledger-clue-box">
              <div className="clue-head">
                <span>🗝️ {language === "ar" ? "تلميح الحارس (تم كشفه عند منتصف الليل)" : "Keeper's Clue (Revealed at Midnight)"}</span>
                <button onClick={() => playClueAudio(audioSettings.voices, creatureId)} className="clue-audio-btn">
                  🔊 {language === "ar" ? "استمع للتلميح الصوتي" : "Listen to Audio Clue"}
                </button>
              </div>
              {creature.clue && clueLabels[creature.clue] ? (
                <p>{clueLabels[creature.clue]}</p>
              ) : (
                <p className="clue-hint-text" style={{ fontSize: '0.85em', opacity: 0.8, fontStyle: 'italic', marginTop: '8px' }}>
                  {language === "ar" 
                    ? "استمع جيداً! قد يحمل هذا التلميح مفتاحاً لمعرفة المخلوق السري المختبئ في الجناح المحظور." 
                    : "Listen closely! This clue might hold the key to uncovering the secret creature in the Restricted Wing."}
                </p>
              )}
            </div>
          )}

          {/* Action Footer & Dialogue Player */}
          <div className="ledger-action-bar">
            <div className="dialogue-player-section">
              <button 
                className={`dialogue-toggle-btn ${activeTrackIndex !== null ? "is-active" : ""}`}
                onClick={handleMainVoiceClick}
                aria-expanded={isDialogueOpen}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>🔊</span>
                  <span>
                    {dialogueFiles.length > 1
                      ? (language === "ar" ? `حوارات المخلوق (${dialogueFiles.length} مقاطع)` : `Dialogue Tracks (${dialogueFiles.length} Clips)`)
                      : (language === "ar" ? "استمع لصوت المخلوق" : "Listen Voice")}
                  </span>
                </div>
                {dialogueFiles.length > 1 && (
                  <span style={{ fontSize: '0.85rem' }}>{isDialogueOpen ? "▴" : "▾"}</span>
                )}
              </button>

              {/* Dialogue Dropdown List */}
              {isDialogueOpen && dialogueFiles.length > 0 && (
                <div className="dialogue-dropdown-list" role="region" aria-label="حوارات المخلوق">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem', padding: '0 0.2rem' }}>
                    <span style={{ fontSize: '0.72rem', color: '#dfbe78', fontWeight: 700 }}>
                      {language === "ar" ? "✦ مسارات الحوار المتبادل (اختر الطرف للبدء):" : "✦ Dialogue Exchanges (Choose speaker to start):"}
                    </span>
                    {activeTrackIndex !== null && (
                      <button
                        onClick={() => {
                          if (audioInstanceRef.current) {
                            audioInstanceRef.current.pause();
                            setActiveTrackIndex(null);
                            setIsAudioPaused(false);
                          }
                        }}
                        style={{ background: 'none', border: 'none', color: '#ff9e9e', fontSize: '0.7rem', cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        {language === "ar" ? "إيقاف الكل" : "Stop All"}
                      </button>
                    )}
                  </div>
                  {dialogueFiles.map((fileUrl, idx) => {
                    const isCurrent = activeTrackIndex === idx;
                    const isCurrentPlaying = isCurrent && !isAudioPaused;
                    const isPartyA = idx % 2 === 0;
                    const speakerName = isPartyA 
                      ? (language === "ar" ? "الطرف الأول" : "Speaker A") 
                      : (language === "ar" ? "الطرف الثاني" : "Speaker B");
                    const trackTitle = language === "ar"
                      ? `مقطع ${idx + 1} (${speakerName})`
                      : `Clip ${idx + 1} (${speakerName})`;

                    return (
                      <div key={fileUrl} className={`dialogue-item-row ${isCurrent ? "is-playing" : ""}`}>
                        <div className="dialogue-item-info">
                          <span className={`dialogue-party-tag ${isPartyA ? "party-a" : "party-b"}`}>
                            {speakerName}
                          </span>
                          <span className="dialogue-label-text">{trackTitle}</span>
                        </div>
                        <button
                          className={`dialogue-control-btn ${isCurrent ? "is-active-btn" : ""}`}
                          onClick={() => handleToggleTrack(idx)}
                          aria-label={isCurrentPlaying ? "Pause" : "Play"}
                        >
                          <span>{isCurrentPlaying ? "⏸ إيقاف" : (isCurrent ? "▶ استئناف" : "▶ تشغيل")}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <a 
              href={creature.factSource}
              target="_blank"
              rel="noreferrer"
              className="ledger-btn archive-btn"
            >
              <span>{language === "ar" ? "سجل الأرشيف" : "Archive File"}</span>
              <span>↗</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** Restricted Wing design reminder: an ancient sealed threshold—door, evidence, and quiet protective architecture lead the mystery; the imprisoned creature is never shown or named inside the scene. */
function RestrictedWing({ language, phase, progress, onReturn, onInspectCreature, ...musicControls }: { language: Language; phase: RestrictedTravel; progress: MuseumProgress; onReturn: () => void; onInspectCreature?: (creatureId: CreatureId) => void } & WingMusicControls) {
  const copy = language === "ar" ? {
    eyebrow: "05 · الجناح المحظور", title: "أُجيز العبور وسُحب الختم", subtitle: "اعترف الختم بمعرفتك. يمكنك الآن فحص مجسم أفعى البازيليسك الملكية ثلاثية الأبعاد.", corridor: "الرواق المختوم", platform: "فحص مجسم البازيليسك ✦", examine: "تم التعرف على هوية السجين", return: "العودة إلى البهو", recognized: "سجل الحارس يؤكد: البازيليسك الملكي متاح الآن للعرض ثلاثي الأبعاد الكامل.",
  } : {
    eyebrow: "05 · RESTRICTED WING", title: "PASSAGE GRANTED · SEAL LIFTED", subtitle: "The seal recognises your truth. The King of Serpents 3D exhibit is now unlocked.", corridor: "THE SEALED CORRIDOR", platform: "INSPECT 3D BASILISK ✦", examine: "PRISONER IDENTITY VERIFIED", return: "RETURN TO ENTRANCE HALL", recognized: "Keeper's Record confirmed: The Royal Basilisk 3D model is now accessible.",
  };
  if (phase !== "wing") return <section className={`restricted-transition-scene phase-${phase}`}><div className="restricted-transition-image" /><div className="restricted-transition-vignette" /><div className="restricted-transition-arches" aria-hidden="true"><i /><i /><i /><b /></div><p>{copy.corridor}</p></section>;
  return <section className={`restricted-wing-location ${progress.restrictedMidnightUnlocked ? "seal-recognized" : ""}`}>
    <div className="restricted-wing-scene" aria-hidden="true" /><div className="restricted-wing-vignette" aria-hidden="true" />
    <div className="restricted-archive-cases" aria-hidden="true"><i /><i /><i /></div><div className="restricted-scar-traces" aria-hidden="true"><i /><i /><i /></div><div className="restricted-ward-layers" aria-hidden="true"><i /><i /><i /><i /></div><div className="restricted-mist" aria-hidden="true"><i /><i /><i /></div>
    <div className="restricted-door-architecture" aria-hidden="true"><i /><i /><i /><div className="restricted-door-slab"><b /><b /><em /></div><div className="restricted-lock-rings"><i /><i /><i /><b /></div></div>
    <WingTopStrip eyebrow={copy.eyebrow} title={copy.title} {...musicControls} />
    <div
      className="restricted-answer-platform is-recorded"
      onClick={() => onInspectCreature && onInspectCreature("basilisk")}
      style={{ cursor: "pointer", pointerEvents: "auto" }}
      role="button"
      tabIndex={0}
    >
      <i aria-hidden="true">🐍</i>
      <span>{copy.platform}</span>
      <b>{copy.examine}</b>
    </div>
    <div className="restricted-recognized"><i>✦</i><p>{copy.recognized}</p></div>
    <button className="restricted-return" onClick={onReturn}>← {copy.return}</button>
  </section>;
}

function SequentialQuiz({ t, medal, activeQuestion, answer, score, complete, visitorName, onVisitorNameChange, onAnswer, onContinue, onRestart, onDownload }: { t: (typeof content)[Language]; medal: (typeof medalContent)[Language]; activeQuestion: number; answer: number | null; score: number; complete: boolean; visitorName: string; onVisitorNameChange: (name: string) => void; onAnswer: (index: number) => void; onContinue: () => void; onRestart: () => void; onDownload: (tier: MedalTier, label: string, name: string) => void }) {
  const total = t.questions.length;
  const question = t.questions[Math.min(activeQuestion, total - 1)];
  const isCorrect = answer === question?.correct;
  const medalTier = getMedalTier(score, total);
  const medalLabel = medalTier === "gold" ? medal.gold : medalTier === "silver" ? medal.silver : medal.bronze;
  const medalText = medalTier === "gold" ? medal.goldText : medalTier === "silver" ? medal.silverText : medal.bronzeText;
  const visitorDisplay = visitorName.trim() || medal.visitorFallback;

  return <section className="sequential-quiz">{!complete ? <>
    <div className="sequential-heading"><span>{t.console}</span><h2>{t.question} {activeQuestion + 1} <em>/ {total}</em></h2></div>
    <div className="sequential-progress" aria-hidden="true"><i style={{ width: `${((activeQuestion + (answer !== null ? 1 : 0)) / total) * 100}%` }} /></div>
    <h3>{question.q}</h3>
    <div className="sequential-answers">{question.options.map((option, index) => <button key={option} disabled={answer !== null} onClick={() => onAnswer(index)} className={answer !== null && index === question.correct ? "correct" : answer === index ? "wrong" : ""}><b>0{index + 1}</b>{option}</button>)}</div>
    <div className="sequential-footer"><p>{answer === null ? "" : isCorrect ? t.correct : t.wrong}</p>{answer !== null && <button onClick={onContinue}>{t.next} <span>→</span></button>}</div>
  </> : <div className={`medal-completion medal-${medalTier}`}>
    <div className="museum-medal" aria-hidden="true"><em className="medal-ribbon medal-ribbon-left" /><em className="medal-ribbon medal-ribbon-right" /><i className="medal-runes">✦ · ✧ · ✦ · ✧</i><span className="medal-sigil">✦</span><b>{medalTier === "gold" ? "I" : medalTier === "silver" ? "II" : "III"}</b></div>
    <span>{medal.title}</span><h2>{medalLabel}</h2><strong>{t.score} {score} / {total}</strong><p>{medalText}</p>
    <label className="certificate-name-field"><span>{medal.nameLabel}</span><input value={visitorName} onChange={(event) => onVisitorNameChange(event.target.value.slice(0, 42))} placeholder={medal.namePlaceholder} maxLength={42} /></label>
    <div className="achievement-badge"><div className="badge-preview"><i>✦</i><span>{medal.certificateFor}</span><b>{visitorDisplay}</b><em>{medalLabel}</em><small>{score} / {total}</small></div><button className="download-badge" onClick={() => onDownload(medalTier, medalLabel, visitorDisplay)}><i>↓</i>{medal.download}</button></div>
    <button className="restart-challenge" onClick={onRestart}>{t.retry}</button>
  </div>}</section>;
}

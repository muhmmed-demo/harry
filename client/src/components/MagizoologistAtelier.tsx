import React, { useState, useRef, useEffect } from "react";
import { artworkRecords, type ArtworkRecord } from "@/data/artworksData";
import { type CreatureId } from "@/data/museumData";
import "@/magizoologist-atelier.css";

type Props = {
  language: "ar" | "en";
  onBack: () => void;
  onInspectCreature?: (creatureId: CreatureId) => void;
};

export type UserSubmittedArtwork = ArtworkRecord & {
  isUserCreated: boolean;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
  artistName: string;
};

// Psychological Archetypes for the Magical Oracle Trick
const PSYCHIC_READINGS = {
  ar: [
    {
      title: "🔮 ريشة الحارس البصير (The Seer's Quill)",
      personality: "خطوطك تنبض بحدس خارق؛ أنت لا ترسم ما تراه العين فحسب، بل ما يشعر به الكائن في عزلته. تمتلك قدرة فطرية على كسب ثقة أشرس الوحوش السحرية لأنك تنظر لجوهرها قبل مظهرها.",
      affinity: "الملاذ الأنسب لروحك: أعماق الغابة المحرمة ومراصد النجوم.",
      element: "عنصر الريشة: ريشة عنقاء مغموسة في حبر التبصر."
    },
    {
      title: "🌊 ريشة غواص الأعماق (The Abyssal Whisperer)",
      personality: "تمتلك هدوءاً عميقاً وصمتاً يحمل في طياته أسراراً لا تنتهي. لا تنخدع بالمظاهر السطحية وتستطيع كشف الحقيقة الكامنة خلف التيارات الهائجة والزجاج المعشق.",
      affinity: "الملاذ الأنسب لروحك: كهوف البحيرة السوداء وعروش السيلكي.",
      element: "عنصر الريشة: قشور سيلكي فضية وحبر الميرميش العتيق."
    },
    {
      title: "🔥 ريشة مروّض التنانين الجريء (The Dragon-Hearted)",
      personality: "ضربات ريشتك جريئة ولا تعرف التردد؛ تنجذب للمخاطر وتملك روح قائد لا تخشى مواجهة الظلال ولا أحلك كائنات الجناح المحظور.",
      affinity: "الملاذ الأنسب لروحك: قمم الجبال البركانية وأبراج هوغوورتس العالية.",
      element: "عنصر الريشة: شوكة ذيل كيميرا مدعمة بلهب التنين الأزرق."
    },
    {
      title: "✨ ريشة صائد البريق والنوادر (The Gilded Alchemist)",
      personality: "عينك تلتقط التفاصيل التي يعبرها الجميع دون انتباه. لديك روح فضولية شغوفة بالاكتشاف، وترى الجمال الخفي في أصغر أثر يتركه النيفلر والباوتراكل.",
      affinity: "الملاذ الأنسب لروحك: المناجم السحرية ومكتبات الخيمياء القديمة.",
      element: "عنصر الريشة: غبار ذهب النيفلر وحبر خشب العصي السحرية."
    }
  ],
  en: [
    {
      title: "🔮 The Seer's Quill (ريشة الحارس البصير)",
      personality: "Your strokes radiate supernatural intuition. You don't merely capture physical form; you capture the spirit's quiet essence. Fierce beasts instinctively trust your presence.",
      affinity: "Your Spiritual Realm: Forbidden Forest Depths & Astronomy Spires.",
      element: "Quill Core: Phoenix feather steeped in divination ink."
    },
    {
      title: "🌊 The Abyssal Whisperer (ريشة غواص الأعماق)",
      personality: "You possess a profound calmness that conceals unfathomable depth. Unshaken by surface currents, you perceive the ancient truths beneath murky waters.",
      affinity: "Your Spiritual Realm: Black Lake Caverns & Merpeople Sanctuaries.",
      element: "Quill Core: Silver Selkie scale and ancient Mermish pigment."
    },
    {
      title: "🔥 The Dragon-Hearted (ريشة مروّض التنانين)",
      personality: "Your artistic gesture is bold and fearless. You are drawn to peril and wield the fierce bravery of those who dare stare down apex predators of the dark.",
      affinity: "Your Spiritual Realm: Volcanic Crags & High Battlement Sanctuaries.",
      element: "Quill Core: Chimaera spine tempered with sapphire dragonfire."
    },
    {
      title: "✨ The Gilded Alchemist (ريشة صائد النوادر)",
      personality: "Your eye catches secrets others blindly walk past. Possessing insatiable curiosity, you uncover priceless beauty in the smallest hidden glimmers.",
      affinity: "Your Spiritual Realm: Enchanted Treasure Caverns & Wandwood Groves.",
      element: "Quill Core: Gilded Niffler dust and living wandwood sap."
    }
  ]
};

export function MagizoologistAtelier({ language, onBack, onInspectCreature }: Props) {
  const [selectedWing, setSelectedWing] = useState<string>("all");
  const [activeArtwork, setActiveArtwork] = useState<ArtworkRecord | null>(null);
  const [isLumosOn, setIsLumosOn] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  // User-submitted artworks state with approval status
  const [userArtworks, setUserArtworks] = useState<UserSubmittedArtwork[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("hogwarts_user_artworks");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Ritual modal state
  const [isRitualModalOpen, setIsRitualModalOpen] = useState(false);
  const [ritualStage, setRitualStage] = useState<"form" | "scanning" | "oracle" | "submitted">("form");
  const [newArtTitle, setNewArtTitle] = useState("");
  const [newArtistName, setNewArtistName] = useState("");
  const [newArtWing, setNewArtWing] = useState<"forest" | "water" | "dangerous" | "sky">("forest");
  const [newArtImage, setNewArtImage] = useState<string>("");
  const [newArtDesc, setNewArtDesc] = useState("");
  const [selectedOracle, setSelectedOracle] = useState<any>(null);
  const [scanProgress, setScanProgress] = useState(0);

  // Admin / Curator Moderation State
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState("");
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState(false);


  const fileInputRef = useRef<HTMLInputElement>(null);

  // Magic Effects State
  const [isEscaping, setIsEscaping] = useState(false);
  const escapeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const whispersAudioRef = useRef<HTMLAudioElement | null>(null);

  // Setup Whispers Audio
  useEffect(() => {
    if (typeof window !== "undefined") {
      const audio = new Audio("/audio/music-v2-restricted-must-not-wake.mp3");
      audio.loop = true;
      audio.volume = 0;
      whispersAudioRef.current = audio;
    }
    return () => {
      if (whispersAudioRef.current) {
        whispersAudioRef.current.pause();
        whispersAudioRef.current.src = "";
      }
    };
  }, []);

  const handleArtworkHover = (wing: string) => {
    if (wing === "dangerous" && whispersAudioRef.current) {
      whispersAudioRef.current.play().catch(() => {});
      let vol = whispersAudioRef.current.volume;
      const fadeIn = setInterval(() => {
        if (vol < 0.8) {
          vol = Math.min(0.8, vol + 0.1);
          if (whispersAudioRef.current) whispersAudioRef.current.volume = vol;
        } else {
          clearInterval(fadeIn);
        }
      }, 100);
      (whispersAudioRef.current as any)._fadeInterval = fadeIn;
    }
  };

  const handleArtworkLeave = (wing: string) => {
    if (wing === "dangerous" && whispersAudioRef.current) {
      clearInterval((whispersAudioRef.current as any)._fadeInterval);
      let vol = whispersAudioRef.current.volume;
      const fadeOut = setInterval(() => {
        if (vol > 0.05) {
          vol = Math.max(0, vol - 0.1);
          if (whispersAudioRef.current) whispersAudioRef.current.volume = vol;
        } else {
          clearInterval(fadeOut);
          if (whispersAudioRef.current) whispersAudioRef.current.pause();
        }
      }, 100);
    }
  };

  const playLoudBang = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(80, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      
      gainNode.gain.setValueAtTime(1.5, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      console.warn("Audio context not allowed", e);
    }
  };

  useEffect(() => {
    if (activeArtwork && activeArtwork.wing === "dangerous") {
      const timeout = setTimeout(() => {
        setIsEscaping(true);
        playLoudBang();
      }, 2500 + Math.random() * 2000);
      escapeTimeoutRef.current = timeout;
    } else {
      setIsEscaping(false);
    }
    return () => {
      if (escapeTimeoutRef.current) clearTimeout(escapeTimeoutRef.current);
      setIsEscaping(false);
    };
  }, [activeArtwork]);


  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("hogwarts_user_artworks", JSON.stringify(userArtworks));
      } catch (e) {
        console.warn("Storage error", e);
      }
    }
  }, [userArtworks]);

  // Public displays ONLY approved user artworks + official artworks
  const approvedUserArtworks = userArtworks.filter((a) => a.status === "approved");
  const pendingUserArtworks = userArtworks.filter((a) => a.status === "pending");
  const allPublicArtworks = [...approvedUserArtworks, ...artworkRecords];

  const filteredArtworks = selectedWing === "all"
    ? allPublicArtworks
    : selectedWing === "user"
    ? approvedUserArtworks
    : selectedWing === "stained_glass"
    ? allPublicArtworks.filter((a) => a.isStainedGlass)
    : allPublicArtworks.filter((a) => a.wing === selectedWing);

  const t = language === "ar" ? {
    eyebrow: "مرسم علماء الوحوش السحرية · ARTISTIC HANDS",
    title: "كراسة الرسام السحري",
    subtitle: "مقتنيات الأيدي المبدعة والاسكتشات الميدانية والزجاج المعشق لتوثيق كائنات عالم السحرة.",
    all: "كافة اللوحات",
    forest: "جناح الغابة",
    water: "جناح الماء",
    dangerous: "جناح الخطورة",
    stained: "الزجاج المعشق",
    userTab: "لوحات الزوار المعتمدة 🎨",
    addBtn: "✨ أرسل رسمتك للاعتماد في المتحف",
    emptyEaselTitle: "الحامل السحري الشاغر (لوحة إيريسيد)",
    emptyEaselCopy: "هل رسمت كائناً سحرياً؟ أرسل رسمتك للاعتماد؛ الرق السحري سيستشعر هالتك ويكشف بصمتك النفسية!",
    inspect: "🔍 فحص بعدسة التكبير",
    view3D: "✦ مشاهدة المجسم 3D",
    close: "العودة للمعرض",
    magnifierHint: "حرك المؤشر فوق اللوحة لاستخدام عدسة التكبير السحرية",
    lumosToggle: "توهج الحبر السحري (لوموس)",
    mediumLabel: "التقنية والخامة:",
    wingLabel: "الجناح الأرشيفي:",
    notesLabel: "هوامش المستكشف:",
    returnHall: "العودة إلى بهو المتحف",
    adminBtn: "🗝️ مكتب أمين المتحف (إدارة ومراجعة اللوحات)",
    // Ritual form texts
    ritualTitle: "طقس التجسيد وقراءة البصمة السحرية",
    ritualSubtitle: "ارفع رسمتك؛ ستتولى طلاسم هوغوورتس تحليل كيمياء ريشتك وإرسالها لمكتب أمين المتحف للاعتماد.",
    uploadLabel: "اضغط لاختيار صورة الرسمة اليدوية أو اسحبها هنا",
    titleLabel: "عنوان اللوحة / اسم الكائن:",
    nameLabel: "اسم الفنان / الساحر المستكشف:",
    wingSelectLabel: "ينتمي إلى أي جناح سحري؟",
    descLabel: "ملاحظات كواليس الرسم (اختياري):",
    beginRitualBtn: "🔮 تفعيل طقس الكشف والتحليل السحري",
    scanningText: "جاري استشعار الذبذبات وقراءة كيمياء الريشة عبر طلاسم الرق...",
    oracleHeading: "✨ كشف البصيرة السحرية للفنان",
    oracleSealText: "أُرسلت لمكتب أمين المتحف للاعتماد الرسمي",
    finishBtn: "📜 إرسال اللوحة رسمياً لمراجعة أمين الأرشيف",
    submittedNoticeTitle: "⚜️ تم إرسال رسمتك بنجاح إلى أمين المتحف!",
    submittedNoticeCopy: "خضعت لوحتك للتحليل النفسي والسحري، وهي الآن في مكتب أمين الأرشيف للمراجعة والاعتماد لضمان نقاء المعروضات قبل تعليقها في بهو المعرض العام.",
  } : {
    eyebrow: "MAGIZOOLOGIST'S ATELIER · ARTISTIC HANDS",
    title: "The Magizoologist's Sketchbook",
    subtitle: "Handcrafted field studies, graphite illustrations, and stained glass preserving magical beasts.",
    all: "ALL ARTWORKS",
    forest: "FOREST WING",
    water: "WATER WING",
    dangerous: "DANGEROUS WING",
    stained: "STAINED GLASS",
    userTab: "APPROVED VISITOR ARTWORKS 🎨",
    addBtn: "✨ Submit Artwork for Curation",
    emptyEaselTitle: "The Empty Enchanted Easel",
    emptyEaselCopy: "Have you drawn a magical creature? Submit it here; the canvas reads your aura before dispatching it to the curator!",
    inspect: "🔍 Inspect with Lens",
    view3D: "✦ View 3D Exhibit",
    close: "Back to Gallery",
    magnifierHint: "Hover over the artwork to engage the magical magnifying lens",
    lumosToggle: "Enchanted Lumos Glow",
    mediumLabel: "MEDIUM & TECHNIQUE:",
    wingLabel: "ARCHIVAL WING:",
    notesLabel: "FIELD JOURNAL NOTES:",
    returnHall: "RETURN TO HALL",
    adminBtn: "🗝️ Curator's Office (Art Moderation)",
    // Ritual form texts
    ritualTitle: "The Ritual of Living Canvas & Psychic Reading",
    ritualSubtitle: "Present your drawing; the ancient runes will analyze your stroke aura and dispatch it for curator verification.",
    uploadLabel: "Click to upload hand-drawn sketch or drag here",
    titleLabel: "Artwork Title / Creature Name:",
    nameLabel: "Artist / Wizard Explorer Name:",
    wingSelectLabel: "Which Magizoology Wing?",
    descLabel: "Field Observation Notes (Optional):",
    beginRitualBtn: "🔮 Begin Aural Materialization",
    scanningText: "Reading soul frequency and ink chemistry through ancient parchment runes...",
    oracleHeading: "✨ The Oracle's Magizoological Deduction",
    oracleSealText: "Dispatched to Curator's Desk for Final Seal",
    finishBtn: "📜 Submit to Museum Curator for Approval",
    submittedNoticeTitle: "⚜️ Dispatched to the Curator's Office!",
    submittedNoticeCopy: "Your artwork has passed the psychological divination scan and is queued for curator verification before public display.",
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === "string") {
        setNewArtImage(event.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const startMagicalRitual = () => {
    if (!newArtImage || !newArtTitle) return;
    setRitualStage("scanning");
    setScanProgress(0);

    const readings = PSYCHIC_READINGS[language];
    const hash = (newArtistName || newArtTitle).split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const chosenOracle = readings[hash % readings.length];
    setSelectedOracle(chosenOracle);

    let current = 0;
    const interval = setInterval(() => {
      current += 15;
      setScanProgress(Math.min(100, current));
      if (current >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setRitualStage("oracle");
        }, 400);
      }
    }, 180);
  };

  const submitArtworkToCurator = () => {
    const customRecord: UserSubmittedArtwork = {
      id: `user_art_${Date.now()}` as any,
      title: { ar: newArtTitle, en: newArtTitle },
      creatureName: { ar: `رسمة الساحر: ${newArtistName || "مستكشف مجهول"}`, en: `Masterpiece by: ${newArtistName || "Mysterious Explorer"}` },
      creatureId: newArtWing === "water" ? "merperson" : newArtWing === "dangerous" ? "basilisk" : "niffler",
      medium: { 
        ar: `رسم يدوي أصيل · ${selectedOracle?.title || "ريشة سحرية"}`, 
        en: `Handcrafted Original · ${selectedOracle?.title || "Enchanted Quill"}` 
      },
      wing: newArtWing,
      image: newArtImage,
      description: {
        ar: newArtDesc || `${selectedOracle?.personality || "وثيقة بصرية سحرية أُرسلت إلى سجلات المتحف."}`,
        en: newArtDesc || `${selectedOracle?.personality || "A magical field study dispatched to the museum ledger."}`
      },
      artistNote: {
        ar: `«${selectedOracle?.personality || "ريشة مخلصة لكائنات الطبيعة السحرية."}» — بقلم الساحر/ة ${newArtistName || "ضيف المتحف"}`,
        en: `“${selectedOracle?.personality || "A faithful hand capturing magical essence."}” — By Scholar ${newArtistName || "Honored Guest"}`
      },
      isUserCreated: true,
      status: "pending",
      submittedAt: new Date().toLocaleDateString(),
      artistName: newArtistName || (language === "ar" ? "ساحر زائر" : "Visiting Wizard")
    };

    setUserArtworks((prev) => [customRecord, ...prev]);
    setRitualStage("submitted");
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Curator Master Passcode: "alohomora" or "hogwarts" or "admin"
    const clean = adminPasscode.trim().toLowerCase();
    if (clean === "alohomora" || clean === "hogwarts" || clean === "admin" || clean === "1234") {
      setIsAdminAuthenticated(true);
      setAdminAuthError(false);
    } else {
      setAdminAuthError(true);
    }
  };

  const approveArtwork = (id: string) => {
    setUserArtworks((prev) =>
      prev.map((art) => (art.id === id ? { ...art, status: "approved" as const } : art))
    );
  };

  const rejectArtwork = (id: string) => {
    setUserArtworks((prev) => prev.filter((art) => art.id !== id));
  };

  return (
    <section className="atelier-overlay" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="atelier-backdrop-glow" />
      
      {/* Top Header */}
      <header className="atelier-header">
        <div className="atelier-title-block">
          <span className="atelier-eyebrow">✦ {t.eyebrow} ✦</span>
          <h1 className="atelier-main-title">{t.title}</h1>
          <p className="atelier-subtitle">{t.subtitle}</p>
        </div>

        {/* Action Buttons & Filter Tabs */}
        <div className="atelier-top-actions">
          <button className="atelier-enshrine-cta" onClick={() => { setIsRitualModalOpen(true); setRitualStage("form"); }}>
            <span>✨</span>
            <b>{t.addBtn}</b>
            <span>↗</span>
          </button>
          <button className="atelier-curator-portal-btn" onClick={() => setIsAdminModalOpen(true)}>
            <span>🗝️</span>
            <b>{language === "ar" ? "مكتب أمين المتحف" : "Curator's Desk"}</b>
            {pendingUserArtworks.length > 0 && (
              <span className="curator-pending-badge">{pendingUserArtworks.length}</span>
            )}
          </button>
        </div>

        <nav className="atelier-filter-nav" aria-label="Artwork categories">
          <button className={`atelier-filter-btn ${selectedWing === "all" ? "is-active" : ""}`} onClick={() => setSelectedWing("all")}>
            {t.all} ({allPublicArtworks.length})
          </button>
          {approvedUserArtworks.length > 0 && (
            <button className={`atelier-filter-btn is-user-filter ${selectedWing === "user" ? "is-active" : ""}`} onClick={() => setSelectedWing("user")}>
              👑 {t.userTab} ({approvedUserArtworks.length})
            </button>
          )}
          <button className={`atelier-filter-btn ${selectedWing === "forest" ? "is-active" : ""}`} onClick={() => setSelectedWing("forest")}>
            🌿 {t.forest}
          </button>
          <button className={`atelier-filter-btn ${selectedWing === "water" ? "is-active" : ""}`} onClick={() => setSelectedWing("water")}>
            🌊 {t.water}
          </button>
          <button className={`atelier-filter-btn ${selectedWing === "dangerous" ? "is-active" : ""}`} onClick={() => setSelectedWing("dangerous")}>
            🔥 {t.dangerous}
          </button>
          <button className={`atelier-filter-btn ${selectedWing === "stained_glass" ? "is-active" : ""}`} onClick={() => setSelectedWing("stained_glass")}>
            ✨ {t.stained}
          </button>
        </nav>
      </header>

      {/* Artworks Grid */}
      <div className="atelier-grid-container">
        {/* Interactive Empty Easel Card */}
        <article className="gothic-art-frame empty-easel-card" onClick={() => { setIsRitualModalOpen(true); setRitualStage("form"); }}>
          <div className="art-frame-inner empty-easel-inner">
            <div className="empty-easel-visual">
              <span className="empty-easel-icon">🎨</span>
              <i className="floating-magic-feather">🖋️</i>
              <span className="empty-easel-badge">طقس الاعتماد والتوثيق الأرشيفي</span>
            </div>
            <div className="art-caption-box">
              <h2 className="art-piece-title">{t.emptyEaselTitle}</h2>
              <p className="art-piece-desc">{t.emptyEaselCopy}</p>
              <button className="empty-easel-action-btn">
                <span>✨ {language === "ar" ? "ابدأ طقس التجسيد السحري" : "Begin Living Canvas"}</span>
                <span>↗</span>
              </button>
            </div>
          </div>
        </article>

        {filteredArtworks.map((art) => (
          <article 
            key={art.id} 
            className={`gothic-art-frame ${art.isStainedGlass ? "is-stained-glass" : ""} ${(art as any).isUserCreated ? "is-user-created" : ""}`}
            onMouseEnter={() => handleArtworkHover(art.wing)}
            onMouseLeave={() => handleArtworkLeave(art.wing)}
          >
            <div className="art-frame-inner">
              <div className="art-image-wrapper" onClick={() => setActiveArtwork(art)}>
                <img src={art.image} alt={art.title[language]} loading="lazy" />
                <div className="art-hover-overlay">
                  <span className="art-hover-lens-btn">🔍 {language === "ar" ? "تكبير اللوحة" : "Enlarge"}</span>
                </div>
                {art.isStainedGlass && <div className="stained-glass-radiance" />}
                {(art as any).isUserCreated && (
                  <div className="user-masterpiece-ribbon">
                    <span>👑 {language === "ar" ? "لوحة زائر معتمدة" : "Curated Masterpiece"}</span>
                  </div>
                )}
              </div>

              <div className="art-caption-box">
                <div className="art-tags-row">
                  <span className="art-wing-badge">✦ {art.creatureName[language]}</span>
                  <span className="art-medium-tag">{art.medium[language]}</span>
                </div>
                <h2 className="art-piece-title">{art.title[language]}</h2>
                <p className="art-piece-desc">{art.description[language]}</p>

                <div className="art-actions-row">
                  <button className="art-inspect-btn" onClick={() => setActiveArtwork(art)}>
                    {t.inspect}
                  </button>
                  {onInspectCreature && (
                    <button className="art-view3d-btn" onClick={() => onInspectCreature(art.creatureId as CreatureId)}>
                      {t.view3D}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Floating Back Button */}
      <button className="atelier-return-btn" onClick={onBack}>
        ← {t.returnHall}
      </button>

      {/* High-Resolution Magnifying Studio Modal */}
      {activeArtwork && (
        <div className="atelier-modal-lightbox" onClick={() => setActiveArtwork(null)}>
          <div className="atelier-modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="atelier-modal-close" onClick={() => setActiveArtwork(null)} aria-label="Close">
              ✕
            </button>

            <div className="atelier-modal-layout">
              {/* Left Side: Big Interactive Artwork Canvas */}
              <div className="atelier-canvas-viewport">
                <div 
                  className={`atelier-magnifier-stage ${activeArtwork.isStainedGlass ? "is-stained-radiance" : ""} ${isLumosOn ? "is-lumos-active" : ""} ${isEscaping ? "is-escaping-active" : ""}`}
                  ref={imageContainerRef}
                  onMouseEnter={() => setIsZooming(true)}
                  onMouseLeave={() => setIsZooming(false)}
                  onMouseMove={handleMouseMove}
                >
                  <img 
                    src={activeArtwork.image} 
                    alt={activeArtwork.title[language]} 
                    className="modal-art-image"
                  />
                  {isEscaping && (
                    <div className="dark-magic-particles">
                      <div className="particle p1"></div>
                      <div className="particle p2"></div>
                      <div className="particle p3"></div>
                      <div className="particle p4"></div>
                      <div className="particle p5"></div>
                    </div>
                  )}
  

                  {/* Circular Magnifying Lens */}
                  {isZooming && (
                    <div 
                      className="magical-magnifying-lens"
                      style={{
                        left: `${zoomPos.x}%`,
                        top: `${zoomPos.y}%`,
                        backgroundImage: `url(${activeArtwork.image})`,
                        backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                        backgroundSize: '300%',
                      }}
                    />
                  )}
                </div>
                <div className="atelier-canvas-toolbar">
                  <span className="magnifier-helper-hint">💡 {t.magnifierHint}</span>
                  <button 
                    className={`lumos-glow-toggle ${isLumosOn ? "is-active" : ""}`}
                    onClick={() => setIsLumosOn(!isLumosOn)}
                  >
                    ✨ {t.lumosToggle}
                  </button>
                </div>
              </div>

              {/* Right Side: Magizoologist Archival Ledger */}
              <aside className="atelier-archival-ledger">
                <div className="ledger-seal-heading">
                  <span className="ledger-seal-icon">⚜️</span>
                  <span>{language === "ar" ? "سجل الرسام السحري" : "MAGIZOOLOGIST ARCHIVE"}</span>
                </div>

                <h2 className="ledger-art-title">{activeArtwork.title[language]}</h2>
                <h3 className="ledger-art-creature">✦ {activeArtwork.creatureName[language]}</h3>

                <div className="ledger-meta-group">
                  <div className="ledger-meta-item">
                    <span className="ledger-meta-lbl">{t.mediumLabel}</span>
                    <span className="ledger-meta-val">{activeArtwork.medium[language]}</span>
                  </div>
                </div>

                <div className="ledger-art-body">
                  <p>{activeArtwork.description[language]}</p>
                </div>

                <div className="ledger-artist-quote">
                  <span className="quote-feather">🖋️ {t.notesLabel}</span>
                  <blockquote>{activeArtwork.artistNote[language]}</blockquote>
                </div>

                <div className="ledger-modal-actions">
                  {onInspectCreature && (
                    <button 
                      className="ledger-jump-3d-btn"
                      onClick={() => {
                        const targetId = activeArtwork.creatureId as CreatureId;
                        setActiveArtwork(null);
                        onInspectCreature(targetId);
                      }}
                    >
                      <span>✦ {t.view3D}</span>
                      <span>↗</span>
                    </button>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}

      {/* Psychological Ritual & Submission Modal */}
      {isRitualModalOpen && (
        <div className="atelier-modal-lightbox" onClick={() => setIsRitualModalOpen(false)}>
          <div className="atelier-ritual-dialog" onClick={(e) => e.stopPropagation()}>
            <button className="atelier-modal-close" onClick={() => setIsRitualModalOpen(false)} aria-label="Close">
              ✕
            </button>

            {ritualStage === "form" && (
              <div className="ritual-form-container">
                <div className="ritual-header">
                  <span className="ritual-seal-icon">🕯️</span>
                  <h2>{t.ritualTitle}</h2>
                  <p>{t.ritualSubtitle}</p>
                </div>

                {/* Upload Area */}
                <div 
                  className={`ritual-upload-dropzone ${newArtImage ? "has-image" : ""}`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    accept="image/*" 
                    style={{ display: "none" }} 
                    onChange={handleImageUpload} 
                  />
                  {newArtImage ? (
                    <div className="upload-preview-box">
                      <img src={newArtImage} alt="Preview" />
                      <span className="change-img-chip">🔄 {language === "ar" ? "تغيير الصورة" : "Change Image"}</span>
                    </div>
                  ) : (
                    <div className="upload-placeholder-box">
                      <span className="upload-wand-icon">🪄</span>
                      <b>{t.uploadLabel}</b>
                      <small>{language === "ar" ? "يدعم JPG، PNG، اسكتشات وصور الرسومات اليدوية" : "Supports JPG, PNG, sketches and drawings"}</small>
                    </div>
                  )}
                </div>

                {/* Form Fields */}
                <div className="ritual-fields-grid">
                  <label className="ritual-field">
                    <span>🏷️ {t.titleLabel}</span>
                    <input 
                      type="text" 
                      value={newArtTitle} 
                      onChange={(e) => setNewArtTitle(e.target.value)} 
                      placeholder={language === "ar" ? "مثال: الباوتراكل المتخفي، نيفلر الكنز..." : "e.g. The Guarding Bowtruckle..."} 
                    />
                  </label>

                  <label className="ritual-field">
                    <span>🧙‍♂️ {t.nameLabel}</span>
                    <input 
                      type="text" 
                      value={newArtistName} 
                      onChange={(e) => setNewArtistName(e.target.value)} 
                      placeholder={language === "ar" ? "اكتب اسمك ليُخلد على اللوحة..." : "Enter your wizard/artist name..."} 
                    />
                  </label>

                  <label className="ritual-field">
                    <span>🏛️ {t.wingSelectLabel}</span>
                    <select value={newArtWing} onChange={(e: any) => setNewArtWing(e.target.value)}>
                      <option value="forest">🌿 {t.forest}</option>
                      <option value="water">🌊 {t.water}</option>
                      <option value="dangerous">🔥 {t.dangerous}</option>
                      <option value="sky">🦅 جناح السماء (Sky Wing)</option>
                    </select>
                  </label>

                  <label className="ritual-field full-width">
                    <span>📝 {t.descLabel}</span>
                    <textarea 
                      value={newArtDesc} 
                      onChange={(e) => setNewArtDesc(e.target.value)} 
                      rows={2} 
                      placeholder={language === "ar" ? "كيف رسمت هذه اللوحة؟ وما هي كواليس اللحظة؟" : "What inspired this drawing?"} 
                    />
                  </label>
                </div>

                <button 
                  className="ritual-submit-btn" 
                  disabled={!newArtImage || !newArtTitle} 
                  onClick={startMagicalRitual}
                >
                  {t.beginRitualBtn}
                </button>
              </div>
            )}

            {ritualStage === "scanning" && (
              <div className="ritual-scanning-view">
                <div className="magic-rune-portal">
                  <div className="rune-circle-spinning" />
                  <img src={newArtImage} alt="Scanning" className="scanning-subject-img" />
                  <div className="laser-scan-bar" />
                </div>
                <h3 className="scanning-title">{t.scanningText}</h3>
                <div className="scan-progress-container">
                  <div className="scan-progress-fill" style={{ width: `${scanProgress}%` }} />
                </div>
                <p className="scan-status-ticker">
                  {scanProgress < 40 && (language === "ar" ? "تحليل ضربات الريشة وتدرجات الظلال..." : "Analyzing stroke pressure and pencil depth...")}
                  {scanProgress >= 40 && scanProgress < 80 && (language === "ar" ? "استشعار الهالة الكامنة في الخطوط..." : "Reading aural resonance within the sketch...")}
                  {scanProgress >= 80 && (language === "ar" ? "مضاهاة البصمة السحرية مع سجلات نيوت سكاماندر..." : "Aligning spirit archetype with Hogwarts archives...")}
                </p>
              </div>
            )}

            {ritualStage === "oracle" && selectedOracle && (
              <div className="ritual-oracle-result">
                <div className="oracle-badge-aura">
                  <span className="oracle-wax-seal">⚜️</span>
                  <span className="oracle-verified-tag">{t.oracleSealText}</span>
                </div>

                <h2 className="oracle-persona-title">{selectedOracle.title}</h2>
                <div className="oracle-reading-card">
                  <p className="oracle-personality-quote">"{selectedOracle.personality}"</p>
                  <div className="oracle-details-grid">
                    <div className="oracle-detail-item">
                      <b>🌍 الملاذ الأنسب لروحك:</b>
                      <span>{selectedOracle.affinity}</span>
                    </div>
                    <div className="oracle-detail-item">
                      <b>🖋️ عنصر الريشة السحرية:</b>
                      <span>{selectedOracle.element}</span>
                    </div>
                  </div>
                </div>

                <div className="oracle-actions">
                  <button className="oracle-confirm-btn" onClick={submitArtworkToCurator}>
                    {t.finishBtn} ✦
                  </button>
                </div>
              </div>
            )}

            {ritualStage === "submitted" && (
              <div className="ritual-submitted-view">
                <div className="submitted-seal-glow">⚜️</div>
                <h2 className="submitted-title">{t.submittedNoticeTitle}</h2>
                <p className="submitted-copy">{t.submittedNoticeCopy}</p>

                <div className="submitted-art-preview">
                  <img src={newArtImage} alt="Submitted Artwork" />
                  <div className="submitted-meta-tag">
                    <span>🏷️ {newArtTitle}</span>
                    <span>🧙‍♂️ {newArtistName || "ساحر مستكشف"}</span>
                  </div>
                </div>

                <button 
                  className="submitted-done-btn"
                  onClick={() => {
                    setIsRitualModalOpen(false);
                    setRitualStage("form");
                    setNewArtTitle("");
                    setNewArtistName("");
                    setNewArtImage("");
                    setNewArtDesc("");
                  }}
                >
                  {language === "ar" ? "العودة إلى المرسم السحري ✦" : "Return to the Atelier ✦"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Curator & Admin Moderation Modal */}
      {isAdminModalOpen && (
        <div className="atelier-modal-lightbox" onClick={() => setIsAdminModalOpen(false)}>
          <div className="curator-desk-modal" onClick={(e) => e.stopPropagation()}>
            <button className="atelier-modal-close" onClick={() => setIsAdminModalOpen(false)} aria-label="Close">
              ✕
            </button>

            <header className="curator-desk-header">
              <div className="curator-desk-badge">🗝️ HOGWARTS CURATOR'S OFFICE</div>
              <h2>{language === "ar" ? "مكتب أمين المتحف ومراجعة اللوحات" : "Curator's Moderation Desk"}</h2>
              <p>{language === "ar" ? "مراجعة واعتماد لوحات الزوار والتأكد من مطابقتها للمعايير الأرشيفية." : "Review and approve visitor artworks to ensure authenticity and decorum."}</p>
            </header>

            {!isAdminAuthenticated ? (
              <form onSubmit={handleAdminLogin} className="curator-login-form">
                <div className="curator-lock-icon">🔒</div>
                <label>
                  <span>{language === "ar" ? "أدخل كلمة سر أمين المتحف (Alohomora):" : "Enter Curator Passkey (Alohomora):"}</span>
                  <input 
                    type="password" 
                    value={adminPasscode} 
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    placeholder="Alohomora"
                    autoFocus 
                  />
                </label>
                {adminAuthError && (
                  <p className="curator-auth-error">
                    ⚠️ {language === "ar" ? "التعويذة غير صحيحة! جرب 'alohomora'" : "Invalid passkey! Try 'alohomora'"}
                  </p>
                )}
                <button type="submit" className="curator-login-btn">
                  {language === "ar" ? "فتح السجلات الإدارية 🗝️" : "Unlock Archive Records 🗝️"}
                </button>
              </form>
            ) : (
              <div className="curator-records-container">
                <div className="curator-records-stats">
                  <span>⏳ {language === "ar" ? "قيد المراجعة:" : "Pending Review:"} <b>{pendingUserArtworks.length}</b></span>
                  <span>✅ {language === "ar" ? "اللوحات المعتمدة:" : "Approved Masterpieces:"} <b>{approvedUserArtworks.length}</b></span>
                </div>

                {userArtworks.length === 0 ? (
                  <div className="curator-empty-records">
                    <p>{language === "ar" ? "لا توجد لوحات مرسلة من الزوار حالياً." : "No visitor artworks currently in the queue."}</p>
                  </div>
                ) : (
                  <div className="curator-artworks-list">
                    {userArtworks.map((art) => (
                      <div key={art.id} className={`curator-item-card status-${art.status}`}>
                        <div className="curator-item-thumb">
                          <img src={art.image} alt={art.title[language]} />
                          <span className={`curator-status-pill status-${art.status}`}>
                            {art.status === "approved" ? "✅ معتمد" : "⏳ قيد المراجعة"}
                          </span>
                        </div>

                        <div className="curator-item-info">
                          <h3>{art.title[language]}</h3>
                          <p className="curator-artist-name"><b>🧙‍♂️ الفنان:</b> {art.artistName}</p>
                          <p className="curator-wing-label"><b>🏛️ الجناح:</b> {art.wing}</p>
                          <p className="curator-desc-text"><b>📝 الملاحظات:</b> {art.description[language]}</p>
                          <small className="curator-date-text">📅 تاريخ الإرسال: {art.submittedAt}</small>
                        </div>

                        <div className="curator-item-actions">
                          {art.status === "pending" ? (
                            <>
                              <button className="curator-approve-btn" onClick={() => approveArtwork(art.id)}>
                                🟢 {language === "ar" ? "اعتماد ونشر" : "Approve & Publish"}
                              </button>
                              <button className="curator-reject-btn" onClick={() => rejectArtwork(art.id)}>
                                🔴 {language === "ar" ? "رفض وحذف" : "Reject & Expel"}
                              </button>
                            </>
                          ) : (
                            <button className="curator-delete-btn" onClick={() => rejectArtwork(art.id)}>
                              🗑️ {language === "ar" ? "إلغاء الاعتماد وحذف" : "Revoke & Delete"}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

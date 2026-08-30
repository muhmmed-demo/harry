// The Magizoologist's Atelier & Sketchbook — Handcrafted Field Artworks
export type ArtworkId =
  | "basilisk_slytherin"
  | "stained_glass_merperson"
  | "niffler_watch"
  | "merperson_siren"
  | "cornish_pixie"
  | "bowtruckle_wandwood";

export type ArtworkRecord = {
  id: ArtworkId;
  title: { ar: string; en: string };
  creatureName: { ar: string; en: string };
  creatureId: string;
  medium: { ar: string; en: string };
  wing: "forest" | "water" | "dangerous" | "sky";
  image: string;
  description: { ar: string; en: string };
  artistNote: { ar: string; en: string };
  isStainedGlass?: boolean;
};

export const artworkRecords: ArtworkRecord[] = [
  {
    id: "stained_glass_merperson",
    title: { ar: "نافذة الزجاج المعشق لحورية الماء", en: "Prefects' Stained Glass Merperson" },
    creatureName: { ar: "شعب الماء / السيلكي", en: "Merpeople / Selkie" },
    creatureId: "merperson",
    medium: { ar: "زجاج قوطي معشق بألوان مائية مشعة", en: "Luminous Gothic Stained Glass & Pigments" },
    wing: "water",
    image: "/artworks/sketch_stained_glass_merperson.png",
    description: {
      ar: "لوحة تحاكي النافذة المعشقة الشهيرة في حمام المحافظين بهوغوورتس؛ حيث تتلألأ حورية الماء بجدائلها وذيلها المتدرج وسط التيارات الزرقاء والزمردية العميقة.",
      en: "Inspired by the famed stained glass window in the Hogwarts Prefects' Bathroom; shimmering with glowing hues and aquatic currents."
    },
    artistNote: {
      ar: "«عندما تنفذ أشعة الشمس عبر هذا الزجاج، يُسمع صدى غناء خافت تحت الماء يتردد في أرجاء القاعة.»",
      en: "“When sunlight pierces through the glass, a distant underwater melody resonates across the hall.”"
    },
    isStainedGlass: true
  },
  {
    id: "basilisk_slytherin",
    title: { ar: "بازيليسك سالازار سليذرين", en: "Salazar Slytherin's Basilisk" },
    creatureName: { ar: "البازيليسك", en: "The Basilisk" },
    creatureId: "basilisk",
    medium: { ar: "رسم يدوي بالرصاص وتظليل على ورق عتيق", en: "Graphite pencil sketching on aged parchment" },
    wing: "dangerous",
    image: "/artworks/sketch_basilisk_slytherin.png",
    description: {
      ar: "توثيق ميداني عتيق لهيئة ملك الأفاعي وهو ينساب من فم تمثال سالازار سليذرين داخل حجرة الأسرار. تبرز الخطوط تفاصيل الحراشف الحادة والنظرة المتحجرة.",
      en: "Archival field sketch capturing the King of Serpents coiling from the mouth of Salazar Slytherin's statue within the Chamber of Secrets."
    },
    artistNote: {
      ar: "«رُسمت بحذر شديد عبر انعكاس مرآة فضية لتجنب النظرة القاتلة المباشرة.»",
      en: "“Sketched with utmost caution through a polished silver mirror to avoid the direct lethal gaze.”"
    }
  },
  {
    id: "niffler_watch",
    title: { ar: "النيفلر وساعة الجيب الذهبية", en: "Niffler & The Golden Pocket Watch" },
    creatureName: { ar: "النيفلر", en: "The Niffler" },
    creatureId: "niffler",
    medium: { ar: "تظليل رصاص ناعم ولمسات فحم", en: "Fine graphite shading and charcoal accents" },
    wing: "forest",
    image: "/artworks/sketch_niffler_watch.png",
    description: {
      ar: "اسكتش لطيف يوثق نيفلر ممسكاً بكلتا يديه بساعة جيب مزخرفة يتأمل بريقها، مع تفاصيل الفرو الناعم والأصابع الماهرة في التقاط المعادن الثمينة.",
      en: "A charming field study of a Niffler clutching an ornate pocket watch, showing its soft dark fur and dexterous grasping claws."
    },
    artistNote: {
      ar: "«استغرق الرسم دقائق معدودة قبل أن يحاول النيفلر سرقة قلم الرصاص والممحاة!»",
      en: "“Took only minutes to sketch before the creature attempted to snatch the pencil and eraser!”"
    }
  },
  {
    id: "merperson_siren",
    title: { ar: "حورية الأعماق والشعاب الصخرية", en: "Siren of the Deep Reef" },
    creatureName: { ar: "شعب الماء", en: "Merpeople" },
    creatureId: "merperson",
    medium: { ar: "رصاص كلاسيكي وتظليل ناعم", en: "Classic pencil sketching & underwater gradient" },
    wing: "water",
    image: "/artworks/sketch_merperson_siren.png",
    description: {
      ar: "تصوير أنيق لحورية بحر تسبح بوقار بجانب جرف صخري في أعماق البحيرة؛ تظهر التفاصيل الدقيقة لحراشف الذيل وزعانف السباحة وانسياب شعرها المتموج في الماء.",
      en: "An elegant depiction of a Merperson swimming gracefully alongside deep-reef stone formations in the cold loch."
    },
    artistNote: {
      ar: "«سُجلت هذه المشاهدة قرب مستعمرات البحيرة السوداء الباردة في هوغوورتس.»",
      en: "“Observed and drafted near the submerged colonies of the Black Lake.”"
    }
  },
  {
    id: "bowtruckle_wandwood",
    title: { ar: "الباوتراكل حارس خشب العصي", en: "Bowtruckle of the Wandwood" },
    creatureName: { ar: "الباوتراكل", en: "The Bowtruckle" },
    creatureId: "bowtruckle",
    medium: { ar: "رسم نباتي تفصيلي بقلم الرصاص", en: "Detailed botanical graphite on paper" },
    wing: "forest",
    image: "/artworks/sketch_bowtruckle_wandwood.png",
    description: {
      ar: "رسمة دقيقة توضح باوتراكل متشبثاً بجذع شجرة خشب العصي السحرية، تبرز ملامحه الشبيهة بالأغصان وأوراقه النضرة وعينيه المتيقظتين لحماية شجرته.",
      en: "Intricate botanical pencil drawing of a Bowtruckle blending into wandwood bark, its twig-like limbs and leaf crest rendered in detail."
    },
    artistNote: {
      ar: "«قدمت له حفنة من قمل الخشب ليكافئني بالبقاء ساكناً طوال فترة تخطيط لحائه.»",
      en: "“Offered woodlice to keep the guardian calm and still while detailing its bark structure.”"
    }
  },
  {
    id: "cornish_pixie",
    title: { ar: "بيكسي كورنوال الطائر", en: "Cornish Pixie in Flight" },
    creatureName: { ar: "البيكسي", en: "Cornish Pixie" },
    creatureId: "pixie",
    medium: { ar: "اسكتش ديناميكي سريع بقلم الرصاص", en: "Dynamic pencil action sketch with gesture marks" },
    wing: "forest",
    image: "/artworks/sketch_cornish_pixie.png",
    description: {
      ar: "التقاط حركي خاطف لبيكسي كورنوال الأزرق أثناء تحليقه السريع واستعراض حركاته البهلوانية المشاغبة في الهواء قبل الانقضاض.",
      en: "A high-energy action sketch capturing the airborne mischief and pointed ears of a Cornish Pixie."
    },
    artistNote: {
      ar: "«حركة البيكسي أسرع من طرفة العين؛ هذا الاسكتش تطلب سرعة فائقة في تحريك اليد.»",
      en: "“Pixies move in the blink of an eye; capturing this required swift hand reflexes.”"
    }
  }
];

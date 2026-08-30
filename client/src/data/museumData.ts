// Design philosophy: a cinematic magical creatures museum — creature records feel like brass archival labels inside a physical exhibition, never a dashboard.

export type Language = "ar" | "en";
export type GalleryId = "forest" | "sky" | "water" | "dangerous";
export type CreatureId =
  | "niffler" | "bowtruckle" | "pixie" | "centaur"
  | "phoenix" | "hippogriff" | "thestral" | "occamy"
  | "merperson" | "grindylow" | "kelpie" | "selkie"
  | "dragon" | "manticore" | "basilisk" | "chimaera" | "dementor";

type Localized = Record<Language, string>;

export type CreatureRecord = {
  id: CreatureId;
  gallery: GalleryId;
  model: CreatureId;
  factSource: string;
  name: Localized;
  latinLabel: string;
  classification: Localized;
  habitat: Localized;
  dangerLevel: Localized;
  abilities: Localized;
  behavior: Localized;
  diet: Localized;
  distinctiveInfo: Localized;
  fact: Localized;
  personality: Localized;
  dialogue: Localized;
  voiceLine: Localized;
  motion: Localized;
  clue?: "basilisk-reflection" | "basilisk-gaze" | "parseltongue-seal";
};

export type GalleryRecord = {
  id: GalleryId;
  number: string;
  backdrop: string;
  name: Localized;
  summary: Localized;
  accent: string;
  creatureIds: CreatureId[];
};

export const galleryRecords: GalleryRecord[] = [
  {
    id: "forest", number: "02", backdrop: "/images/forest-wing-arrival.png", accent: "#8faa6e",
    name: { ar: "مخلوقات الغابة", en: "CREATURES OF THE FOREST" },
    summary: { ar: "أرشيف الجذور والحراس والمخلوقات التي تتنفس بين أخشاب الغابة.", en: "An archive of roots, guardians, and creatures that breathe between the forest boughs." },
    creatureIds: ["niffler", "bowtruckle", "centaur", "pixie"],
  },
  {
    id: "sky", number: "03", backdrop: "/images/sky-wing-celestial-atrium.png", accent: "#aeb8dd",
    name: { ar: "مخلوقات السماء", en: "CREATURES OF THE SKY" },
    summary: { ar: "مرصدٌ للكائنات المجنحة؛ من الرماد المتوهج إلى الخيول التي تعبر الغيوم.", en: "An observatory for winged beings, from glowing ash to horses that cross the clouds." },
    creatureIds: ["phoenix", "hippogriff", "occamy", "thestral"],
  },
  {
    id: "water", number: "04", backdrop: "/images/water-gallery-exhibit.png", accent: "#78b6bf",
    name: { ar: "مخلوقات الماء", en: "CREATURES OF THE WATER" },
    summary: { ar: "قاعة زجاجية للأعماق والعهود الغارقة والتيارات التي لا تُرى.", en: "A glass hall for submerged pacts, unseen currents, and the creatures of the deep." },
    creatureIds: ["merperson", "grindylow", "kelpie", "selkie"],
  },
  {
    id: "dangerous", number: "05", backdrop: "/images/danger-wing-containment-observatory.png", accent: "#c77b64",
    name: { ar: "جناح المخلوقات الخطيرة", en: "DANGEROUS CREATURES WING" },
    summary: { ar: "سجلّ احتواء محروس لمن لا ينبغي الاقتراب منهم بلا إذن أو معرفة.", en: "A warded containment record for creatures never approached without knowledge or permission." },
    creatureIds: ["manticore", "dragon", "chimaera", "dementor"],
  },
];

export const creatureRecords: Record<CreatureId, CreatureRecord> = {
  niffler: {
    id: "niffler", gallery: "forest", model: "niffler", factSource: "https://www.harrypotter.com/fact-file/creatures/niffler",
    name: { ar: "النيفلر", en: "NIFFLER" }, latinLabel: "Treasure-seeker",
    classification: { ar: "وحش", en: "Beast" },
    habitat: { ar: "المناطق العشبية والمناجم", en: "Grasslands & Mines" },
    dangerLevel: { ar: "🟡 منخفض (محب للسرقة)", en: "🟡 Low (Treasure-hunting)" },
    abilities: { ar: "حاسة قوية لاكتشاف المعادن والكنوز", en: "Keen sense for detecting metals & treasures" },
    behavior: { ar: "فضولي، هادئ، ومهووس بكل ما يلمع", en: "Curious, gentle, and obsessed with shiny objects" },
    diet: { ar: "الحشرات والجذور والنباتات", en: "Insects, roots & small vegetation" },
    distinctiveInfo: { ar: "يمتلك حقيبة بطنية سحرية تتسع لأضعاف حجمه", en: "Possesses a bottomless magical pouch for treasures" },
    fact: { ar: "صاحب خطم طويل وفرو أسود ناعم؛ ينجذب بلا مقاومة إلى الأشياء اللامعة وله حقيبة بطنية لا قاع لها.", en: "A long-snouted, black-furred creature with an irresistible attraction to shiny objects and an expandable pouch." },
    personality: { ar: "فضولي، جشع بلطف، وسريع الكفّين.", en: "Curious, sweet-natured, and deft-fingered." },
    dialogue: { ar: "«اللمعان ليس زينة… إنه وعد.»", en: "“A glint is never decoration. It is a promise.”" },
    voiceLine: { ar: "اقتربي بهدوء؛ فقد اختفى مفتاح أمين المتحف مرتين اليوم.", en: "Approach gently; the curator's key has vanished twice today." },
    motion: { ar: "يستنشق الأرض ثم يقفز نحو بريقٍ خفي.", en: "Sniffs the ground, then springs toward an unseen glimmer." },
  },
  bowtruckle: {
    id: "bowtruckle", gallery: "forest", model: "bowtruckle", factSource: "https://www.harrypotter.com/fact-file/creatures/bowtruckle",
    name: { ar: "باوتراكل", en: "BOWTRUCKLE" }, latinLabel: "Wandwood guardian",
    classification: { ar: "كائن شجري حارس", en: "Tree Guardian" },
    habitat: { ar: "أشجار خشب العصي السحرية", en: "Wand-quality trees" },
    dangerLevel: { ar: "🟢 مسالم (يحمي شجرته)", en: "🟢 Peaceful (Tree-protective)" },
    abilities: { ar: "فتح الأقفال بأصابعه الحادة والتمويه التام", en: "Lock-picking sharp fingers & tree camouflage" },
    behavior: { ar: "خجول ومخلص، ويهاجم بشراسة من يؤذي شجرته", en: "Shy and loyal; fiercely defends its home tree" },
    diet: { ar: "قمل الخشب وبيض الجنيات", en: "Woodlice and fairy eggs" },
    distinctiveInfo: { ar: "يشبه غصن شجرة حي بطول 8 بوصات", en: "Resembles a living twig 8 inches tall" },
    fact: { ar: "حارس شجري يشبه غصنًا ذا عينين بنيتين؛ يفضّل الأشجار ذات خشب العصي السحرية ويستخدم أصابعه الحادة لفتح الأقفال.", en: "A bark-and-twig guardian that favours wand-quality trees and can pick complex locks with its sharp fingers." },
    personality: { ar: "حذر، وفيّ لشجرته، وصغير لكنه لا يُستهان به.", en: "Wary, loyal to its tree, and small but formidable." },
    dialogue: { ar: "«لا تلمسي الغصن الذي اختارني.»", en: "“Do not touch the branch that chose me.”" },
    voiceLine: { ar: "أصغِ إلى الخشب؛ الحارس لا يحب الأيدي المتعجلة.", en: "Listen to the timber. This guardian dislikes hurried hands." },
    motion: { ar: "يميل مع النسيم ويثبت قدميه على جذع غير مرئي.", en: "Sways with the breeze and grips an unseen trunk." },
  },
  pixie: {
    id: "pixie", gallery: "forest", model: "pixie", factSource: "https://www.harrypotter.com/fact-file/creatures/cornish-pixie",
    name: { ar: "بيكسي", en: "PIXIE" }, latinLabel: "Woodland trickster",
    classification: { ar: "وحش طائر فوضوي", en: "Chaotic Flying Beast" },
    habitat: { ar: "غابات كورنوال والمروج", en: "Cornish Woods & Meadows" },
    dangerLevel: { ar: "🟠 متوسط (مخرب ومشاغب)", en: "🟠 Medium (Disruptive & Mischievous)" },
    abilities: { ar: "طيران سريع، قوة رفع مفاجئة، وإحداث فوضى عارمة", en: "Rapid flight, immense lifting strength & chaos creation" },
    behavior: { ar: "عاشق للمقالب وإسقاط الأشخاص في أماكن مرتفعة", en: "Enjoys practical jokes, lifting humans by the ears" },
    diet: { ar: "التوت والحشرات والرحيق", en: "Berries, insects & nectar" },
    distinctiveInfo: { ar: "أزرق كهربائي لامع ويصدر ثرثرة حادة تفهمها فصيلته فقط", en: "Electric blue with high-pitched chatter" },
    fact: { ar: "كائن أزرق فائق الحركة والنشاط، يستمتع بحمل البشر من آذانهم وإسقاطهم في أماكن مرتفعة وإثارة الفوضى.", en: "A vivid electric-blue sprite with immense strength for its size, known for lifting people and dropping them from heights." },
    personality: { ar: "فوضوي، لا يكف عن الحركة أو المقالب.", en: "Chaotic and relentlessly playful." },
    dialogue: { ar: "«أمسكنا بك! ولن ندعك تهبطين!»", en: "“Caught you! And we won't let you down!”" },
    voiceLine: { ar: "احذر أذنيك عندما تسمع رفرفة سريعة.", en: "Watch your ears when you hear rapid fluttering." },
    motion: { ar: "يرفرف بجناحيه بسرعة فائقة ويدور في الهواء.", en: "Flutters wings at blinding speed and twirls." },
  },
  centaur: {
    id: "centaur", gallery: "forest", model: "centaur", factSource: "https://www.harrypotter.com/fact-file/creatures/centaur",
    name: { ar: "قنطور", en: "CENTAUR" }, latinLabel: "Stargazing forest dweller",
    classification: { ar: "كائن ذو وعي وحكمة فلكية", en: "Sentient Stargazing Being" },
    habitat: { ar: "الغابات المحرمة والمحميات الطبيعية", en: "Forbidden Forests & Sanctuaries" },
    dangerLevel: { ar: "🟠 متوسط (يحمي أراضيه بشدة)", en: "🟠 Medium (Fiercely Territorial)" },
    abilities: { ar: "قراءة النجوم، علم الفلك والتنجيم، ورماية القوس الدقيقة", en: "Divination, astrology & master archery" },
    behavior: { ar: "فخور، حكيم، مستقل، ولا يخضع لقوانين السحرة", en: "Proud, philosophical, rejects human ministry laws" },
    diet: { ar: "ثمار الغابة والأعشاب البرية والجذور", en: "Wild herbs, forest fruits & natural roots" },
    distinctiveInfo: { ar: "جسد حصان قوي يعلوه جذع إنسان بنبل ووقار", en: "Body of a steed with a noble human torso" },
    fact: { ar: "ساكن غابة يجمع بين هيئة الإنسان والحصان، معروف بتأمل النجوم وبحذره الشديد من فضول الغرباء وتدخلاتهم.", en: "A noble forest dweller with equine and human form, legendary for astral divination and protecting ancient wilderness." },
    personality: { ar: "حكيم، متحفظ، ويزن الكلمات ببطء.", en: "Measured, private, and slow to spend a word." },
    dialogue: { ar: "«السماء لا تجيب من يسألها على عجل.»", en: "“The sky does not answer those who question in haste.”" },
    voiceLine: { ar: "انظري إلى الأعلى؛ بعض الأدلة لا تُقرأ على الأرض.", en: "Look upward. Some clues cannot be read from the ground." },
    motion: { ar: "يتابع نجمةً متحركة ثم يلتفت بوقار.", en: "Tracks a moving star, then turns with calm gravity." },
  },
  phoenix: {
    id: "phoenix", gallery: "sky", model: "phoenix", factSource: "https://www.harrypotter.com/fact-file/creatures/phoenix",
    name: { ar: "الفينيكس", en: "PHOENIX" }, latinLabel: "Ash-born bird",
    classification: { ar: "طائر سحري أسطوري (XXXX)", en: "Legendary Magical Bird (XXXX)" },
    habitat: { ar: "قمم الجبال العالية والصخور الوعرة", en: "High Mountain Peaks & Rocky Crags" },
    dangerLevel: { ar: "🟢 مسالم وشديد الوفاء", en: "🟢 Peaceful & Exceptionally Loyal" },
    abilities: { ar: "الولادة من الرماد، دموع شافية من السموم، وحمل أوزان ضخمة", en: "Rebirth from ashes, healing tears & super lifting strength" },
    behavior: { ar: "شديد الإخلاص لمن يختاره، يغني ألحاناً ساحرة تبث الشجاعة", en: "Devoted companion, sings songs of bravery" },
    diet: { ar: "الأعشاب النادرة وحبات التوت وقطرات الندى", en: "Rare herbs, mountain berries & morning dew" },
    distinctiveInfo: { ar: "ريش ذيله القرمزي والذهبي يشكل أقوى أنوية العصي السحرية", en: "Tail feathers core the most formidable wands" },
    fact: { ar: "طائر سحري نادر بلون قرمزي وذهبي يستطيع الاحتراق ثم يولد من رماده، وتُعرف دموعه بقدرة فائقة على شفاء الجروح المستعصية.", en: "A majestic crimson-and-gold bird reborn from its own ash; its tears can heal fatal injuries and poisonings." },
    personality: { ar: "مخلص، عتيق، ويختار من يثق به.", en: "Ancient, loyal, and selective in its trust." },
    dialogue: { ar: "«كل رمادٍ بداية تنتظر اسمها.»", en: "“Every ash waits for its next beginning.”" },
    voiceLine: { ar: "راقبي الريش؛ إنه يضيء حين تقترب لحظة التحول.", en: "Watch the feathers. They brighten just before change." },
    motion: { ar: "يرفرف ثم يترك شرارات هادئة قبل أن يعيد تشكل جناحيه.", en: "Beats its wings, scatters quiet sparks, then reforms its silhouette." },
  },
  hippogriff: {
    id: "hippogriff", gallery: "sky", model: "hippogriff", factSource: "https://www.harrypotter.com/fact-file/creatures/hippogriff",
    name: { ar: "الهيبوغريف", en: "HIPPOGRIFF" }, latinLabel: "Proud sky mount",
    classification: { ar: "وحش هجين نبيل (XXX)", en: "Noble Hybrid Beast (XXX)" },
    habitat: { ar: "المرتفعات والمراعي الجبلية والغابات", en: "Highlands, Mountains & Open Forests" },
    dangerLevel: { ar: "🟠 متوسط (شديد الحساسية والاعتزاز)", en: "🟠 Medium (Fiercely Proud & Touchy)" },
    abilities: { ar: "طيران قوي، مخالب صلبة وفتاكة، وسرعة انقضاض مذهلة", en: "Powerful flight, razor steel talons & diving speed" },
    behavior: { ar: "فخور للغاية؛ يتطلب انحناءة احترام متبادلة قبل أي اقتراب", en: "Proud; demands a reciprocal bow before interaction" },
    diet: { ar: "القوارض والطيور والحشرات الكبيرة والثدييات", en: "Small mammals, birds, fish & large insects" },
    distinctiveInfo: { ar: "نصفه الأمامي نسر عملاق ونصفه الخلفي حصان أصيل", en: "Front half giant eagle, hindquarters of a horse" },
    fact: { ar: "نصفه نسر ونصفه حصان؛ مخلوق فخور يطلب انحناءة احترام قبل الاقتراب منه، وقد يسمح بالطيران على ظهره لمن ينال ثقته.", en: "Half eagle and half horse, a proud beast that demands respect. Riding it requires unwavering trust and etiquette." },
    personality: { ar: "نبيل، حساس للإهانة، ويكافئ الاحترام.", en: "Noble, easily offended, and responsive to respect." },
    dialogue: { ar: "«انحني أولًا… ثم نتحدث عن الرحلة.»", en: "“Bow first. Then we may speak of flight.”" },
    voiceLine: { ar: "الإتيكيت هنا جزء من السلامة، لا مجرد طقس.", en: "Etiquette here is safety, not ceremony." },
    motion: { ar: "يرفع جناحيه ويؤدي انحناءة قصيرة قبل أن يدور.", en: "Raises its wings, offers a short bow, and wheels in place." },
  },
  thestral: {
    id: "thestral", gallery: "sky", model: "thestral", factSource: "https://www.harrypotter.com/fact-file/creatures/thestral",
    name: { ar: "الثيسترال", en: "THESTRAL" }, latinLabel: "Witnessed-wing horse",
    classification: { ar: "حصان مجنح طيفي (XXXX)", en: "Skeletal Winged Horse (XXXX)" },
    habitat: { ar: "الغابات المظلمة والمحميات المعزولة", en: "Dark Forests & Secluded Sanctuaries" },
    dangerLevel: { ar: "🟠 متوسط (مسالم ومدافع شرس)", en: "🟠 Medium (Gentle & Fiercely Defensive)" },
    abilities: { ar: "حاسة توجيه جغرافية خارقة وسرعة طيران لا تضاهى", en: "Flawless supernatural navigation & swift flight" },
    behavior: { ar: "هادئ، صامت، مخلص لأقصى درجة، ولا يخشى الظلال", en: "Calm, silent, exceptionally loyal and nocturnal" },
    diet: { ar: "اللحوم النيئة والفرائس الطازجة", en: "Raw meat, birds & fresh prey" },
    distinctiveInfo: { ar: "لا يراه إلا من عاين الموت وفهم معناه بوجدانه", en: "Visible only to those who have witnessed and processed death" },
    fact: { ar: "حصان مجنح ذو هيئة عظمية وأجنحة جلدية كخفاش؛ لا يراه إلا من شهد الموت، ويمتلك بوصلة فطرية تقوده لأي مكان في العالم.", en: "A skeletal winged horse with bat-like wings; invisible to most, yet one of the gentlest and most loyal navigators in existence." },
    personality: { ar: "صامت، مخلص، ولا يخاف من الظلال.", en: "Silent, loyal, and unafraid of shadow." },
    dialogue: { ar: "«ما رأيتِه لا يلزم أن يطفئ الضوء.»", en: "“What you have seen does not have to extinguish the light.”" },
    voiceLine: { ar: "لا تخلطي بين الغموض والخطر؛ بعض المخلوقات تقود الطريق فقط.", en: "Do not mistake mystery for danger. Some creatures simply lead the way." },
    motion: { ar: "يمد جناحيه ثم يطفو لحظة قبل أن يعود للأرض.", en: "Extends its wings and hovers for a moment before settling." },
  },
  occamy: {
    id: "occamy", gallery: "sky", model: "occamy", factSource: "https://www.harrypotter.com/fact-file/creatures/occamy",
    name: { ar: "أوكامي", en: "OCCAMY" }, latinLabel: "Winged serpent",
    classification: { ar: "أفعى مجنحة ريشية (XXXX)", en: "Feathered Winged Serpent (XXXX)" },
    habitat: { ar: "الهند وجنوب شرق آسيا", en: "India & Southeast Asia" },
    dangerLevel: { ar: "🔴 شديد (عدائي دفاعاً عن بيضه)", en: "🔴 High (Fiercely Aggressive to Intruders)" },
    abilities: { ar: "التمدد والتقلص التلقائي لملء أي حيز أو إناء", en: "Choranaptyxic (expands or shrinks to fill any volume)" },
    behavior: { ar: "شديد الحراسة لبيضه الفضي ويهاجم أي مقترب", en: "Guards its pure silver eggs with lethal ferocity" },
    diet: { ar: "الفئران والطيور الصغيرة والحشرات والضفادع", en: "Mice, small birds, insects & frogs" },
    distinctiveInfo: { ar: "قشور بيضه تتكون من أنقى أنواع الفضة الخالصة باهظة الثمن", en: "Eggshells made of pure, heavy, precious silver" },
    fact: { ar: "مخلوق مكسوّ بالريش الأزرق والبنفسجي ذو جسم أفعواني؛ يمتلك قدرة سحرية تجعله يكبر أو يصغر ليملأ أي مساحة يوضع فيها.", en: "A serpentine winged beast covered in iridescent feathers, capable of shrinking to fit a teapot or growing to fill an entire hall." },
    personality: { ar: "متكيف، يقظ، وحارس لعشه.", en: "Adaptable, watchful, and protective of its nest." },
    dialogue: { ar: "«المساحة تتسع لمن يعرف كيف يملأها.»", en: "“Space yields to those who know how to expand.”" },
    voiceLine: { ar: "احترس من بريق الفضة في الأعالي.", en: "Beware the silver gleam in the heights." },
    motion: { ar: "تلتف الأفعى في حلقات انسيابية وتفرد جناحيها.", en: "Coils smoothly and flares feather-wings." },
    clue: "parseltongue-seal",
  },
  merperson: {
    id: "merperson", gallery: "water", model: "merperson", factSource: "https://www.harrypotter.com/fact-file/creatures/merperson",
    name: { ar: "شعب الماء", en: "MERPERSON" }, latinLabel: "Lake envoy",
    classification: { ar: "كائن مائي عاقل ومستقل (XXXX)", en: "Sentient Water Being (XXXX)" },
    habitat: { ar: "أعماق البحيرات العذبة والبحار الباردة", en: "Deep Lakes & Cold Open Oceans" },
    dangerLevel: { ar: "🟠 متوسط (مدافع عن مملكته)", en: "🟠 Medium (Territorial Defenders)" },
    abilities: { ar: "تنفس تحت الماء، لغة الميرميش، وترويض وحوش الأعماق", en: "Water breathing, Mermish language & aquatic beast mastery" },
    behavior: { ar: "معتز بحضارته، موسيقي، وحذر في عقد المعاهدات مع السحرة", en: "Proud, musical, cautious with alliances" },
    diet: { ar: "الأسماك والطحالب وثمار البحر", en: "Fish, algae & marine harvest" },
    distinctiveInfo: { ar: "أصواتهم فوق الماء حادة وصارخة وتتحول لألحان ساحرة تحت السطح", en: "Their voices screech above air but sing harmoniously underwater" },
    fact: { ar: "حضارة مائية عريقة تعيش في بحيرة هوغوورتس العميقة وبحار العالم؛ لهم مجتمعات منظمة ولغتهم الخاصة «الميرميش».", en: "An ancient aquatic civilization living in structured deep colonies, famous for their haunting underwater chorus and pride." },
    personality: { ar: "اعتزازي، إقليمي، ويعقد العهود بحذر.", en: "Proud, territorial, and cautious with promises." },
    dialogue: { ar: "«الأعماق لا تُعطي أسرارها لمن يصرخ.»", en: "“The deep does not grant secrets to those who shout.”" },
    voiceLine: { ar: "هذا السجل يصف المستعمرة، لا يدّعي امتلاك قصتها.", en: "This record observes the colony; it does not claim to own its story." },
    motion: { ar: "يسبح في دائرة واسعة ويترك تموجات لامعة.", en: "Swims in a slow orbit, leaving bright ripples." },
  },
  grindylow: {
    id: "grindylow", gallery: "water", model: "grindylow", factSource: "https://www.harrypotter.com/fact-file/creatures/grindylow",
    name: { ar: "الغرينديلو", en: "GRINDYLOW" }, latinLabel: "Dark-water demon",
    classification: { ar: "شيطان مائي مظلم (XX)", en: "Dark Water Demon (XX)" },
    habitat: { ar: "أعشاب البرك وغابات الطحالب والبحيرات الراكدة", en: "Weed Beds, Swamps & Murky Lakes" },
    dangerLevel: { ar: "🟠 متوسط (عدائي تجاه السباحين)", en: "🟠 Medium (Hostile to Swimmers)" },
    abilities: { ar: "قبضة أصابع قوية وخانقة، وقدرة على السباحة السريعة بين الطحالب", en: "Tenacious finger grip & ambush through weed beds" },
    behavior: { ar: "شديد الشراسة؛ يتربص بالسباحين ويسحبهم نحو قاع الماء الموحل", en: "Aggressive ambusher; drags victims underwater" },
    diet: { ar: "الأسماك الصغيرة والمحار والديدان المائية", en: "Small fish, crustaceans & water worms" },
    distinctiveInfo: { ar: "أصابعه الطويلة قوية في الإمساك لكنها هشة وسريعة الكسر للتخلص منه", en: "Long fingers grip tightly but are brittle and snap under pressure" },
    fact: { ar: "شيطان مائي ذو بشرة خضراء شاحبة وقرون صغيرة وأسنان خضراء حادة؛ يتربص بين الطحالب وكسر أصابعه هو السبيل للإفلات منه.", en: "A horned, sickly green water demon hiding in weed beds. Breaking its brittle fingers releases its strangling grip." },
    personality: { ar: "متقلب، شرس، ويستجيب للحركة السريعة.", en: "Skittish, fierce, and reactive to sudden movement." },
    dialogue: { ar: "«لا تتركي يدك قرب الزجاج طويلًا.»", en: "“Do not leave your hand near the glass for long.”" },
    voiceLine: { ar: "يُرجى الحفاظ على مسافة من حافة الحوض.", en: "Please keep clear of the tank edge." },
    motion: { ar: "يطفو فجأة ثم يختفي في ظل الماء.", en: "Surges forward, then vanishes into the water shadow." },
  },
  kelpie: {
    id: "kelpie", gallery: "water", model: "kelpie", factSource: "https://www.harrypotter.com/fact-file/creatures/kelpie",
    name: { ar: "الكيلبي", en: "KELPIE" }, latinLabel: "Shape-shifting water horse",
    classification: { ar: "شيطان مائي متحول (XXXX)", en: "Shape-shifting Water Demon (XXXX)" },
    habitat: { ar: "أنهار وبحيرات بريطانيا وإيرلندا العميقة", en: "Lochs & Deep Rivers of Britain" },
    dangerLevel: { ar: "🔴 شديد الخطورة ومميت", en: "🔴 High (Lethal Predator)" },
    abilities: { ar: "التحول الشكلي الكامل وإفراز مادة صمغية لاصقة على ظهره", en: "Total metamorphosis & powerful adhesive skin" },
    behavior: { ar: "ماكر ومفترس؛ يغري الضحايا بركوب ظهره ثم يغطس لإغراقهم", en: "Deceitful; lures unsuspecting riders to drown them" },
    diet: { ar: "اللحوم والفرائس الحية والأسماك الكبيرة", en: "Living prey, large fish and meat" },
    distinctiveInfo: { ar: "وحش بحيرة «لوخ نيس» الشهير هو أضخم كيلبي مسجل في التاريخ", en: "The Loch Ness monster is the world's most famous Kelpie" },
    fact: { ar: "روح مائية متبدلة الهيئة، تظهر غالبًا كحصان رشيق لتغري العابرين بركوبه، ثم تلصقهم بجلدها وتغطس بهم إلى القاع.", en: "A shape-shifting water spirit often disguised as a beautiful horse, trapping riders with adhesive skin before plunging into the depths." },
    personality: { ar: "مغوٍ، سريع التبدل، ولا يحب القيود.", en: "Alluring, quick to change, and hostile to restraint." },
    dialogue: { ar: "«هل تثقين بما يبدو هادئًا على السطح؟»", en: "“Do you trust what looks calm on the surface?”" },
    voiceLine: { ar: "لا تتبعي الصورة الأولى؛ الماء يختبر الانتباه.", en: "Do not follow the first shape you see. Water tests attention." },
    motion: { ar: "يتحول خط ظهره بين تموج حصان وموجة ملتفة.", en: "Its silhouette shifts between a horse's back and a curling wave." },
    clue: "basilisk-reflection",
  },
  selkie: {
    id: "selkie", gallery: "water", model: "selkie", factSource: "https://www.harrypotter.com/fact-file/creatures/merperson",
    name: { ar: "السيلكي", en: "SELKIE" }, latinLabel: "Scottish merperson",
    classification: { ar: "شعب الماء الاسكتلندي (XXXX)", en: "Scottish Merfolk (XXXX)" },
    habitat: { ar: "البحيرات الاسكتلندية والمياه الباردة", en: "Deep Scottish Lochs & Sea Inlets" },
    dangerLevel: { ar: "🟢 مسالم ومحايد", en: "🟢 Peaceful & Cautious" },
    abilities: { ar: "ألحان بحرية ساحرة تكشف أسرار الماضي وسباحة سريعة", en: "Haunting harmonic melodies & rapid diving" },
    behavior: { ar: "حارس صامت للأعماق، يراقب الغرباء ويبتعد عن التدخلات", en: "Silent observer and ancient lake guardian" },
    diet: { ar: "الأسماك والقشريات والرخويات الطازجة", en: "Fish, fresh crustaceans & molluscs" },
    distinctiveInfo: { ar: "تغني ألحاناً تكشف ألغازاً خفية في سجلات المتحف القديمة", en: "Sings ancient harmonies revealing hidden museum clues" },
    fact: { ar: "السيلكي إحدى صور شعوب الماء في التقاليد الاسكتلندية؛ تتميز بهيئتها الوقورة وكونها صوت الحراسة لأعماق البحيرة.", en: "A noble Scottish breed of merpeople whose submerged voices preserve the deepest historical secrets of the waters." },
    personality: { ar: "غامض، مراقب، ويحب الألحان البعيدة.", en: "Mysterious, observant, and drawn to distant songs." },
    dialogue: { ar: "«كل بحيرة تتذكر الاسم الذي نطقتِ به تحتها.»", en: "“Every lake remembers the name you spoke beneath it.”" },
    voiceLine: { ar: "تتبعي النغمة الهادئة؛ إنها تقود إلى سجلٍ قديم.", en: "Follow the quiet melody. It leads to an older record." },
    motion: { ar: "يدور بخفة ويترك خلفه حلقة من فقاعات فضية.", en: "Turns lightly, leaving a ring of silver bubbles." },
  },
  dragon: {
    id: "dragon", gallery: "dangerous", model: "dragon", factSource: "https://www.harrypotter.com/fact-file/creatures/dragon",
    name: { ar: "التنين", en: "DRAGON" }, latinLabel: "High-risk firebreather",
    classification: { ar: "وحش ناري فتاك (XXXXX)", en: "Lethal Apex Firebreather (XXXXX)" },
    habitat: { ar: "قمم الجبال الصخرية والمحميات الدولية المنيعة", en: "Craggy Mountain Ranges & Sanctuaries" },
    dangerLevel: { ar: "☠️ شديد الخطورة ومميت", en: "☠️ Ultimate Lethal Danger" },
    abilities: { ar: "أنفاس نارية تذيب المعادن، جلد مدرع ضد التعاويذ، ومخالب ساحقة", en: "Steel-melting breath, spell-resistant scale armour & talons" },
    behavior: { ar: "شديد الشراسة والإقليمية، يهاجم فوراً دون سابق إنذار", en: "Apex territorial predator; attacks on sight" },
    diet: { ar: "الماشية والأغنام والفرائس الكبيرة واللحوم", en: "Cattle, sheep, large game & meat" },
    distinctiveInfo: { ar: "يتطلب ترويضه وضبطه فريقاً كاملاً من السحرة المدربين المتخصصين", en: "Requires an entire warded squad of dragonologists to handle" },
    fact: { ar: "تنين هائل محاط بحواجز سحرية؛ تختلف السلالات لكن الأنفاس الحارقة والجلد المنيع يجعلان أي اقتراب منه مخاطرة قصوى.", en: "A colossal warded firebreather; impenetrable scales and incandescent flame make every encounter life-threatening." },
    personality: { ar: "مهيب، إقليمي، ويستجيب لحرارة المكان.", en: "Imposing, territorial, and responsive to heat." },
    dialogue: { ar: "«من يقيسني بالأمتار لم يسمع هديري بعد.»", en: "“Those who measure me in metres have not heard my roar.”" },
    voiceLine: { ar: "تحذير احتواء: لا تضعي يدك على الدرابزين النحاسي.", en: "Containment warning: do not touch the brass rail." },
    motion: { ar: "يتنفس وهجًا خافتًا ويخفق جناحه ببطء.", en: "Breathes a low ember glow and beats one wing slowly." },
  },
  chimaera: {
    id: "chimaera", gallery: "dangerous", model: "chimaera", factSource: "https://harrypotter.fandom.com/wiki/Chimaera",
    name: { ar: "الكيميرا", en: "CHIMAERA" }, latinLabel: "Threefold Greek beast",
    classification: { ar: "وحش هجين نادر وفتاك (XXXXX)", en: "Rare Lethal Hybrid (XXXXX)" },
    habitat: { ar: "كهوف الجبال اليونانية الوعرة", en: "Greek Mountain Caves & Rugged Canyons" },
    dangerLevel: { ar: "☠️ شديد الخطورة وفتاك", en: "☠️ Extremely Dangerous & Vicious" },
    abilities: { ar: "رأس أسد قاذف للهب، جسد ماعز، وذيل تنين أو عقرب سام", en: "Fire-breathing lion head, agile goat body & venomous tail" },
    behavior: { ar: "دموي، سريع الغضب، ولا يتردد في افتراس أي متسلل", en: "Bloodthirsty, volatile, attacks relentlessly" },
    diet: { ar: "اللحوم الطازجة والفرائس الحية الكبيرة", en: "Fresh meat and large wild prey" },
    distinctiveInfo: { ar: "لم يسجل التاريخ سوى ساحر واحد استطاع قتل كيميرا والنجاة بحياته", en: "Only a single wizard in recorded history survived slaying a Chimaera" },
    fact: { ar: "وحش هجين يوناني فتاك ذو ثلاثة أصول؛ يوضع داخل حجرة صخرية محصنة بثلاث طبقات من الدروع السحرية لخطورته.", en: "A vicious Greek hybrid with a lion's head, goat's body, and serpent's venomous tail, kept behind threefold wards." },
    personality: { ar: "متقلب، إقليمي، ولا يُقرأ من ظل واحد.", en: "Volatile, territorial, and never read from a single shadow." },
    dialogue: { ar: "«لا تظني أن الصدى يجيب بصوت واحد.»", en: "“Do not expect the echo to answer in only one voice.”" },
    voiceLine: { ar: "سجل الاحتواء: راقبي الدخان، لا الفتحة الصخرية.", en: "Containment record: watch the smoke, not the rock aperture." },
    motion: { ar: "يتحول الدخان بين ثلاثة ظلال ثم يهدأ خلف الحاجز.", en: "Smoke changes between three shadows, then settles behind the ward." },
  },
  dementor: {
    id: "dementor", gallery: "dangerous", model: "dementor", factSource: "https://www.harrypotter.com/fact-file/creatures/dementor",
    name: { ar: "الديمينتور", en: "DEMENTOR" }, latinLabel: "Wraithlike dark presence",
    classification: { ar: "كائن طيفي ظلامي فتاك", en: "Soul-Draining Dark Entity" },
    habitat: { ar: "الأماكن المهجورة المظلمة وسجن أزكابان", en: "Dark Ruins, Desolate Mist & Azkaban" },
    dangerLevel: { ar: "☠️ شديد الفتك بالنفوس والبهجة", en: "☠️ Lethal Soul-Drainer" },
    abilities: { ar: "تجريد العقل من الأمل، تجميد المحيط، وقبلة امتصاص الروح", en: "Drains joy, induces freezing despair & delivers Dementor's Kiss" },
    behavior: { ar: "ينجذب للتعاسة واليأس؛ لا يمكن صده إلا بتعويذة الباترونوس", en: "Feeds on human happiness; repelled only by a Patronus Charm" },
    diet: { ar: "المشاعر الإيجابية والذكريات السعيدة والأرواح", en: "Positive human emotions, happy memories & souls" },
    distinctiveInfo: { ar: "كائن أعمى عديم العيون يستشعر ضحاياه عبر موجات مشاعرهم", en: "Blind eyeless wraith sensing victims through emotional vibrations" },
    fact: { ar: "كائن ظلامي شبيه بالطيف يرتدي عباءة سوداء؛ يمتص السعادة ويجعل المكان باردًا كالموت، ويحفظ في ممر معزول بالضوء.", en: "A cloaked dark wraith that consumes all joy and warmth from the air, leaving only cold despair. Contained behind powerful light runes." },
    personality: { ar: "صامت، بارد، ويستجيب لضعف الضوء.", en: "Silent, cold, and responsive to fading light." },
    dialogue: { ar: "«لا شيء هنا سوى الصمت الذي تركتِه.»", en: "“There is nothing here but the silence you left behind.”" },
    voiceLine: { ar: "ابقَي قرب ضوء الحاجز؛ البرودة جزء من سجل الاحتواء.", en: "Remain near the ward light; the cold is part of the containment record." },
    motion: { ar: "يمر ظل طويل في الضباب ثم يذوب خارج نطاق الضوء.", en: "A tall shadow passes through the mist, then dissolves outside the light." },
    clue: "basilisk-gaze",
  },
  manticore: {
    id: "manticore", gallery: "dangerous", model: "manticore", factSource: "https://www.harrypotter.com/features/the-creatures-we-met-in-the-secrets-of-dumbledore",
    name: { ar: "المانتيكور", en: "MANTICORE" }, latinLabel: "Scorpion-tailed predator",
    classification: { ar: "وحش أسطوري هجين فتاك (XXXXX)", en: "Legendary Lethal Predator (XXXXX)" },
    habitat: { ar: "صحاري وجبال اليونان وآسيا الوعرة", en: "Deserts & Mountain Caves of Greece & Asia" },
    dangerLevel: { ar: "☠️ فتاك لا يُقهر", en: "☠️ Indomitable Lethal Threat" },
    abilities: { ar: "جلد منيع يصد كل التعاويذ وسم ذيل عقرب يقتل فوراً", en: "Spell-impervious hide & instantly fatal scorpion stinger" },
    behavior: { ar: "يدندن بنغمة ناعمة أثناء التهام ضحاياه، وشديد المكر", en: "Croons a soft melodic tune while devouring prey" },
    diet: { ar: "اللحوم الطازجة والفرائس الكبيرة والبشر", en: "Fresh raw meat, large mammals & humans" },
    distinctiveInfo: { ar: "رأس إنسان ملتحٍ وجسد أسد أحمر وأجنحة خفاش وذيل عقرب سام", en: "Human face, crimson lion torso & deadly scorpion tail" },
    fact: { ar: "وحش يوناني شديد الخطورة يجمع بين جسد الأسد ورأس الإنسان وذيل العقرب السام؛ جلده يصد التعاويذ ويوضع خلف عوازل فولاذية.", en: "A terrifying predator with a lion's body, human face, and stinger tail that kills instantly; its hide deflects nearly all offensive spells." },
    personality: { ar: "مفترس، ساخر، ولا ينسى الإهانة.", en: "Predatory, mocking, and slow to forgive insult." },
    dialogue: { ar: "«الابتسامة ليست دعوة للاقتراب.»", en: "“A smile is not an invitation to approach.”" },
    voiceLine: { ar: "راقبي الذيل، لا الوجه؛ الخطر لا يعلن عن نفسه دائمًا.", en: "Watch the tail, not the face. Danger does not always announce itself." },
    motion: { ar: "يخفق الذيل ثم يدور الجسم في حلقة حراسة.", en: "Its tail flicks as the body circles its containment mark." },
  },
  basilisk: {
    id: "basilisk", gallery: "dangerous", model: "basilisk", factSource: "https://www.harrypotter.com/fact-file/creatures/basilisk",
    name: { ar: "البازيليسك", en: "BASILISK" }, latinLabel: "King of serpents",
    classification: { ar: "ملك الأفاعي (XXXXX)", en: "King of Serpents (XXXXX)" },
    habitat: { ar: "حجرات الأسرار والأنفاق العميقة المظلمة", en: "Chamber of Secrets & Deep Ancient Crypts" },
    dangerLevel: { ar: "☠️ أخطر كائن مميت على وجه الأرض", en: "☠️ Apex Lethal Serpent" },
    abilities: { ar: "نظرة قاتلة فورية، سم يذيب الهوركروكسات، وحجم عملاق يصل لـ 50 قدماً", en: "Instant death gaze, Horcrux-destroying venom & 50ft scale" },
    behavior: { ar: "مفترس أسطوري لا يطيع سوى متحدثي لغة الثعابين (البارسلتونغ)", en: "Ancient apex predator obeying only Parselmouths" },
    diet: { ar: "الفقاريات الكبيرة وجميع الكائنات الحية", en: "Large vertebrates and all living creatures" },
    distinctiveInfo: { ar: "النظرة المباشرة في عينيه تقتل فوراً، والنظرة عبر انعكاس تحجر الجسد", en: "Direct gaze kills instantly; reflection petrifies into stone" },
    fact: { ar: "أفعى عملاقة تولد من بيضة دجاجة يحتضنها ضفدع؛ سمها من أفتك المواد السحرية ونظرتها المباشرة تقتل فورًا بينما الانعكاس يسبب التحجر.", en: "A giant serpent born from a chicken egg hatched beneath a toad. Its direct stare is fatal, while reflected sight turns the viewer to solid stone." },
    personality: { ar: "عتيق، قاتل، ولا يستجيب إلا للغة البارسلتونغ.", en: "Ancient, lethal, and responsive only to Parseltongue." },
    dialogue: { ar: "«الأعين التي لا تنحني… تنطفئ.»", en: "“The eyes that do not bow… go dark.”" },
    voiceLine: { ar: "سجل محظور: لا تنظري إلى المرآة طويلًا في هذا الممر.", en: "Restricted log: do not stare into the corridor mirror." },
    motion: { ar: "يزحف الجسد الأفعواني الضخم ببطء وترتفع القمة بتحدٍ.", en: "Its vast serpentine bulk slithers slowly as its crowned head rises." },
  },
};

export const basiliskMystery = {
  title: { ar: "لغز البازيليسك", en: "THE BASILISK MYSTERY" },
  intro: { ar: "ثلاثة أختام تحرس الجناح المحظور. اجمعي الدليل الأخير من سجل البازيليسك ثم اختاري الإجابات الصحيحة.", en: "Three seals guard the Restricted Wing. Collect the final clue from the Basilisk record, then choose the correct answers." },
  questions: [
    { ar: "ما السمة الفريدة التي تجعل البازيليسك شديد الخطورة؟", en: "What unique trait makes a Basilisk so dangerous?", options: [{ ar: "سمه فقط", en: "Its venom alone" }, { ar: "نظره المباشر", en: "Its direct gaze" }, { ar: "صوته", en: "Its voice" }], correct: 1 },
    { ar: "ما الذي قد يسبب التحجر بدل الموت؟", en: "What can cause Petrification rather than death?", options: [{ ar: "لمحة عبر انعكاس", en: "A glimpse through a reflection" }, { ar: "صوت همس", en: "A whispered sound" }, { ar: "لمس الحراشف", en: "Touching the scales" }], correct: 0 },
    { ar: "أي مخلوق يحبسه ختم منتصف الليل؟", en: "Which creature is held by the Midnight Seal?", options: [{ ar: "البازيليسك", en: "The Basilisk" }, { ar: "التنين", en: "The Dragon" }, { ar: "المانتيكور", en: "The Manticore" }], correct: 0 },
  ],
} as const;


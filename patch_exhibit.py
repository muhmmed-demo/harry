import sys

new_creature_exhibit = '''function CreatureExhibit({ language, ui, creatureId, audioSettings, onBack }: { language: Language; ui: (typeof museumText)[Language]; creatureId: CreatureId; audioSettings: AudioSettings; onBack: () => void }) {
  const creature = creatureRecords[creatureId];
  const gallery = galleryRecords.find((record) => record.id === creature.gallery)!;
  const [panelOpen, setPanelOpen] = useState(true);

  const clueLabels: Record<string, string> = language === "ar" ? {
    "basilisk-reflection": "الدليل الثالث: ما يحميك من النظرة ليس سيفًا، بل سطحٌ يعكس الحقيقة.",
    "basilisk-gaze": "دليل النظرة: الخطر يسبق اللمس.",
    "parseltongue-seal": "دليل اللسان القديم: أمر لا يسمعه الجميع."
  } : {
    "basilisk-reflection": "Third clue: what protects from the gaze is no sword, but a surface that reflects truth.",
    "basilisk-gaze": "Gaze clue: the danger comes before touch.",
    "parseltongue-seal": "Old-language seal: a command not everyone can hear."
  };

  const englishTitle = creature.name.en || creatureId.toUpperCase();

  return (
    <section className="creature-exhibit-cinematic" dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="exhibit-backdrop" style={{ backgroundImage: url() }} />
      
      {/* 3D Model Stage */}
      <div className="cinematic-model-stage">
        <CreatureModelCanvas creature={creature.model} accent={gallery.accent} />
      </div>

      {/* Top Right Scene Header */}
      <div className="cinematic-scene-header">
        <span className="scene-eyebrow">
          {language === "ar" ? عرض حي •  : LIVE EXHIBIT • }
        </span>
        <h2 className="scene-title">{creature.name[language]}</h2>
        <p className="scene-hint">
          {language === "ar" 
            ? "اسحبي على المخلوق للدوران • مرّري للتقريب" 
            : "Drag on the creature to rotate • Scroll to zoom"}
        </p>
      </div>

      {/* Scene Bottom Controls */}
      <div className="cinematic-bottom-controls">
        {!panelOpen && (
          <button className="gold-toggle-btn" onClick={() => setPanelOpen(true)}>
            📜 {language === "ar" ? "سجل المخلوق" : "Creature Record"}
          </button>
        )}
        <button 
          className="gold-action-btn"
          onClick={() => speakMuseumLine(audioSettings.voices, creature.voiceLine[language], language, creatureId)}
        >
          🔊 {language === "ar" ? "استمع لصوت المخلوق" : "Listen Voice"}
        </button>
        {creature.clue && (
          <button 
            className="gold-clue-btn"
            onClick={() => playClueAudio(audioSettings.voices, creatureId)}
          >
            🗝️ {language === "ar" ? "دليل سري" : "Secret Clue"}
          </button>
        )}
        <button className="gold-back-btn" onClick={onBack}>
          ← {language === "ar" ? "العودة للمعرض" : "Return to Gallery"}
        </button>
      </div>

      {/* Left Golden Parchment Card (Matches User Reference Image) */}
      {panelOpen && (
        <aside className="parchment-creature-card" role="dialog" aria-label={creature.name[language]}>
          <div className="parchment-top-bar">
            <button className="parchment-close-btn" onClick={() => setPanelOpen(false)} aria-label="Close">
              ✕
            </button>
            <span className="parchment-badge">
              {language === "ar" ? "سجل متحفي • عينة حية" : "MUSEUM ARCHIVE • LIVING SPECIMEN"}
            </span>
          </div>

          <div className="parchment-title-block">
            <h1 className="parchment-latin-title">{englishTitle}</h1>
            <span className="parchment-arabic-subtitle">
              {language === "ar" ? "سجل المخلوق" : "CREATURE RECORD"}
            </span>
          </div>

          <div className="parchment-data-rows">
            <div className="parchment-row">
              <span className="row-label">{language === "ar" ? "التصنيف" : "CLASSIFICATION"}</span>
              <strong className="row-value">{creature.classification[language]}</strong>
            </div>

            <div className="parchment-row">
              <span className="row-label">{language === "ar" ? "الموطن" : "HABITAT"}</span>
              <strong className="row-value">{creature.habitat[language]}</strong>
            </div>

            <div className="parchment-row">
              <span className="row-label">{language === "ar" ? "مستوى الخطورة" : "DANGER LEVEL"}</span>
              <strong className="row-value">{creature.dangerLevel[language]}</strong>
            </div>

            <div className="parchment-row">
              <span className="row-label">{language === "ar" ? "القدرات" : "ABILITIES"}</span>
              <strong className="row-value">{creature.abilities[language]}</strong>
            </div>

            <div className="parchment-row">
              <span className="row-label">{language === "ar" ? "السلوك" : "BEHAVIOR"}</span>
              <strong className="row-value">{creature.behavior[language]}</strong>
            </div>

            <div className="parchment-row">
              <span className="row-label">{language === "ar" ? "الغذاء" : "DIET"}</span>
              <strong className="row-value">{creature.diet[language]}</strong>
            </div>

            <div className="parchment-row">
              <span className="row-label">{language === "ar" ? "معلومة مميزة" : "DISTINCTIVE INFO"}</span>
              <strong className="row-value">{creature.distinctiveInfo[language]}</strong>
            </div>
          </div>

          {creature.dialogue[language] && (
            <div className="parchment-quote">
              <p>{creature.dialogue[language]}</p>
            </div>
          )}

          {creature.clue && (
            <div className="parchment-clue-box">
              <span>🗝️ {language === "ar" ? "دليل محفوظ" : "Preserved Clue"}</span>
              <p>{clueLabels[creature.clue]}</p>
            </div>
          )}

          <div className="parchment-footer-actions">
            <button 
              className="parchment-audio-btn"
              onClick={() => speakMuseumLine(audioSettings.voices, creature.voiceLine[language], language, creatureId)}
            >
              🔊 {ui.listen}
            </button>
            <a 
              href={creature.factSource} 
              target="_blank" 
              rel="noreferrer" 
              className="parchment-source-link"
            >
              {ui.readSource} ↗
            </a>
          </div>
        </aside>
      )}
    </section>
  );
}'''

with open('client/src/components/GameCanvas.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

if 'creature-parchment.css' not in content:
    content = 'import "@/creature-parchment.css";\n' + content

start_target = 'function CreatureExhibit({ language, ui, creatureId, audioSettings, onBack }'
end_target = '/** Restricted Wing design reminder:'

start_idx = content.find(start_target)
end_idx = content.find(end_target)

if start_idx != -1 and end_idx != -1:
    content = content[:start_idx] + new_creature_exhibit + "\n\n" + content[end_idx:]

with open('client/src/components/GameCanvas.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

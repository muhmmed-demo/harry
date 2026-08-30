import React, { useState, useRef } from "react";
import { artworkRecords, type ArtworkRecord } from "@/data/artworksData";
import { type CreatureId } from "@/data/museumData";
import "@/magizoologist-atelier.css";

type Props = {
  language: "ar" | "en";
  onBack: () => void;
  onInspectCreature?: (creatureId: CreatureId) => void;
};

export function MagizoologistAtelier({ language, onBack, onInspectCreature }: Props) {
  const [selectedWing, setSelectedWing] = useState<string>("all");
  const [activeArtwork, setActiveArtwork] = useState<ArtworkRecord | null>(null);
  const [isLumosOn, setIsLumosOn] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isZooming, setIsZooming] = useState(false);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const filteredArtworks = selectedWing === "all"
    ? artworkRecords
    : selectedWing === "stained_glass"
    ? artworkRecords.filter((a) => a.isStainedGlass)
    : artworkRecords.filter((a) => a.wing === selectedWing);

  const t = language === "ar" ? {
    eyebrow: "مرسم علماء الوحوش السحرية · ARTISTIC HANDS",
    title: "كراسة الرسام السحري",
    subtitle: "مقتنيات الأيدي المبدعة والاسكتشات الميدانية والزجاج المعشق لتوثيق كائنات عالم السحرة.",
    all: "كافة اللوحات",
    forest: "جناح الغابة",
    water: "جناح الماء",
    dangerous: "جناح الخطورة",
    stained: "الزجاج المعشق",
    inspect: "🔍 فحص بعدسة التكبير",
    view3D: "✦ مشاهدة المجسم 3D",
    close: "العودة للمعرض",
    magnifierHint: "حرك المؤشر فوق اللوحة لاستخدام عدسة التكبير السحرية",
    lumosToggle: "توهج الحبر السحري (لوموس)",
    mediumLabel: "التقنية والخامة:",
    wingLabel: "الجناح الأرشيفي:",
    notesLabel: "هوامش المستكشف:",
    returnHall: "العودة إلى بهو المتحف",
  } : {
    eyebrow: "MAGIZOOLOGIST'S ATELIER · ARTISTIC HANDS",
    title: "The Magizoologist's Sketchbook",
    subtitle: "Handcrafted field studies, graphite illustrations, and stained glass preserving magical beasts.",
    all: "ALL ARTWORKS",
    forest: "FOREST WING",
    water: "WATER WING",
    dangerous: "DANGEROUS WING",
    stained: "STAINED GLASS",
    inspect: "🔍 Inspect with Lens",
    view3D: "✦ View 3D Exhibit",
    close: "Back to Gallery",
    magnifierHint: "Hover over the artwork to engage the magical magnifying lens",
    lumosToggle: "Enchanted Lumos Glow",
    mediumLabel: "MEDIUM & TECHNIQUE:",
    wingLabel: "ARCHIVAL WING:",
    notesLabel: "FIELD JOURNAL NOTES:",
    returnHall: "RETURN TO HALL",
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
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

        {/* Filter Tabs */}
        <nav className="atelier-filter-nav" aria-label="Artwork categories">
          <button className={`atelier-filter-btn ${selectedWing === "all" ? "is-active" : ""}`} onClick={() => setSelectedWing("all")}>
            {t.all} ({artworkRecords.length})
          </button>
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
        {filteredArtworks.map((art) => (
          <article key={art.id} className={`gothic-art-frame ${art.isStainedGlass ? "is-stained-glass" : ""}`}>
            <div className="art-frame-inner">
              <div className="art-image-wrapper" onClick={() => setActiveArtwork(art)}>
                <img src={art.image} alt={art.title[language]} loading="lazy" />
                <div className="art-hover-overlay">
                  <span className="art-hover-lens-btn">🔍 {language === "ar" ? "تكبير اللوحة" : "Enlarge"}</span>
                </div>
                {art.isStainedGlass && <div className="stained-glass-radiance" />}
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
                  className={`atelier-magnifier-stage ${activeArtwork.isStainedGlass ? "is-stained-radiance" : ""} ${isLumosOn ? "is-lumos-active" : ""}`}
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
    </section>
  );
}

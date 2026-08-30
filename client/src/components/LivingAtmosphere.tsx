import React, { useState, useEffect } from "react";

/** Interactive bioluminescent water bubbles you can pop by hovering */
export function WaterLivingAtmosphere() {
  const [bubbles, setBubbles] = useState(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: 5 + Math.random() * 90,
      y: 10 + Math.random() * 80,
      size: 14 + Math.random() * 26,
      speed: 12 + Math.random() * 16,
      delay: Math.random() * 8,
      popped: false,
    }))
  );

  const popBubble = (id: number) => {
    setBubbles((prev) =>
      prev.map((b) => (b.id === id ? { ...b, popped: true } : b))
    );
    setTimeout(() => {
      setBubbles((prev) =>
        prev.map((b) =>
          b.id === id
            ? { ...b, popped: false, x: 5 + Math.random() * 90, y: 95 }
            : b
        )
      );
    }, 1200);
  };

  return (
    <div className="water-living-atmosphere" aria-hidden="true">
      {bubbles.map((b) => (
        <div
          key={b.id}
          className={`interactive-bubble ${b.popped ? "popped" : ""}`}
          style={{
            left: `${b.x}%`,
            bottom: `${b.y}%`,
            width: `${b.size}px`,
            height: `${b.size}px`,
            animationDuration: `${b.speed}s`,
            animationDelay: `-${b.delay}s`,
          }}
          onMouseEnter={() => popBubble(b.id)}
        >
          <span className="bubble-shine" />
        </div>
      ))}
      <style>{`
        .water-living-atmosphere {
          position: absolute;
          inset: 0;
          pointer-events: auto;
          overflow: hidden;
          z-index: 4;
        }
        .interactive-bubble {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, rgba(200, 240, 255, 0.45) 0%, rgba(80, 180, 210, 0.2) 60%, rgba(40, 120, 160, 0.6) 100%);
          box-shadow: 0 0 10px rgba(120, 220, 255, 0.4), inset 0 0 6px rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.35);
          cursor: pointer;
          transition: transform 0.15s ease, opacity 0.15s ease;
          animation: floatBubbleUp linear infinite;
        }
        .interactive-bubble:hover {
          transform: scale(1.25);
        }
        .interactive-bubble.popped {
          transform: scale(1.6);
          opacity: 0;
          pointer-events: none;
        }
        .bubble-shine {
          position: absolute;
          top: 18%;
          left: 22%;
          width: 25%;
          height: 25%;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.85);
          filter: blur(1px);
        }
        @keyframes floatBubbleUp {
          0% { transform: translateY(100px) translateX(0); opacity: 0; }
          10% { opacity: 0.85; }
          50% { transform: translateY(-50vh) translateX(15px); }
          90% { opacity: 0.85; }
          100% { transform: translateY(-105vh) translateX(-10px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

/** Soaring creature silhouettes crossing the sky clouds */
export function SkyLivingAtmosphere() {
  return (
    <div className="sky-living-atmosphere" aria-hidden="true">
      <div className="sky-flying-silhouette phoenix-silhouette">
        <svg viewBox="0 0 100 60" className="soaring-beast">
          <path
            d="M 50 30 Q 30 10 10 15 Q 25 35 48 32 Q 35 55 50 60 Q 65 55 52 32 Q 75 35 90 15 Q 70 10 50 30 Z"
            fill="currentColor"
          />
        </svg>
      </div>
      <div className="sky-flying-silhouette hippogriff-silhouette">
        <svg viewBox="0 0 120 70" className="soaring-beast">
          <path
            d="M 60 35 Q 35 5 5 12 Q 25 40 58 38 Q 45 65 60 70 Q 75 65 62 38 Q 95 40 115 12 Q 85 5 60 35 Z"
            fill="currentColor"
          />
        </svg>
      </div>
      <style>{`
        .sky-living-atmosphere {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 3;
        }
        .sky-flying-silhouette {
          position: absolute;
          opacity: 0.22;
          filter: blur(1.5px);
          color: #0c1829;
        }
        .phoenix-silhouette {
          top: 18%;
          left: -15%;
          width: 90px;
          animation: flyAcrossSky 28s ease-in-out infinite;
        }
        .hippogriff-silhouette {
          top: 38%;
          left: -20%;
          width: 120px;
          animation: flyAcrossSky 36s ease-in-out infinite;
          animation-delay: 14s;
        }
        .soaring-beast {
          width: 100%;
          height: auto;
          animation: wingFlap 2.4s ease-in-out infinite alternate;
        }
        @keyframes flyAcrossSky {
          0% { transform: translateX(0) translateY(0) scale(0.7); opacity: 0; }
          10% { opacity: 0.3; }
          50% { transform: translateX(65vw) translateY(-40px) scale(0.95); opacity: 0.35; }
          90% { opacity: 0.25; }
          100% { transform: translateX(120vw) translateY(20px) scale(1.1); opacity: 0; }
        }
        @keyframes wingFlap {
          0% { transform: scaleY(0.75) rotate(-2deg); }
          100% { transform: scaleY(1.15) rotate(2deg); }
        }
      `}</style>
    </div>
  );
}

/** Swirling embers and sparks for the dangerous wing */
export function DangerLivingAtmosphere() {
  return (
    <div className="danger-living-atmosphere" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          className="danger-ember"
          style={{
            left: `${Math.random() * 100}%`,
            animationDuration: `${3 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 3}s`,
            width: `${2 + Math.random() * 3.5}px`,
            height: `${2 + Math.random() * 3.5}px`,
          }}
        />
      ))}
      <style>{`
        .danger-living-atmosphere {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 3;
        }
        .danger-ember {
          position: absolute;
          bottom: -10px;
          border-radius: 50%;
          background: #ff5722;
          box-shadow: 0 0 8px #ff7043, 0 0 14px #ff9800;
          animation: floatEmberUp ease-out infinite;
        }
        @keyframes floatEmberUp {
          0% { transform: translateY(0) translateX(0) scale(1); opacity: 0; }
          20% { opacity: 0.9; }
          60% { transform: translateY(-50vh) translateX(${Math.random() > 0.5 ? "25px" : "-25px"}) scale(1.2); }
          100% { transform: translateY(-95vh) translateX(${Math.random() > 0.5 ? "-30px" : "30px"}) scale(0.2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

/** Glowing forest fireflies that softly pulse and drift */
export function ForestLivingAtmosphere() {
  return (
    <div className="forest-living-atmosphere" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="forest-firefly"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${20 + Math.random() * 60}%`,
            animationDuration: `${4 + Math.random() * 5}s`,
            animationDelay: `${Math.random() * 4}s`,
          }}
        />
      ))}
      <style>{`
        .forest-living-atmosphere {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
          z-index: 3;
        }
        .forest-firefly {
          position: absolute;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #b2ff59;
          box-shadow: 0 0 10px #76ff03, 0 0 20px #ccff90;
          animation: fireflyGlow ease-in-out infinite alternate;
        }
        @keyframes fireflyGlow {
          0% { transform: translateY(0) translateX(0) scale(0.6); opacity: 0.2; }
          50% { opacity: 0.95; transform: translateY(-20px) translateX(15px) scale(1.2); }
          100% { transform: translateY(10px) translateX(-15px) scale(0.8); opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}

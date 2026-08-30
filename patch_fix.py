import sys

with open('client/src/components/GameCanvas.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Remove the broken guideTrack inside MuseumIntroScreen
broken_guide = '''      {guideTrack && (
        <button 
          onClick={() => playGuideAudio(audioSettings.voices, guideTrack)} 
          style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, padding: '12px', background: '#d4af37', color: '#1a1a1a', border: '2px solid #fff', borderRadius: '50%', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.5)', width: '56px', height: '56px', fontSize: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title="Tour Guide / المرشد السياحي"
        >
          🎧
        </button>
      )}'''

content = content.replace(broken_guide, '')

# Add guideTrack computation and button properly in GameCanvas
old_main_end = '''    {overlay === "quiz" && <Overlay onClose={() => setOverlay(null)}><SequentialQuiz t={t} medal={medal} activeQuestion={activeQuestion} answer={answer} score={score} complete={quizComplete} visitorName={visitorName} onVisitorNameChange={setVisitorName} onAnswer={chooseAnswer} onContinue={continueChallenge} onRestart={startChallenge} onDownload={(tier, label, name) => downloadAchievementBadge({ tier, label, score, total: quizLength, language, name })} /></Overlay>}
  </main></div>;'''

guide_logic = '''
    {(() => {
      const getGuideTrack = () => {
        if (forestTravel === "wing") return "/sounds/guide_niffler_bowtruckle.m4a";
        if (waterTravel === "wing") return "/sounds/guide_merpeople_grindylow.m4a";
        if (skyTravel === "wing") return "/sounds/guide_hippogriff_thestral.m4a";
        if (dangerTravel === "wing") return "/sounds/guide_manticore.m4a";
        if (restrictedTravel === "wing" || restrictedTravel === "corridor") return "/sounds/guide_restricted_section.m4a";
        if (overlay === "audio" || overlay === "journal") return "/sounds/guide_buttons.m4a";
        if (overlay === "quiz") return "/sounds/guide_ending1.m4a";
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
    })()}'''

new_main_end = '''    {overlay === "quiz" && <Overlay onClose={() => setOverlay(null)}><SequentialQuiz t={t} medal={medal} activeQuestion={activeQuestion} answer={answer} score={score} complete={quizComplete} visitorName={visitorName} onVisitorNameChange={setVisitorName} onAnswer={chooseAnswer} onContinue={continueChallenge} onRestart={startChallenge} onDownload={(tier, label, name) => downloadAchievementBadge({ tier, label, score, total: quizLength, language, name })} /></Overlay>}''' + guide_logic + '''\n  </main></div>;'''

content = content.replace(old_main_end, new_main_end)

with open('client/src/components/GameCanvas.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

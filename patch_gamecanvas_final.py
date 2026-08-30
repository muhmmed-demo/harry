import sys

with open('client/src/components/GameCanvas.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

import_target = 'import { loadAudioSettings, playClockTick, playMuseumEffect, saveAudioSettings, setMuseumMusicTrack, speakMuseumLine, type AudioSettings, type MuseumMusicTrack } from "@/lib/museumAudio";'
import_replacement = 'import { loadAudioSettings, playClockTick, playMuseumEffect, saveAudioSettings, setMuseumMusicTrack, speakMuseumLine, playClueAudio, playGuideAudio, type AudioSettings, type MuseumMusicTrack } from "@/lib/museumAudio";'

content = content.replace(import_target, import_replacement)

# Update speakMuseumLine call in CreatureExhibit
speak_target = 'speakMuseumLine(audioSettings.voices, creature.voiceLine[language], language)'
speak_replacement = 'speakMuseumLine(audioSettings.voices, creature.voiceLine[language], language, creatureId)'
content = content.replace(speak_target, speak_replacement)

# Update Clue to include Listen button
clue_target = '{creature.clue && <div className="basilisk-clue"><span>🗝 {ui.clueFound}</span><p>{clueLabels[creature.clue]}</p></div>}'
clue_replacement = '{creature.clue && <div className="basilisk-clue"><span>🗝 {ui.clueFound} <button onClick={() => playClueAudio(audioSettings.voices, creatureId)} style={{ marginLeft: "10px", fontSize: "0.8em", background: "rgba(201,168,76,0.2)", border: "1px solid #c9a84c", color: "#c9a84c", padding: "2px 8px", cursor: "pointer" }}>{ui.listen}</button></span><p>{clueLabels[creature.clue]}</p></div>}'
content = content.replace(clue_target, clue_replacement)

# Add Tour Guide Floating Button
guide_code = '''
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
'''

guide_button = '''
      {guideTrack && (
        <button 
          onClick={() => playGuideAudio(audioSettings.voices, guideTrack)} 
          style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, padding: '12px', background: '#d4af37', color: '#1a1a1a', border: '2px solid #fff', borderRadius: '50%', cursor: 'pointer', boxShadow: '0 4px 15px rgba(0,0,0,0.5)', width: '56px', height: '56px', fontSize: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          title="Tour Guide / المرشد السياحي"
        >
          🎧
        </button>
      )}
'''

# Find return statement of GameCanvas
# In GameCanvas.tsx, the main component returns <main className="game-canvas"...> ... </main>
canvas_return_target = '  return <main className={game-canvas'
if canvas_return_target in content:
    # Inject getGuideTrack right before return
    idx = content.find(canvas_return_target)
    content = content[:idx] + guide_code + "\n" + content[idx:]

canvas_close_target = '</main>;\n}'
if canvas_close_target in content:
    content = content.replace(canvas_close_target, guide_button + '\n  </main>;\n}')

with open('client/src/components/GameCanvas.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

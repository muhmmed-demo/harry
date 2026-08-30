import sys

with open('client/src/data/museumData.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace CreatureRecord interface definition
old_interface = '''export type CreatureRecord = {
  id: CreatureId;
  gallery: GalleryId;
  model: CreatureId;
  factSource: string;
  name: Localized;
  latinLabel: string;
  fact: Localized;
  personality: Localized;
  dialogue: Localized;
  voiceLine: Localized;
  motion: Localized;
  clue?: "basilisk-reflection" | "basilisk-gaze" | "parseltongue-seal";
};'''

new_interface = '''export type CreatureRecord = {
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
};'''

content = content.replace(old_interface, new_interface)

with open('client/src/data/museumData.ts', 'w', encoding='utf-8') as f:
    f.write(content)

// Design philosophy: «قصر الظلال المتحفّي» — a crafted, explorable hall with restrained, living magic.
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Engine } from "@babylonjs/core/Engines/engine";
import { GlowLayer } from "@babylonjs/core/Layers/glowLayer";
import { HemisphericLight, PointLight, SpotLight } from "@babylonjs/core/Lights";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { Scene } from "@babylonjs/core/scene";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { KeyboardEventTypes } from "@babylonjs/core/Events/keyboardEvents";

const assets = {
  hero: "/images/entrance-hall-active.png",
  creature: "/images/forest-wing-threshold.png",
  station: "/images/entrance-hall-active.png",
} as const;

export type GameHandle = { scene: Scene; dispose: () => void };

const color = (hex: string) => Color3.FromHexString(hex);

function makeMaterial(scene: Scene, name: string, diffuse: string, emissive?: string) {
  const material = new StandardMaterial(name, scene);
  material.diffuseColor = color(diffuse);
  material.specularColor = color("#46311e");
  if (emissive) material.emissiveColor = color(emissive);
  return material;
}

class MuseumWorld {
  private elapsed = 0;
  private reveal = 0;
  private proximityClock = 0;
  private celebration = 0;
  private readonly lanterns: PointLight[] = [];
  private readonly motes: { node: TransformNode; base: Vector3; phase: number }[] = [];
  private hourHand?: TransformNode;
  private minuteHand?: TransformNode;
  private wingLeft?: TransformNode;
  private wingRight?: TransformNode;
  private curatorHead?: TransformNode;
  private stag?: TransformNode;
  private readonly stationPosition = new Vector3(-3.55, 1.2, -0.6);

  constructor(private readonly scene: Scene, private readonly camera: ArcRotateCamera) {
    this.buildHall();
    this.buildExhibits();
    this.buildStation();
    this.buildAtmosphere();
  }

  focusStation() {
    this.camera.alpha = -1.92;
    this.camera.beta = 1.22;
    this.camera.radius = 14.5;
    this.camera.target.copyFrom(this.stationPosition);
  }

  celebrate() {
    this.celebration = 4.4;
  }

  private addLantern(position: Vector3) {
    const brass = makeMaterial(this.scene, `brass-${position.x}-${position.z}`, "#805c2c", "#181008");
    const flame = makeMaterial(this.scene, `flame-${position.x}-${position.z}`, "#f2ba58", "#d98722");
    const cage = MeshBuilder.CreateCylinder(`lantern-cage-${position.x}`, { height: 0.9, diameter: 0.28, tessellation: 8 }, this.scene);
    cage.position = position;
    cage.material = brass;
    const candle = MeshBuilder.CreateSphere(`lantern-flame-${position.x}`, { diameter: 0.18, segments: 8 }, this.scene);
    candle.position = position.add(new Vector3(0, 0.18, 0));
    candle.material = flame;
    const light = new PointLight(`lantern-light-${position.x}`, position.add(new Vector3(0, 0.2, 0)), this.scene);
    light.diffuse = color("#e7a84c");
    light.intensity = 1.4;
    light.range = 8;
    this.lanterns.push(light);
  }

  private buildHall() {
    const stone = makeMaterial(this.scene, "aged-stone", "#29303a");
    const stoneAccent = makeMaterial(this.scene, "stone-accent", "#414955");
    const wood = makeMaterial(this.scene, "walnut", "#251512");
    const burgundy = makeMaterial(this.scene, "burgundy", "#3e1320");
    const gold = makeMaterial(this.scene, "antique-gold", "#946c32", "#0f0a03");
    const floor = MeshBuilder.CreateGround("polished-stone-floor", { width: 32, height: 30, subdivisions: 2 }, this.scene);
    floor.material = makeMaterial(this.scene, "floor", "#171c26");
    const runner = MeshBuilder.CreateBox("ceremonial-runner", { width: 6.1, height: 0.05, depth: 17.5 }, this.scene);
    runner.position = new Vector3(0, 0.03, 0.9);
    runner.material = burgundy;
    const runnerTrimLeft = MeshBuilder.CreateBox("runner-trim-left", { width: 0.09, height: 0.08, depth: 17.5 }, this.scene);
    runnerTrimLeft.position = new Vector3(-3.0, 0.06, 0.9); runnerTrimLeft.material = gold;
    const runnerTrimRight = runnerTrimLeft.clone("runner-trim-right");
    runnerTrimRight.position.x = 3.0;

    [-13.4, 13.4].forEach((x, index) => {
      const sideWall = MeshBuilder.CreateBox(`side-wall-${index}`, { width: 0.42, height: 11.8, depth: 22 }, this.scene);
      sideWall.position = new Vector3(x, 5.9, .2); sideWall.material = stone;
      [-5.5, 1.2, 5.9].forEach((z, frameIndex) => {
        const wallFrame = MeshBuilder.CreateBox(`side-frame-${index}-${frameIndex}`, { width: .16, height: 3.2, depth: 2.25 }, this.scene);
        wallFrame.position = new Vector3(x - Math.sign(x) * .27, 4.8, z); wallFrame.material = gold;
      });
    });

    const backWall = MeshBuilder.CreateBox("back-wall", { width: 27, height: 14, depth: 0.45 }, this.scene);
    backWall.position = new Vector3(0, 6.5, 8.7);
    backWall.material = stone;

    const heroPlane = MeshBuilder.CreatePlane("far-hall-illustration", { width: 25, height: 13.5 }, this.scene);
    heroPlane.position = new Vector3(0, 6.7, 8.4);
    const heroMaterial = new StandardMaterial("far-hall-art", this.scene);
    heroMaterial.diffuseTexture = new Texture(assets.hero, this.scene, true, false);
    heroMaterial.emissiveTexture = heroMaterial.diffuseTexture;
    heroMaterial.emissiveColor = color("#303946");
    heroMaterial.backFaceCulling = false;
    heroMaterial.disableLighting = false;
    heroPlane.material = heroMaterial;

    [-10, -5, 0, 5, 10].forEach((x, index) => {
      const column = MeshBuilder.CreateBox(`column-${index}`, { width: 0.84, height: 9.8, depth: 0.84 }, this.scene);
      column.position = new Vector3(x, 4.9, 5.5);
      column.material = stoneAccent;
      const cap = MeshBuilder.CreateBox(`column-cap-${index}`, { width: 1.18, height: 0.35, depth: 1.18 }, this.scene);
      cap.position = new Vector3(x, 9.65, 5.5);
      cap.material = stone;
      const base = MeshBuilder.CreateBox(`column-base-${index}`, { width: 1.22, height: 0.42, depth: 1.22 }, this.scene);
      base.position = new Vector3(x, 0.21, 5.5);
      base.material = stone;
    });

    [-11.4, 11.4].forEach((x, index) => {
      const foregroundColumn = MeshBuilder.CreateBox(`foreground-column-${index}`, { width: 1.15, height: 10.6, depth: 1.15 }, this.scene);
      foregroundColumn.position = new Vector3(x, 5.3, -3.1); foregroundColumn.material = stoneAccent;
      const foregroundBase = MeshBuilder.CreateBox(`foreground-base-${index}`, { width: 1.55, height: .46, depth: 1.55 }, this.scene);
      foregroundBase.position = new Vector3(x, .24, -3.1); foregroundBase.material = stone;
    });

    [-5, 0, 5].forEach((x, index) => {
      const arch = MeshBuilder.CreateTorus(`gothic-ring-${index}`, { diameter: 7.1, thickness: 0.26, tessellation: 36 }, this.scene);
      arch.rotation.x = Math.PI / 2;
      arch.scaling.y = 1.25;
      arch.position = new Vector3(x, 6.1, 5.32);
      arch.material = stoneAccent;
    });

    const ceiling = MeshBuilder.CreateBox("ceiling-shadow", { width: 28, height: 0.3, depth: 22 }, this.scene);
    ceiling.position = new Vector3(0, 11.25, 0);
    ceiling.material = stone;
    [-6.5, 0, 6.5].forEach((x, index) => {
      const beam = MeshBuilder.CreateBox(`ceiling-beam-${index}`, { width: 0.35, height: 0.34, depth: 20 }, this.scene);
      beam.position = new Vector3(x, 10.95, 0);
      beam.material = wood;
    });

    const door = MeshBuilder.CreateBox("ancient-door", { width: 4.1, height: 6.9, depth: 0.35 }, this.scene);
    door.position = new Vector3(0, 3.45, 8.12);
    door.material = wood;
    const doorFrame = MeshBuilder.CreateTorus("door-arch", { diameter: 4.3, thickness: 0.23, tessellation: 28 }, this.scene);
    doorFrame.rotation.x = Math.PI / 2;
    doorFrame.scaling.y = 1.5;
    doorFrame.position = new Vector3(0, 5.1, 7.9);
    doorFrame.material = gold;

    [-8.6, 8.6].forEach((x, index) => {
      const banner = MeshBuilder.CreatePlane(`burgundy-banner-${index}`, { width: 2.0, height: 4.4 }, this.scene);
      banner.position = new Vector3(x, 6.2, 7.9);
      banner.material = burgundy;
      const crest = MeshBuilder.CreateTorus(`banner-crest-${index}`, { diameter: 0.52, thickness: 0.09 }, this.scene);
      crest.rotation.x = Math.PI / 2;
      crest.position = new Vector3(x, 6.8, 7.72);
      crest.material = gold;
    });

    this.addLantern(new Vector3(-8.5, 5.7, 4.8));
    this.addLantern(new Vector3(-4.8, 5.1, 3.3));
    this.addLantern(new Vector3(4.8, 5.1, 3.3));
    this.addLantern(new Vector3(8.5, 5.7, 4.8));
    this.addLantern(new Vector3(-1.5, 7.6, 3.2));
    this.addLantern(new Vector3(1.5, 7.6, 3.2));
    this.addLantern(new Vector3(-11.1, 4.8, -2.8));
    this.addLantern(new Vector3(11.1, 4.8, -2.8));

    const clockFace = MeshBuilder.CreateDisc("museum-clock-face", { radius: 1.65, tessellation: 48 }, this.scene);
    clockFace.position = new Vector3(0, 9.15, 7.75);
    const clockMaterial = makeMaterial(this.scene, "clock-face", "#c9b078", "#4b3515");
    clockMaterial.backFaceCulling = false;
    clockFace.material = clockMaterial;
    const rim = MeshBuilder.CreateTorus("clock-brass-rim", { diameter: 3.45, thickness: 0.19, tessellation: 48 }, this.scene);
    rim.rotation.x = Math.PI / 2;
    rim.position = new Vector3(0, 9.15, 7.7);
    rim.material = gold;
    Array.from({ length: 12 }).forEach((_, index) => {
      const mark = MeshBuilder.CreateSphere(`clock-mark-${index}`, { diameter: .12, segments: 6 }, this.scene);
      const angle = (index / 12) * Math.PI * 2;
      mark.position = new Vector3(Math.sin(angle) * 1.36, 9.15 + Math.cos(angle) * 1.36, 7.58);
      mark.material = gold;
    });
    const clockLight = new PointLight("clock-lantern", new Vector3(0, 9.15, 6.85), this.scene);
    clockLight.diffuse = color("#d9a557"); clockLight.intensity = 2.35; clockLight.range = 9;
    const clockPivot = new TransformNode("clock-pivot", this.scene);
    clockPivot.position = new Vector3(0, 9.15, 7.54);
    this.minuteHand = new TransformNode("minute-hand", this.scene);
    this.minuteHand.parent = clockPivot;
    const minute = MeshBuilder.CreateBox("minute-hand-mesh", { width: 0.11, height: 1.08, depth: 0.1 }, this.scene);
    minute.position = new Vector3(0, 0.48, 0);
    minute.parent = this.minuteHand;
    minute.material = gold;
    this.hourHand = new TransformNode("hour-hand", this.scene);
    this.hourHand.parent = clockPivot;
    const hour = MeshBuilder.CreateBox("hour-hand-mesh", { width: 0.14, height: 0.74, depth: 0.11 }, this.scene);
    hour.position = new Vector3(0, 0.3, -0.02);
    hour.parent = this.hourHand;
    hour.material = gold;

    const sealArch = MeshBuilder.CreateTorus("museum-seal-arch", { diameter: .95, thickness: .1, tessellation: 24 }, this.scene);
    sealArch.rotation.x = Math.PI / 2; sealArch.scaling.y = 1.25; sealArch.position = new Vector3(-3.15, 6.64, 7.46); sealArch.material = gold;
    const sealEye = MeshBuilder.CreateSphere("museum-seal-eye", { diameterX: .43, diameterY: .19, diameterZ: .08, segments: 12 }, this.scene);
    sealEye.position = new Vector3(-3.15, 6.64, 7.38); sealEye.material = makeMaterial(this.scene, "museum-seal-eye-mat", "#17110b", "#4c3515");
    const sealPupil = MeshBuilder.CreateSphere("museum-seal-pupil", { diameter: .1, segments: 8 }, this.scene);
    sealPupil.position = new Vector3(-3.15, 6.64, 7.31); sealPupil.material = gold;
    const sealHand = MeshBuilder.CreateBox("museum-seal-clock-hand", { width: .06, height: .62, depth: .08 }, this.scene);
    sealHand.position = new Vector3(-3.03, 6.79, 7.3); sealHand.rotation.z = -.55; sealHand.material = gold;
  }

  private buildDisplayCase(name: string, position: Vector3, width: number, height: number) {
    const wood = makeMaterial(this.scene, `${name}-wood`, "#251512");
    const gold = makeMaterial(this.scene, `${name}-gold`, "#8e6530", "#110b04");
    const glass = new StandardMaterial(`${name}-glass`, this.scene);
    glass.diffuseColor = color("#5a7084"); glass.alpha = 0.18; glass.specularColor = color("#d9ecff");
    const base = MeshBuilder.CreateBox(`${name}-base`, { width, height: 0.65, depth: 1.45 }, this.scene);
    base.position = position.add(new Vector3(0, .33, 0)); base.material = wood;
    const top = MeshBuilder.CreateBox(`${name}-top`, { width, height: .25, depth: 1.45 }, this.scene);
    top.position = position.add(new Vector3(0, height, 0)); top.material = gold;
    const window = MeshBuilder.CreateBox(`${name}-glass`, { width: width - .16, height: height - .85, depth: 1.3 }, this.scene);
    window.position = position.add(new Vector3(0, height / 2 + .08, 0)); window.material = glass;
    return { base, window };
  }

  private buildExhibits() {
    const gold = makeMaterial(this.scene, "exhibit-gold", "#9b7132", "#130c04");
    const bone = makeMaterial(this.scene, "moon-stag", "#b3a9ae", "#1d1518");
    const bronze = makeMaterial(this.scene, "curator-bronze", "#5b584c", "#080805");
    const amethyst = makeMaterial(this.scene, "night-wing", "#4b396d", "#1d1030");

    this.buildDisplayCase("moon-stag-case", new Vector3(5.55, 0, 0.4), 4.8, 4.6);
    const stag = new TransformNode("moon-stag", this.scene);
    this.stag = stag;
    stag.position = new Vector3(5.55, 1.35, 0.4);
    const stagBody = MeshBuilder.CreateSphere("stag-body", { diameterX: 1.7, diameterY: 0.9, diameterZ: 0.65, segments: 16 }, this.scene);
    stagBody.parent = stag; stagBody.material = bone;
    const stagHead = MeshBuilder.CreateSphere("stag-head", { diameter: .58, segments: 12 }, this.scene);
    stagHead.position = new Vector3(.74, .42, 0); stagHead.parent = stag; stagHead.material = bone;
    [-.48, .48].forEach((x, index) => {
      const leg = MeshBuilder.CreateCylinder(`stag-leg-${index}`, { height: 1.15, diameter: .13, tessellation: 8 }, this.scene);
      leg.position = new Vector3(x, -.78, index % 2 === 0 ? -.19 : .19); leg.parent = stag; leg.material = bone;
    });
    [-.15, .15].forEach((x, index) => {
      const antler = MeshBuilder.CreateTorus(`antler-${index}`, { diameter: .56, thickness: .07, tessellation: 12 }, this.scene);
      antler.rotation.x = Math.PI / 2; antler.position = new Vector3(.88, .77, x); antler.parent = stag; antler.material = gold;
    });

    this.buildDisplayCase("night-wing-case", new Vector3(-7.25, 0, 0.5), 3.65, 4.4);
    const wingCreature = new TransformNode("night-wing", this.scene);
    wingCreature.position = new Vector3(-7.25, 2.4, 0.35);
    const torso = MeshBuilder.CreateSphere("night-wing-body", { diameter: .6, segments: 12 }, this.scene);
    torso.parent = wingCreature; torso.material = amethyst;
    this.wingLeft = new TransformNode("wing-left", this.scene); this.wingLeft.parent = wingCreature; this.wingLeft.position.x = -.28;
    const leftWing = MeshBuilder.CreatePlane("left-wing-mesh", { width: 1.15, height: .75 }, this.scene);
    leftWing.position.x = -.5; leftWing.parent = this.wingLeft; leftWing.material = amethyst;
    this.wingRight = new TransformNode("wing-right", this.scene); this.wingRight.parent = wingCreature; this.wingRight.position.x = .28;
    const rightWing = MeshBuilder.CreatePlane("right-wing-mesh", { width: 1.15, height: .75 }, this.scene);
    rightWing.position.x = .5; rightWing.parent = this.wingRight; rightWing.material = amethyst;

    const portrait = MeshBuilder.CreatePlane("creature-portrait", { width: 2.3, height: 3.0 }, this.scene);
    portrait.position = new Vector3(8.25, 3.1, 3.55);
    const portraitMat = new StandardMaterial("creature-portrait-mat", this.scene);
    portraitMat.diffuseTexture = new Texture(assets.creature, this.scene, true, false);
    portraitMat.emissiveColor = color("#1a1320");
    portraitMat.backFaceCulling = false;
    portrait.material = portraitMat;
    const portraitFrame = MeshBuilder.CreateTorus("creature-portrait-frame", { diameter: 2.55, thickness: .12, tessellation: 32 }, this.scene);
    portraitFrame.rotation.x = Math.PI / 2; portraitFrame.scaling.y = 1.28; portraitFrame.position = new Vector3(8.25, 3.1, 3.48); portraitFrame.material = gold;

    const curator = new TransformNode("bronze-curator", this.scene);
    curator.position = new Vector3(-.9, 1.55, 3.3);
    const robe = MeshBuilder.CreateCylinder("curator-robe", { height: 2.4, diameterTop: .75, diameterBottom: 1.2, tessellation: 10 }, this.scene);
    robe.parent = curator; robe.material = bronze;
    this.curatorHead = new TransformNode("curator-head", this.scene); this.curatorHead.parent = curator; this.curatorHead.position.y = 1.45;
    const head = MeshBuilder.CreateSphere("curator-head-mesh", { diameter: .54, segments: 12 }, this.scene);
    head.parent = this.curatorHead; head.material = bronze;
    const hat = MeshBuilder.CreateCylinder("curator-hat", { height: .5, diameterTop: .06, diameterBottom: .58, tessellation: 10 }, this.scene);
    hat.position.y = .42; hat.parent = this.curatorHead; hat.material = bronze;
  }

  private buildStation() {
    const wood = makeMaterial(this.scene, "station-walnut", "#321c15");
    const brass = makeMaterial(this.scene, "station-brass", "#a17334", "#171004");
    const amber = makeMaterial(this.scene, "station-amber", "#d69b42", "#a55517");
    const station = new TransformNode("knowledge-station", this.scene);
    station.position = this.stationPosition;
    const plinth = MeshBuilder.CreateCylinder("station-plinth", { height: 1.15, diameterTop: 1.8, diameterBottom: 2.35, tessellation: 8 }, this.scene);
    plinth.parent = station; plinth.material = wood;
    const desk = MeshBuilder.CreateBox("station-desk", { width: 3.35, height: .34, depth: 1.65 }, this.scene);
    desk.position.y = .83; desk.parent = station; desk.material = brass;
    const face = MeshBuilder.CreatePlane("station-face-art", { width: 2.55, height: 1.55 }, this.scene);
    face.position = new Vector3(0, .64, -.87); face.parent = station;
    const faceMat = new StandardMaterial("station-face-mat", this.scene);
    faceMat.diffuseTexture = new Texture(assets.station, this.scene, true, false);
    faceMat.emissiveTexture = faceMat.diffuseTexture;
    faceMat.emissiveColor = color("#4b301a");
    faceMat.backFaceCulling = false;
    face.material = faceMat;
    const crystal = MeshBuilder.CreatePolyhedron("station-crystal", { type: 1, size: .5 }, this.scene);
    crystal.position.y = 1.24; crystal.parent = station; crystal.material = amber;
    const stationLight = new PointLight("station-aura", this.stationPosition.add(new Vector3(0, 1.4, 0)), this.scene);
    stationLight.diffuse = color("#e9ad51"); stationLight.intensity = 1.4; stationLight.range = 7;
  }

  private buildAtmosphere() {
    const moteMat = makeMaterial(this.scene, "mote-gold", "#d9b467", "#806023");
    for (let index = 0; index < 42; index += 1) {
      const mote = MeshBuilder.CreateSphere(`mote-${index}`, { diameter: .035 + (index % 3) * .012, segments: 4 }, this.scene);
      const base = new Vector3(-11 + ((index * 17) % 220) / 10, 1.1 + ((index * 31) % 86) / 10, -5 + ((index * 13) % 115) / 10);
      mote.position = base; mote.material = moteMat;
      this.motes.push({ node: mote, base, phase: index * .71 });
    }
  }

  update(delta: number) {
    this.elapsed += delta;
    this.reveal = Math.min(1, this.reveal + delta / 4.5);
    const ease = 1 - Math.pow(1 - this.reveal, 3);
    if (this.reveal < 1) {
      this.camera.alpha = -1.0 - .53 * ease;
      this.camera.beta = 1.34 - .15 * ease;
      this.camera.radius = 25 - 7 * ease;
      this.camera.target.copyFromFloats(-.3 * ease, 3.2 - 1.7 * ease, 1.3 - 1.2 * ease);
    }
    if (this.minuteHand) this.minuteHand.rotation.z = -this.elapsed * .08;
    if (this.hourHand) this.hourHand.rotation.z = -this.elapsed * .017;
    if (this.wingLeft) this.wingLeft.rotation.z = .55 + Math.sin(this.elapsed * 3.1) * .48;
    if (this.wingRight) this.wingRight.rotation.z = -.55 - Math.sin(this.elapsed * 3.1) * .48;
    if (this.curatorHead) this.curatorHead.rotation.y = Math.sin(this.elapsed * .55) * .31;
    if (this.stag) { this.stag.position.y = 1.35 + Math.sin(this.elapsed * 1.1) * .075; this.stag.rotation.y = Math.sin(this.elapsed * .35) * .12; }
    this.lanterns.forEach((lantern, index) => { lantern.intensity = 1.25 + Math.sin(this.elapsed * (1.5 + index * .07) + index) * .23 + (this.celebration > 0 ? .7 : 0); });
    this.motes.forEach(({ node, base, phase }) => { node.position.y = base.y + Math.sin(this.elapsed * .8 + phase) * .24; node.position.x = base.x + Math.cos(this.elapsed * .55 + phase) * .12; });
    this.celebration = Math.max(0, this.celebration - delta);
    this.proximityClock += delta;
    if (this.proximityClock > .45) {
      this.proximityClock = 0;
      const nearby = this.reveal > .82 && Vector3.Distance(this.camera.target, this.stationPosition) < 10.5;
      window.dispatchEvent(new CustomEvent("museum:station-near", { detail: nearby }));
    }
  }
}

export async function createGameScene(engine: Engine, canvas: HTMLCanvasElement): Promise<GameHandle> {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(.025, .04, .07, 1);
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = .023;
  scene.fogColor = color("#0b101b");
  const camera = new ArcRotateCamera("visitor-camera", -1, 1.33, 25, new Vector3(0, 3.2, 1.3), scene);
  camera.lowerRadiusLimit = 10.5; camera.upperRadiusLimit = 28; camera.lowerBetaLimit = .86; camera.upperBetaLimit = 1.48; camera.wheelDeltaPercentage = .018;
  camera.attachControl(canvas, true);
  const sky = new HemisphericLight("night-ambient", new Vector3(0, 1, 0), scene);
  sky.diffuse = color("#687b9d"); sky.groundColor = color("#080a12"); sky.intensity = .38;
  const entrySpot = new SpotLight("entry-sky", new Vector3(0, 10, -5), new Vector3(0, -1, .55), Math.PI / 2.7, 2, scene);
  entrySpot.diffuse = color("#416384"); entrySpot.intensity = 1.15;
  const glow = new GlowLayer("lantern-bloom", scene, { blurKernelSize: 32 }); glow.intensity = .32;
  const world = new MuseumWorld(scene, camera);
  const keyObserver = scene.onKeyboardObservable.add((event) => {
    if (event.type !== KeyboardEventTypes.KEYDOWN) return;
    if (event.event.key === "ArrowLeft") camera.alpha -= .12;
    if (event.event.key === "ArrowRight") camera.alpha += .12;
    if (event.event.key === "ArrowUp") camera.radius = Math.max(camera.lowerRadiusLimit ?? 10, camera.radius - 1.1);
    if (event.event.key === "ArrowDown") camera.radius = Math.min(camera.upperRadiusLimit ?? 28, camera.radius + 1.1);
  });
  const onFocusStation = () => world.focusStation();
  const onCelebrate = () => world.celebrate();
  window.addEventListener("museum:focus-station", onFocusStation);
  window.addEventListener("museum:celebrate", onCelebrate);
  scene.onBeforeRenderObservable.add(() => world.update(scene.getEngine().getDeltaTime() / 1000));
  return { scene, dispose: () => { scene.onKeyboardObservable.remove(keyObserver); window.removeEventListener("museum:focus-station", onFocusStation); window.removeEventListener("museum:celebrate", onCelebrate); glow.dispose(); scene.dispose(); } };
}

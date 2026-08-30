// Design philosophy: each creature appears as a tangible brass-lit museum model, never a generic icon or flat profile card.
import { useEffect, useRef, useState } from "react";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { PBRMaterial } from "@babylonjs/core/Materials/PBR/pbrMaterial";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { SceneLoader } from "@babylonjs/core/Loading/sceneLoader";
import "@babylonjs/loaders/glTF";
import type { CreatureId } from "@/data/museumData";

const colors = {
  brass: new Color3(0.92, 0.72, 0.3),
  ember: new Color3(1.0, 0.38, 0.12),
  forest: new Color3(0.3, 0.65, 0.28),
  bone: new Color3(0.85, 0.82, 0.72),
  water: new Color3(0.2, 0.7, 0.85),
  danger: new Color3(0.88, 0.25, 0.18),
  ink: new Color3(0.18, 0.22, 0.3),
  silver: new Color3(0.82, 0.9, 0.98),
};

function material(scene: Scene, name: string, color: Color3, glow = 0) {
  const value = new StandardMaterial(name, scene);
  value.diffuseColor = color;
  value.specularColor = new Color3(0.6, 0.55, 0.45);
  if (glow) value.emissiveColor = color.scale(glow);
  return value;
}

function sphere(scene: Scene, name: string, parent: TransformNode, position: Vector3, scaling: Vector3, mat: StandardMaterial) {
  const mesh = MeshBuilder.CreateSphere(name, { segments: 16, diameter: 1 }, scene);
  mesh.parent = parent;
  mesh.position = position;
  mesh.scaling = scaling;
  mesh.material = mat;
  return mesh;
}

function limb(scene: Scene, name: string, parent: TransformNode, position: Vector3, rotation: Vector3, scale: Vector3, mat: StandardMaterial) {
  const mesh = MeshBuilder.CreateCylinder(name, { height: 1, diameter: 0.18, tessellation: 10 }, scene);
  mesh.parent = parent;
  mesh.position = position;
  mesh.rotation = rotation;
  mesh.scaling = scale;
  mesh.material = mat;
  return mesh;
}

function wing(scene: Scene, name: string, parent: TransformNode, side: number, mat: StandardMaterial) {
  const mesh = MeshBuilder.CreateSphere(name, { segments: 12, diameter: 1 }, scene);
  mesh.parent = parent;
  mesh.position = new Vector3(0.04, 0.25, side * 0.62);
  mesh.scaling = new Vector3(0.2, 0.08, 1.25);
  mesh.material = mat;
  return mesh;
}

function tail(scene: Scene, name: string, parent: TransformNode, points: Vector3[], mat: StandardMaterial, radius = 0.11) {
  const mesh = MeshBuilder.CreateTube(name, { path: points, radius, tessellation: 10 }, scene);
  mesh.parent = parent;
  mesh.material = mat;
  return mesh;
}

function createModel(scene: Scene, creature: CreatureId) {
  const root = new TransformNode("creature-root", scene);
  const dark = material(scene, "dark", colors.ink, 0.05);
  const brass = material(scene, "brass", colors.brass, 0.25);
  const green = material(scene, "green", colors.forest, 0.15);
  const ember = material(scene, "ember", colors.ember, 0.55);
  const bone = material(scene, "bone", colors.bone, 0.1);
  const water = material(scene, "water", colors.water, 0.35);
  const red = material(scene, "danger", colors.danger, 0.2);
  const silver = material(scene, "silver", colors.silver, 0.25);
  const animated: TransformNode[] = [];

  const quadruped = (body: StandardMaterial, head = body, horn = false) => {
    sphere(scene, "body", root, new Vector3(0, 0.05, 0), new Vector3(1.18, 0.55, 0.55), body);
    sphere(scene, "head", root, new Vector3(0.85, 0.33, 0), new Vector3(0.45, 0.38, 0.36), head);
    for (const [x, z] of [[-0.62, -0.36], [-0.62, 0.36], [0.5, -0.36], [0.5, 0.36]]) {
      limb(scene, "leg", root, new Vector3(x, -0.47, z), Vector3.Zero(), new Vector3(0.75, 1, 0.75), body);
    }
    tail(scene, "tail", root, [new Vector3(-0.95, 0.1, 0), new Vector3(-1.45, 0.3, 0.08), new Vector3(-1.65, 0.52, 0)], body, 0.09);
    if (horn) {
      const h = MeshBuilder.CreateCylinder("horn", { height: 0.9, diameterTop: 0, diameterBottom: 0.15, tessellation: 8 }, scene);
      h.parent = root;
      h.position = new Vector3(1.06, 0.8, 0);
      h.rotation.z = -0.32;
      h.material = brass;
    }
  };

  if (creature === "niffler") {
    quadruped(dark);
    sphere(scene, "snout", root, new Vector3(1.26, 0.25, 0), new Vector3(0.46, 0.2, 0.25), brass);
    root.scaling = new Vector3(0.85, 0.85, 0.85);
  } else if (creature === "bowtruckle" || creature === "pixie") {
    limb(scene, "trunk", root, new Vector3(0, 0, 0), Vector3.Zero(), new Vector3(0.5, 2.2, 0.5), creature === "pixie" ? water : green);
    sphere(scene, "head", root, new Vector3(0.05, 0.92, 0), new Vector3(0.38, 0.34, 0.3), creature === "pixie" ? water : green);
    for (const [side, height] of [[-1, 0.2], [1, 0.38], [-1, 0.7], [1, 0.82]]) {
      limb(scene, "branch", root, new Vector3(0, height as number, 0), new Vector3(0, 0, side * 1.05), new Vector3(0.32, 1.2, 0.32), creature === "pixie" ? water : green);
    }
    if (creature === "pixie") {
      const left = wing(scene, "left-wing", root, -1, silver);
      const right = wing(scene, "right-wing", root, 1, silver);
      animated.push(left, right);
    }
    animated.push(root);
  } else if (creature === "unicorn") {
    quadruped(silver, silver, true);
    sphere(scene, "eye-r", root, new Vector3(0.95, 0.42, 0.16), new Vector3(0.06, 0.06, 0.06), ember);
    sphere(scene, "eye-l", root, new Vector3(0.95, 0.42, -0.16), new Vector3(0.06, 0.06, 0.06), ember);
  } else if (creature === "centaur") {
    quadruped(brass);
    sphere(scene, "torso", root, new Vector3(-0.1, 0.78, 0), new Vector3(0.42, 0.75, 0.35), bone);
    sphere(scene, "human-head", root, new Vector3(-0.1, 1.52, 0), new Vector3(0.31, 0.31, 0.29), bone);
  } else if (creature === "phoenix") {
    const body = ember;
    sphere(scene, "body", root, new Vector3(0, 0, 0), new Vector3(0.42, 0.58, 0.35), body);
    sphere(scene, "head", root, new Vector3(0.32, 0.48, 0), new Vector3(0.25, 0.25, 0.23), body);
    const left = wing(scene, "left-wing", root, -1, body);
    const right = wing(scene, "right-wing", root, 1, body);
    animated.push(left, right);
    tail(scene, "tail", root, [new Vector3(-0.25, -0.15, 0), new Vector3(-0.92, -0.7, 0), new Vector3(-1.2, -1.2, 0)], body, 0.08);
  } else if (creature === "hippogriff" || creature === "thestral") {
    quadruped(creature === "thestral" ? dark : bone);
    const left = wing(scene, "left-wing", root, -1, creature === "thestral" ? dark : bone);
    const right = wing(scene, "right-wing", root, 1, creature === "thestral" ? dark : bone);
    animated.push(left, right);
  } else if (creature === "merperson" || creature === "selkie") {
    sphere(scene, "torso", root, new Vector3(0.3, 0.35, 0), new Vector3(0.38, 0.78, 0.28), creature === "merperson" ? water : silver);
    sphere(scene, "head", root, new Vector3(0.3, 1.1, 0), new Vector3(0.27, 0.27, 0.25), bone);
    tail(scene, "tail", root, [new Vector3(0.22, -0.32, 0), new Vector3(-0.25, -0.7, 0), new Vector3(-0.85, -0.95, 0)], water, 0.24);
  } else if (creature === "grindylow") {
    sphere(scene, "head", root, new Vector3(0, 0.28, 0), new Vector3(0.6, 0.52, 0.45), green);
    for (const z of [-0.32, 0.32]) {
      for (const x of [-0.3, 0.2, 0.7]) {
        limb(scene, "finger", root, new Vector3(x, -0.35, z), new Vector3(0, 0, 0.45), new Vector3(0.34, 1.5, 0.34), green);
      }
    }
    limb(scene, "horn", root, new Vector3(-0.2, 0.8, -0.2), new Vector3(0.2, 0, 0), new Vector3(0.45, 0.85, 0.45), bone);
    sphere(scene, "eye-1", root, new Vector3(0.35, 0.42, 0.18), new Vector3(0.08, 0.08, 0.08), ember);
    sphere(scene, "eye-2", root, new Vector3(0.35, 0.42, -0.18), new Vector3(0.08, 0.08, 0.08), ember);
  } else if (creature === "kelpie") {
    quadruped(water);
    tail(scene, "wave-tail", root, [new Vector3(-1.0, 0.1, 0), new Vector3(-1.5, 0.75, 0), new Vector3(-1.1, 1.25, 0)], water, 0.16);
  } else if (creature === "dragon") {
    sphere(scene, "body", root, new Vector3(0, 0.1, 0), new Vector3(1.2, 0.6, 0.6), red);
    sphere(scene, "head", root, new Vector3(0.95, 0.38, 0), new Vector3(0.5, 0.38, 0.35), red);
    const left = wing(scene, "left-wing", root, -1, red);
    const right = wing(scene, "right-wing", root, 1, red);
    left.scaling.z = 1.8;
    right.scaling.z = 1.8;
    animated.push(left, right);
    tail(scene, "tail", root, [new Vector3(-0.98, 0.06, 0), new Vector3(-1.75, 0.36, 0), new Vector3(-2.1, 0.1, 0)], red, 0.16);
  } else if (creature === "acromantula") {
    sphere(scene, "abdomen", root, new Vector3(-0.35, 0.15, 0), new Vector3(0.82, 0.52, 0.65), dark);
    sphere(scene, "head", root, new Vector3(0.5, 0.23, 0), new Vector3(0.48, 0.42, 0.4), dark);
    for (let index = 0; index < 4; index += 1) {
      for (const side of [-1, 1]) {
        limb(scene, "leg", root, new Vector3((index - 1.2) * 0.42, -0.18, side * 0.45), new Vector3(0, 0, side * 1.05), new Vector3(0.36, 1.6, 0.36), dark);
      }
    }
    sphere(scene, "spider-eye-1", root, new Vector3(0.68, 0.35, 0.1), new Vector3(0.06, 0.06, 0.06), red);
    sphere(scene, "spider-eye-2", root, new Vector3(0.68, 0.35, -0.1), new Vector3(0.06, 0.06, 0.06), red);
  } else if (creature === "manticore" || creature === "chimaera") {
    quadruped(red, bone);
    tail(scene, creature === "manticore" ? "scorpion-tail" : "lion-tail", root, [new Vector3(-0.95, 0.1, 0), new Vector3(-1.35, 0.8, 0), new Vector3(-0.95, 1.35, 0)], brass, 0.13);
    if (creature === "chimaera") sphere(scene, "goat-head", root, new Vector3(0, 0.8, 0), new Vector3(0.4, 0.4, 0.4), bone);
  } else if (creature === "basilisk" || creature === "occamy") {
    tail(scene, "serpent", root, [new Vector3(-1.45, -0.32, 0), new Vector3(-0.75, -0.15, 0.16), new Vector3(0, 0.05, -0.15), new Vector3(0.8, 0.42, 0), new Vector3(1.25, 0.78, 0)], creature === "occamy" ? silver : green, 0.28);
    sphere(scene, "head", root, new Vector3(1.27, 0.82, 0), new Vector3(0.45, 0.34, 0.34), creature === "occamy" ? silver : green);
    sphere(scene, "eye", root, new Vector3(1.61, 0.88, 0), new Vector3(0.08, 0.08, 0.12), ember);
    if (creature === "occamy") {
      const left = wing(scene, "left-wing", root, -1, silver);
      const right = wing(scene, "right-wing", root, 1, silver);
      animated.push(left, right);
    }
  } else if (creature === "dementor") {
    sphere(scene, "cloak-head", root, new Vector3(0, 1.2, 0), new Vector3(0.45, 0.65, 0.45), dark);
    limb(scene, "cloak-spine", root, new Vector3(0, 0.3, 0), Vector3.Zero(), new Vector3(0.85, 1.8, 0.7), dark);
    limb(scene, "arm-l", root, new Vector3(-0.4, 0.6, 0.3), new Vector3(-0.4, 0, -0.5), new Vector3(0.2, 0.9, 0.2), silver);
    limb(scene, "arm-r", root, new Vector3(0.4, 0.6, 0.3), new Vector3(-0.4, 0, 0.5), new Vector3(0.2, 0.9, 0.2), silver);
    animated.push(root);
  }

  return { root, animated };
}

// Map creature IDs to verified GLB files in /models/
const verifiedGlbMap: Record<string, string> = {
  basilisk: "Basilisk.glb",
  bowtruckle: "Bowtruckle.glb",
  centaur: "Centaurs.glb",
  chimaera: "Chimaera.glb",
  dragon: "dragon.glb",
  hippogriff: "Hippogriff.glb",
  kelpie: "kelpie.glb",
  manticore: "Manticore.glb",
  niffler: "Niffler.glb",
  occamy: "Occamy.glb",
  phoenix: "Phoenix.glb",
  pixie: "Pixie.glb",
  selkie: "selkie.glb",
  merperson: "Merpeople.glb",
  thestral: "Thestral.glb",
};

export type WizardSpell = "none" | "lumos" | "immobilus" | "patronus" | "incendio";

export function CreatureModelCanvas({ creature, accent }: { creature: CreatureId; accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSpell, setActiveSpell] = useState<WizardSpell>("none");
  const spellRef = useRef<WizardSpell>("none");

  useEffect(() => {
    spellRef.current = activeSpell;
  }, [activeSpell]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let isDisposed = false;
    setIsLoading(true);

    canvas.width = canvas.clientWidth || containerRef.current?.clientWidth || 400;
    canvas.height = canvas.clientHeight || containerRef.current?.clientHeight || 400;

    const engine = new Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      adaptToDeviceRatio: true,
      antialias: true,
    });

    const scene = new Scene(engine);
    scene.clearColor = new Color4(0, 0, 0, 0); // Transparent canvas

    // Comprehensive multi-directional ambient & studio lighting
    scene.ambientColor = new Color3(0.85, 0.85, 0.9);

    const hemi = new HemisphericLight("hemi-light", new Vector3(0, 1, 0), scene);
    hemi.intensity = 2.4;
    hemi.diffuse = new Color3(1.0, 0.98, 0.92);
    hemi.groundColor = new Color3(0.45, 0.45, 0.5);

    const dirLight = new DirectionalLight("dir-light", new Vector3(-1, -2, -1), scene);
    dirLight.intensity = 2.6;
    dirLight.diffuse = new Color3(1.0, 0.96, 0.9);

    const dirLight2 = new DirectionalLight("dir-light2", new Vector3(1, -1.5, 1), scene);
    dirLight2.intensity = 1.8;
    dirLight2.diffuse = new Color3(0.88, 0.92, 1.0);

    const point = new PointLight("brass-light", new Vector3(3.0, 3.5, -3.0), scene);
    point.diffuse = Color3.FromHexString(accent || "#e8c872");
    point.intensity = 3.8;

    const backLight = new PointLight("rim-light", new Vector3(-3.0, 2.5, 3.0), scene);
    backLight.diffuse = new Color3(0.8, 0.92, 1.0);
    backLight.intensity = 3.0;

    const fillLight = new PointLight("fill-light", new Vector3(0, -1.8, -3.0), scene);
    fillLight.diffuse = new Color3(1.0, 0.92, 0.85);
    fillLight.intensity = 2.0;

    // === HARRY POTTER SPELL EFFECT LIGHTS & MESHES ===
    const lumosLight = new PointLight("spell-lumos", new Vector3(0, 3.5, 2.5), scene);
    lumosLight.diffuse = new Color3(1.0, 0.98, 0.85);
    lumosLight.intensity = 0;

    const patronusLight = new PointLight("spell-patronus-light", new Vector3(0, 1.2, 0), scene);
    patronusLight.diffuse = new Color3(0.45, 0.82, 1.0);
    patronusLight.intensity = 0;

    const patronusAura = MeshBuilder.CreateSphere("patronus-aura", { diameter: 2.6, segments: 18 }, scene);
    patronusAura.position = new Vector3(0, 0.2, 0);
    const patronusMat = new StandardMaterial("patronus-mat", scene);
    patronusMat.emissiveColor = new Color3(0.4, 0.8, 1.0);
    patronusMat.diffuseColor = new Color3(0.2, 0.6, 1.0);
    patronusMat.alpha = 0;
    patronusAura.material = patronusMat;

    const frostRing = MeshBuilder.CreateTorus("frost-ring", { diameter: 2.3, thickness: 0.08, tessellation: 36 }, scene);
    frostRing.position.y = -0.98;
    const frostMat = new StandardMaterial("frost-mat", scene);
    frostMat.emissiveColor = new Color3(0.5, 0.9, 1.0);
    frostMat.diffuseColor = new Color3(0.3, 0.8, 1.0);
    frostMat.alpha = 0;
    frostRing.material = frostMat;

    const fireLight = new PointLight("spell-fire-light", new Vector3(0, -0.4, 0), scene);
    fireLight.diffuse = new Color3(1.0, 0.45, 0.08);
    fireLight.intensity = 0;

    // Subtle dark circular shadow base below creature
    const shadowDisc = MeshBuilder.CreateDisc("shadow-disc", { radius: 1.8, tessellation: 48 }, scene);
    shadowDisc.rotation.x = Math.PI / 2;
    shadowDisc.position.y = -1.02;
    const shadowMat = new StandardMaterial("shadow-mat", scene);
    shadowMat.diffuseColor = new Color3(0.04, 0.06, 0.1);
    shadowMat.specularColor = new Color3(0.1, 0.1, 0.1);
    shadowMat.alpha = 0.55;
    shadowDisc.material = shadowMat;

    // Camera setup - Centered eye-level on creature
    const camera = new ArcRotateCamera("camera", -Math.PI / 2, 1.26, 4.4, new Vector3(0, 0.1, 0), scene);
    camera.attachControl(canvas, true);
    camera.wheelPrecision = 35;
    camera.lowerRadiusLimit = 1.5;
    camera.upperRadiusLimit = 9.0;
    camera.lowerBetaLimit = 0.15;
    camera.upperBetaLimit = Math.PI / 2 + 0.08;
    camera.inertia = 0.85;
    camera.minZ = 0.02;
    camera.maxZ = 2000;

    const resize = () => {
      if (!isDisposed && engine) {
        const w = containerRef.current?.clientWidth ?? 0;
        const h = containerRef.current?.clientHeight ?? 0;
        if (w > 0 && h > 0) {
          canvas.width = w;
          canvas.height = h;
        }
        engine.resize();
      }
    };

    window.addEventListener("resize", resize);

    // Watch container size changes (e.g. modal animated entrance or tab switch)
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        const w = containerRef.current?.clientWidth ?? 0;
        const h = containerRef.current?.clientHeight ?? 0;
        if (w > 0 && h > 0) {
          canvas.width = w;
          canvas.height = h;
          engine.resize();
        }
      });
      if (containerRef.current) resizeObserver.observe(containerRef.current);
      if (canvas) resizeObserver.observe(canvas);
    }

    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;
    const scheduleResize = () => {
      if (isDisposed) return;
      const w = containerRef.current?.clientWidth ?? 0;
      const h = containerRef.current?.clientHeight ?? 0;
      if (w > 0 && h > 0) {
        canvas.width = w;
        canvas.height = h;
        engine.resize();
      } else {
        resizeTimeout = setTimeout(scheduleResize, 50);
      }
    };
    resizeTimeout = setTimeout(scheduleResize, 0);

    let time = 0;

    const startRenderLoop = (pivotNode: TransformNode, animatedNodes: TransformNode[], isProcedural: boolean) => {
      if (isDisposed) return;
      setIsLoading(false);
      resize();

      scene.onBeforeRenderObservable.add(() => {
        time += engine.getDeltaTime() / 1000;
        const currentSpell = spellRef.current;

        // Apply spells
        if (currentSpell === "immobilus") {
          // Freeze rotation
          frostMat.alpha = 0.85;
          frostRing.rotation.y += 0.012;
          lumosLight.intensity = 0;
          patronusLight.intensity = 0;
          patronusMat.alpha = 0;
          fireLight.intensity = 0;
        } else if (currentSpell === "lumos") {
          pivotNode.rotation.y = time * 0.28;
          frostMat.alpha = 0;
          lumosLight.intensity = 5.5;
          patronusLight.intensity = 0;
          patronusMat.alpha = 0;
          fireLight.intensity = 0;
        } else if (currentSpell === "patronus") {
          pivotNode.rotation.y = time * 0.28;
          frostMat.alpha = 0;
          lumosLight.intensity = 0;
          patronusLight.intensity = 4.0 + Math.sin(time * 3) * 1.0;
          patronusMat.alpha = 0.35 + Math.sin(time * 3) * 0.15;
          patronusAura.scaling.setAll(1.0 + Math.sin(time * 2) * 0.06);
          fireLight.intensity = 0;
        } else if (currentSpell === "incendio") {
          pivotNode.rotation.y = time * 0.28;
          frostMat.alpha = 0;
          lumosLight.intensity = 0;
          patronusLight.intensity = 0;
          patronusMat.alpha = 0;
          fireLight.intensity = 4.2 + Math.sin(time * 7) * 1.5;
        } else {
          pivotNode.rotation.y = time * 0.28;
          frostMat.alpha = 0;
          lumosLight.intensity = 0;
          patronusLight.intensity = 0;
          patronusMat.alpha = 0;
          fireLight.intensity = 0;
        }

        if (isProcedural && currentSpell !== "immobilus") {
          pivotNode.position.y = -0.2 + Math.sin(time * 0.8) * 0.03;
          animatedNodes.forEach((node, index) => {
            node.rotation.x = Math.sin(time * 2.2 + index) * 0.34;
          });
        }
      });

      engine.runRenderLoop(() => {
        if (!isDisposed && scene.activeCamera) {
          scene.render();
        }
      });
    };

    const glbFilename = verifiedGlbMap[creature];

    if (glbFilename) {
      const basePath = (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.BASE_URL) || "/";
      const modelUrl = `${basePath.endsWith("/") ? basePath : basePath + "/"}models/`;

      SceneLoader.ImportMeshAsync("", modelUrl, glbFilename, scene)
        .then((result) => {
          if (isDisposed) return;

          // Ensure PBR materials are bright and vivid
          scene.materials.forEach((mat) => {
            if (mat instanceof PBRMaterial) {
              mat.directIntensity = 1.8;
              mat.environmentIntensity = 1.2;
              if (mat.roughness != null && mat.roughness > 0.85) {
                mat.roughness = 0.75;
              }
            }
          });

          // 1. Create pivot and parent
          const pivot = new TransformNode("creature-pivot", scene);
          const rootMesh = result.meshes[0];
          rootMesh.parent = pivot;

          // 2. Compute bounds BEFORE any scaling (in original model space)
          let minB = new Vector3(Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE);
          let maxB = new Vector3(-Number.MAX_VALUE, -Number.MAX_VALUE, -Number.MAX_VALUE);
          let hasValidBounds = false;

          result.meshes.forEach((m) => {
            if (m.getTotalVertices() > 0) {
              m.computeWorldMatrix(true);
              const bi = m.getBoundingInfo();
              minB = Vector3.Minimize(minB, bi.boundingBox.minimumWorld);
              maxB = Vector3.Maximize(maxB, bi.boundingBox.maximumWorld);
              hasValidBounds = true;
            }
          });

          if (hasValidBounds) {
            const size = maxB.subtract(minB);
            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = maxDim > 0 ? 2.4 / maxDim : 1.0;

            // 3. Center the rootMesh within pivot LOCAL space (before scaling)
            const centerX = (minB.x + maxB.x) / 2;
            const centerZ = (minB.z + maxB.z) / 2;
            rootMesh.position.x -= centerX;
            rootMesh.position.y -= minB.y;   // sit on y=0 locally
            rootMesh.position.z -= centerZ;

            // 4. Scale pivot uniformly
            pivot.scaling = new Vector3(scale, scale, scale);

            // 5. Place pivot so model bottom sits on shadow disc (shadowDisc.y = -1.02)
            pivot.position = new Vector3(0, -1.0, 0);

            // 6. Camera looks at vertical center of scaled model
            camera.setTarget(new Vector3(0, (size.y * scale) * 0.35, 0));

          } else {
            pivot.scaling = new Vector3(1.0, 1.0, 1.0);
            pivot.position = new Vector3(0, -1.0, 0);
            camera.setTarget(new Vector3(0, 0.5, 0));
          }

          // Trigger idle / breathe / walk / fly animation if present
          if (result.animationGroups && result.animationGroups.length > 0) {
            result.animationGroups.forEach((ag) => {
              ag.stop();
              if (
                ag.name.toLowerCase().includes("idle") ||
                ag.name.toLowerCase().includes("breathe") ||
                ag.name.toLowerCase().includes("walk") ||
                ag.name.toLowerCase().includes("fly")
              ) {
                ag.play(true);
              }
            });
            const isAnyPlaying = result.animationGroups.some((ag) => ag.isPlaying);
            if (!isAnyPlaying) {
              result.animationGroups[0].play(true);
            }
          }

          startRenderLoop(pivot, [], false);
        })
        .catch((err) => {
          console.warn(`GLB load failed for ${glbFilename}:`, err);
          if (!isDisposed) {
            setIsLoading(false);
            engine.runRenderLoop(() => {
              if (!isDisposed && scene.activeCamera) scene.render();
            });
          }
        });
    } else if (creature === "dementor") {
      // === DEMENTOR SPECIAL EFFECT ===
      // Dark wraith: black shroud + cold soul-drain particles

      // Core dark mass — near-invisible black sphere
      const body = MeshBuilder.CreateSphere("dementor-body", { diameter: 1.4, segments: 24 }, scene);
      body.position = new Vector3(0, 0.8, 0);
      const bodyMat = new StandardMaterial("dementor-body-mat", scene);
      bodyMat.diffuseColor = new Color3(0.02, 0.02, 0.05);
      bodyMat.emissiveColor = new Color3(0.04, 0.04, 0.12);
      bodyMat.alpha = 0.92;
      body.material = bodyMat;

      // Shroud tendrils — 6 dark elongated ellipsoids
      const tendrilCount = 6;
      const tendrils: any[] = [];
      for (let i = 0; i < tendrilCount; i++) {
        const angle = (i / tendrilCount) * Math.PI * 2;
        const t = MeshBuilder.CreateSphere(`tendril-${i}`, { diameterX: 0.18, diameterY: 1.1, diameterZ: 0.18, segments: 8 }, scene);
        t.position = new Vector3(Math.cos(angle) * 0.55, 0.2, Math.sin(angle) * 0.55);
        t.rotation.z = Math.cos(angle) * 0.4;
        t.rotation.x = Math.sin(angle) * 0.4;
        const tm = new StandardMaterial(`tendril-mat-${i}`, scene);
        tm.diffuseColor = new Color3(0.01, 0.01, 0.04);
        tm.emissiveColor = new Color3(0.02, 0.02, 0.08);
        tm.alpha = 0.7;
        t.material = tm;
        tendrils.push(t);
      }

      // Cold soul orbs — small icy blue floating particles
      const orbCount = 12;
      const soulOrbs: any[] = [];
      for (let i = 0; i < orbCount; i++) {
        const orb = MeshBuilder.CreateSphere(`soul-${i}`, { diameter: 0.06 + Math.random() * 0.06, segments: 6 }, scene);
        orb.position = new Vector3(
          (Math.random() - 0.5) * 2.2,
          Math.random() * 2.0,
          (Math.random() - 0.5) * 2.2
        );
        const om = new StandardMaterial(`soul-mat-${i}`, scene);
        om.emissiveColor = new Color3(0.4, 0.7, 1.0);
        om.alpha = 0.6 + Math.random() * 0.3;
        orb.material = om;
        soulOrbs.push({ mesh: orb, offset: Math.random() * Math.PI * 2, speed: 0.6 + Math.random() * 0.8 });
      }

      // Animation loop
      let elapsed = 0;
      scene.onBeforeRenderObservable.add(() => {
        elapsed += engine.getDeltaTime() / 1000;

        // Body slow hover
        body.position.y = 0.8 + Math.sin(elapsed * 0.7) * 0.12;

        // Tendrils writhe
        tendrils.forEach((t, i) => {
          const angle = (i / tendrilCount) * Math.PI * 2 + elapsed * 0.3;
          t.position.x = Math.cos(angle) * 0.55;
          t.position.z = Math.sin(angle) * 0.55;
          t.position.y = 0.2 + Math.sin(elapsed * 1.1 + i) * 0.15;
          t.scaling.y = 1.0 + Math.sin(elapsed * 1.4 + i * 0.5) * 0.2;
        });

        // Soul orbs drift upward and fade
        soulOrbs.forEach((s) => {
          s.mesh.position.y += 0.004;
          if (s.mesh.position.y > 2.2) s.mesh.position.y = 0;
          s.mesh.position.x += Math.sin(elapsed * s.speed + s.offset) * 0.003;
          (s.mesh.material as StandardMaterial).alpha = 0.3 + Math.abs(Math.sin(elapsed * s.speed + s.offset)) * 0.5;
        });
      });

      setIsLoading(false);
      engine.runRenderLoop(() => {
        if (!isDisposed && scene.activeCamera) scene.render();
      });

    } else {
      console.log(`[CreatureCanvas] No GLB for "${creature}" — rendering glow fallback`);

      // Glowing orb as fallback for creatures without GLB models
      const orb = MeshBuilder.CreateSphere("fallback-orb", { diameter: 1.6, segments: 32 }, scene);
      orb.position = new Vector3(0, 0.4, 0);

      const orbMat = new StandardMaterial("fallback-mat", scene);
      orbMat.emissiveColor = Color3.FromHexString(accent || "#e8c872");
      orbMat.alpha = 0.85;
      orb.material = orbMat;

      // Pulsing glow animation
      let t = 0;
      scene.onBeforeRenderObservable.add(() => {
        t += engine.getDeltaTime() / 1000;
        const pulse = 1.0 + 0.08 * Math.sin(t * 2.2);
        orb.scaling = new Vector3(pulse, pulse, pulse);
      });

      setIsLoading(false);
      engine.runRenderLoop(() => {
        if (!isDisposed && scene.activeCamera) scene.render();
      });
    }

    return () => {
      isDisposed = true;
      if (resizeTimeout) clearTimeout(resizeTimeout);
      window.removeEventListener("resize", resize);
      if (resizeObserver) resizeObserver.disconnect();
      scene.dispose();
      engine.dispose();
    };
  }, [creature, accent]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: "100%",
        overflow: "hidden",
      }}
    >
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="creature-model-canvas"
        aria-label={`${creature} 3D exhibit model`}
        style={{
          cursor: "grab",
          touchAction: "none",
          width: "100%",
          height: "100%",
          display: "block",
        }}
      />
      {isLoading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.8rem",
            background: "radial-gradient(circle, rgba(14,20,28,0.85) 0%, rgba(4,8,14,0.95) 100%)",
            color: "#e8c872",
            fontSize: "0.88rem",
            fontFamily: "'Noto Sans Arabic', sans-serif",
            letterSpacing: "0.08em",
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: "2.8rem",
              height: "2.8rem",
              border: "2px solid rgba(232,200,114,0.25)",
              borderTopColor: "#f3ca65",
              borderRadius: "50%",
              animation: "museum-spin 1s linear infinite",
            }}
          />
          <span>جاري استحضار مجسم {creature} ثلاثي الأبعاد...</span>
        </div>
      )}

      {/* Harry Potter Interactive Spell Casting Bar */}
      {!isLoading && (
        <div
          className="hogwarts-spell-bar"
          style={{
            position: "absolute",
            bottom: "16px",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "rgba(6, 12, 22, 0.85)",
            border: "1px solid rgba(220, 185, 115, 0.4)",
            borderRadius: "30px",
            padding: "6px 14px",
            backdropFilter: "blur(14px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.75), inset 0 0 12px rgba(220,185,115,0.1)",
            zIndex: 30,
            maxWidth: "94%",
            overflowX: "auto",
          }}
        >
          <span style={{ color: "#dcb973", fontSize: "0.74rem", fontFamily: "'Cinzel', serif", letterSpacing: "0.12em", paddingRight: "4px", whiteSpace: "nowrap" }}>
            🪄 SPELLS:
          </span>

          <button
            type="button"
            onClick={() => setActiveSpell(activeSpell === "lumos" ? "none" : "lumos")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "5px 11px",
              borderRadius: "20px",
              border: activeSpell === "lumos" ? "1px solid #ffd54f" : "1px solid rgba(220, 185, 115, 0.25)",
              background: activeSpell === "lumos" ? "rgba(255, 213, 79, 0.25)" : "rgba(20, 30, 48, 0.6)",
              color: activeSpell === "lumos" ? "#fff9c4" : "#dfbe78",
              fontSize: "0.76rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s ease",
              boxShadow: activeSpell === "lumos" ? "0 0 12px rgba(255, 213, 79, 0.5)" : "none",
              whiteSpace: "nowrap",
            }}
            title="Lumos Maxima — إضاءة سحرية ساطعة"
          >
            <span>💡</span>
            <span>Lumos</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSpell(activeSpell === "immobilus" ? "none" : "immobilus")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "5px 11px",
              borderRadius: "20px",
              border: activeSpell === "immobilus" ? "1px solid #80d8ff" : "1px solid rgba(220, 185, 115, 0.25)",
              background: activeSpell === "immobilus" ? "rgba(128, 216, 255, 0.25)" : "rgba(20, 30, 48, 0.6)",
              color: activeSpell === "immobilus" ? "#e1f5fe" : "#dfbe78",
              fontSize: "0.76rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s ease",
              boxShadow: activeSpell === "immobilus" ? "0 0 12px rgba(128, 216, 255, 0.5)" : "none",
              whiteSpace: "nowrap",
            }}
            title="Immobilus — تجميد حركة الكائن"
          >
            <span>❄️</span>
            <span>Immobilus</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSpell(activeSpell === "patronus" ? "none" : "patronus")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "5px 11px",
              borderRadius: "20px",
              border: activeSpell === "patronus" ? "1px solid #b388ff" : "1px solid rgba(220, 185, 115, 0.25)",
              background: activeSpell === "patronus" ? "rgba(179, 136, 255, 0.25)" : "rgba(20, 30, 48, 0.6)",
              color: activeSpell === "patronus" ? "#ede7f6" : "#dfbe78",
              fontSize: "0.76rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s ease",
              boxShadow: activeSpell === "patronus" ? "0 0 12px rgba(179, 136, 255, 0.5)" : "none",
              whiteSpace: "nowrap",
            }}
            title="Expecto Patronum — هالة الباترونوس الفضية"
          >
            <span>🦌</span>
            <span>Patronus</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSpell(activeSpell === "incendio" ? "none" : "incendio")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "5px 11px",
              borderRadius: "20px",
              border: activeSpell === "incendio" ? "1px solid #ff7043" : "1px solid rgba(220, 185, 115, 0.25)",
              background: activeSpell === "incendio" ? "rgba(255, 112, 67, 0.25)" : "rgba(20, 30, 48, 0.6)",
              color: activeSpell === "incendio" ? "#fbe9e7" : "#dfbe78",
              fontSize: "0.76rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s ease",
              boxShadow: activeSpell === "incendio" ? "0 0 12px rgba(255, 112, 67, 0.5)" : "none",
              whiteSpace: "nowrap",
            }}
            title="Incendio — لهب سحري متراقص"
          >
            <span>🔥</span>
            <span>Incendio</span>
          </button>

          {activeSpell !== "none" && (
            <button
              type="button"
              onClick={() => setActiveSpell("none")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "3px",
                padding: "4px 9px",
                borderRadius: "14px",
                border: "1px solid rgba(255, 138, 128, 0.4)",
                background: "rgba(40, 12, 12, 0.6)",
                color: "#ff8a80",
                fontSize: "0.72rem",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
              title="Finite Incantatem — إنهاء التعويذة"
            >
              <span>✕</span>
              <span>Finite</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}


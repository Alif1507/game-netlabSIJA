import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { floorSlots, wallSlots, link, slotsFor, type Lab, type Trace } from './lab.ts';

const models = import.meta.glob<string>('../docs/SIJA-NetLab-3D-Models/models/{floor-module,wall-module,lab-table,wall-rack,pc-tower,monitor,keyboard,mouse,switch-8p,player-technician}.glb', {
  eager: true, query: '?url', import: 'default',
});
const modelPath = (name: string) => models[`../docs/SIJA-NetLab-3D-Models/models/${name}.glb`];

export type CameraMode = 1 | 2 | 3;
export type AimState = { label: 'Pasang' | 'Sambung' | 'Buka'; ready: boolean; removable: boolean; cable: boolean; target: string };
export type SceneView = {
  touch(enabled: boolean): void;
  move(x: number, y: number): void;
  look(dx: number, dy: number): void;
  primary(): void;
  pullCable(): void;
  holdStart(): void;
  holdEnd(): void;
  update(lab: Lab, selection: string, pending: string, rotation: number, cable?: boolean, end?: { item: string; port: string }): void;
  menuCamera(): void;
  intro(duration: number): void;
  resume(): void;
  reduceMotion(value: boolean): void;
  effect(item: string, kind: 'place' | 'plug' | 'unplug', port?: string): void;
  soundPosition(item?: string): { pan: number; gain: number } | undefined;
  reset(): void;
  restart(): void;
  mode(mode: CameraMode): void;
  pause(): void;
  focus(id: string): void;
  inspect(id: string, port?: string): () => void;
  pulse(trace?: Trace): void;
};

export async function createScene(
  host: HTMLElement,
  actions: {
    select(id: string): void; place(slot: string): void; port(device: string, port: string): void;
    inspect(id: string, port?: string): void;
    remove(id: string, cable: boolean): void; scroll(step: number): void; rotate(): void;
    camera(mode: CameraMode): void; message(text: string): void;
    interrupted(): void;
    canWalk(): boolean;
    aim?(state: AimState): void;
    hold?(fraction: number): void;
  },
): Promise<SceneView> {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.03, 60);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.domElement.setAttribute('aria-label', 'Ruang praktik 3D');
  host.prepend(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  const cutawayWalls: { wall: THREE.Object3D; axis: 'x' | 'z' }[] = [];
  controls.minDistance = 0.25;
  controls.maxDistance = 22;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.ROTATE, RIGHT: null };
  // Overview gestures: one finger pans, two fingers pinch to zoom and twist to orbit.
  controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };

  function render() {
    updateDraft();
    for (const { wall, axis } of cutawayWalls) wall.visible = cameraMode !== 3 || camera.position[axis] >= -3;
    renderer.render(scene, camera);
    positionLabels();
  }

  const labelLayer = document.createElement('div');
  labelLayer.className = 'scene-labels';
  host.append(labelLayer);
  const labels = new Map<HTMLElement, THREE.Vector3>();
  const positionLabels = () => {
    if (labelLayer.hidden) return;
    for (const [element, point] of labels) {
      const clip = point.clone().project(camera);
      element.hidden = Math.abs(clip.x) > 1 || Math.abs(clip.y) > 1 || Math.abs(clip.z) > 1;
      element.style.left = `${(clip.x + 1) * 50}%`;
      element.style.top = `${(1 - clip.y) * 50}%`;
    }
  };

  function reset() {
    const wide = camera.aspect > 1.1;
    camera.position.set(wide ? 6.45 : 9, wide ? 6.45 : 9, wide ? 7.65 : 11.4);
    controls.target.set(0, 0.35, -0.3);
    controls.update();
    render();
  }

  const size = () => {
    camera.aspect = host.clientWidth / Math.max(1, host.clientHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth, host.clientHeight);
    render();
  };

  const staticRoom = new THREE.Group();
  const furniture = new THREE.Group();
  scene.add(staticRoom, furniture, new THREE.HemisphereLight(0xd8efff, 0x526d95, 2.2));
  const key = new THREE.DirectionalLight(0xfff3df, 2.7);
  key.position.set(4, 8, 6);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x9acfff, 1.4);
  fill.position.set(-5, 4, -5);
  scene.add(fill);

  const loader = new GLTFLoader();
  const names = ['floor-module', 'wall-module', 'lab-table', 'wall-rack', 'pc-tower', 'monitor', 'keyboard', 'mouse', 'switch-8p', 'player-technician'];
  const library = new Map(await Promise.all(names.map(async name => [name, await loader.loadAsync(modelPath(name))] as const)));
  const clone = (name: string) => library.get(name)!.scene.clone(true);

  for (const x of [-1.5, 1.5]) {
    for (const z of [-1.5, 1.5]) {
      const floor = clone('floor-module');
      floor.position.set(x, 0, z);
      staticRoom.add(floor);
    }
    const back = clone('wall-module');
    back.position.set(x, 0, -3);
    const side = clone('wall-module');
    side.position.set(-3, 0, x);
    side.rotation.y = Math.PI / 2;
    staticRoom.add(back, side);
    cutawayWalls.push({ wall: back, axis: 'z' }, { wall: side, axis: 'x' });
  }

  const base = new THREE.Mesh(new THREE.BoxGeometry(6.12, 0.25, 6.12), new THREE.MeshStandardMaterial({ color: 0x425971 }));
  base.position.y = -0.21;
  staticRoom.add(base);

  const objects = new Map<string, THREE.Object3D>();
  const wireCurves = new Map<string, THREE.Curve<THREE.Vector3>>();
  const dynamicMeshes: THREE.Mesh[] = [];
  const markerGeometry = new THREE.BoxGeometry(1, 1, 1);
  const marker = new THREE.Mesh(markerGeometry, new THREE.MeshBasicMaterial({ color: 0x8dffdf, transparent: true, opacity: 0.5, depthWrite: false }));
  marker.visible = false;
  scene.add(marker);
  const slotGroup = new THREE.Group();
  scene.add(slotGroup);
  const slotOutlines: THREE.LineBasicMaterial[] = [];
  const slotPads = new Map<string, { pad: THREE.Mesh; fill: THREE.MeshBasicMaterial; line: THREE.LineBasicMaterial }>();
  const ghostMaterial = new THREE.MeshBasicMaterial({ color: 0x75e1c2, transparent: true, opacity: 0.56, depthWrite: false });
  const ghostEdgeMaterial = new THREE.LineBasicMaterial({ color: 0xb8fff0, transparent: true, opacity: 0.9, depthTest: false });
  let ghost: THREE.Object3D | undefined;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a2 }));
  dot.visible = false;
  scene.add(dot);
  let currentSlot = '';
  let targets = new Map<string, { point: THREE.Vector3; dimensions: THREE.Vector3; rotation: number }>();
  let pulseId = 0;
  let pointerDown = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let selected = '';
  let activeItem = '';
  let cableTool = false;
  let cables: Lab['cables'] = {};
  let cablesLeft = 0;
  let itemRotation = 0;
  let colliders: THREE.Box3[] = [];
  let cameraMode: CameraMode = 1;
  const player = clone('player-technician');
  scene.add(player);
  const mixer = new THREE.AnimationMixer(player);
  const clips = new Map(library.get('player-technician')!.animations.map(clip => [clip.name, mixer.clipAction(clip)]));
  let playing = '';
  const position = new THREE.Vector3(0, 0, 2.65);
  let yaw = 0;
  let pitch = -0.15;
  const canvas = renderer.domElement;
  const keys = new Set<string>();
  const aim = new THREE.Vector2();
  let locked = false;
  let touchMode = false;
  const stick = new THREE.Vector2();
  let tap: { started: number; start: THREE.Vector2 } | undefined;
  let lastAim = '';
  let releasing = false;
  let reduced = false;
  let showcase = false;
  let endpoint: { item: string; port: string } | undefined;
  const draft = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x71f6d2, depthTest: false }));
  draft.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(25 * 3), 3));
  draft.frustumCulled = false;
  scene.add(draft);
  const connector = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.027, 0.07), new THREE.MeshStandardMaterial({ color: 0x99eedb }));
  scene.add(connector);
  const accent = connector.clone();
  accent.visible = false;
  scene.add(accent);
  const display = new THREE.Group();
  const displayTable = clone('lab-table');
  const displaySwitch = clone('switch-8p');
  const displayMonitor = clone('monitor');
  displayTable.position.set(0, 0, -1.4);
  displaySwitch.position.set(0.63, 0.78, 0.03);
  displayMonitor.position.set(-0.36, 0.78, -0.14);
  displayTable.add(displaySwitch, displayMonitor);
  const statusLED = new THREE.Mesh(new THREE.SphereGeometry(0.009), new THREE.MeshBasicMaterial({ color: 0x72ffc8 }));
  statusLED.position.set(0.015, 0.038, 0.105);
  displaySwitch.add(statusLED);
  display.add(displayTable);
  scene.add(display);
  display.visible = false;
  let tween = 0;
  let workUntil = 0;
  let held: { target: Pick; started: number; start: THREE.Vector2 } | undefined;
  type Pick = { item: string; port: string; cable: boolean; distance: number };
  const hud = document.createElement('div');
  hud.className = 'walk-hud';
  hud.innerHTML = '<span class="crosshair" aria-hidden="true">+</span><span class="aim-text"></span><progress value="0" max="600" aria-label="Mencopot objek" hidden></progress>';
  host.append(hud);
  const aimText = hud.querySelector('span.aim-text')!;
  const holdBar = hud.querySelector('progress')!;
  const interior = new THREE.Group();
  for (const z of [-1.5, 1.5]) {
    const wall = clone('wall-module');
    wall.position.set(3, 0, z);
    wall.rotation.y = -Math.PI / 2;
    interior.add(wall);
  }
  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x3e6573 });
  for (const [x, y, width, height] of [[-0.62, 1.08, 0.11, 2.16], [0.62, 1.08, 0.11, 2.16], [0, 2.16, 1.35, 0.12]]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.12), frameMaterial);
    beam.position.set(x, y, 2.98);
    interior.add(beam);
  }
  scene.add(interior);

  function label(text: string, point: THREE.Vector3, callback: () => void, className = '') {
    const button = document.createElement('button');
    button.textContent = text;
    button.className = `scene-tag ${className}`;
    button.tabIndex = -1;
    button.onclick = callback;
    labelLayer.append(button);
    labels.set(button, point);
    button.oncontextmenu = event => {
      event.preventDefault();
      if (className === 'target') callback();
    };
    return button;
  }

  function origin(object: THREE.Object3D, name: string) {
    return object.getObjectByName(name)?.getWorldPosition(new THREE.Vector3());
  }

  function focus(id: string, selectedPort?: string) {
    const object = objects.get(id);
    if (!object) return;
    const monitor = id.startsWith('PC') && !selectedPort ? object.parent?.getObjectByName('desktop-monitor') : undefined;
    const port = selectedPort ? `PORT_${selectedPort}` : id === 'SW1' ? 'PORT_p4' : 'PORT_eth0';
    const anchor = monitor ? monitor.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.17, 0))
      : origin(object, port) ?? object.getWorldPosition(new THREE.Vector3());
    const isDevice = Boolean(object.getObjectByName(port));
    controls.target.copy(anchor);
    if (isDevice) {
      const direction = monitor ? new THREE.Vector3(0, 0.04, 0.42) : new THREE.Vector3(id === 'SW1' ? 0.04 : 0.22, 0.15, id === 'SW1' ? 0.66 : -0.67);
      direction.applyQuaternion(object.getWorldQuaternion(new THREE.Quaternion()));
      camera.position.copy(anchor).add(direction);
    } else {
      camera.position.copy(anchor).add(new THREE.Vector3(2.6, 2.1, 2.5));
    }
    controls.update();
    render();
  }

  let inspecting = false;
  function inspect(id: string, port?: string) {
    pause();
    inspecting = true;
    const previous = camera.position.clone();
    const orientation = camera.quaternion.clone();
    const orbit = controls.target.clone();
    controls.enabled = false;
    focus(id, port);
    return () => {
      inspecting = false;
      camera.position.copy(previous);
      camera.quaternion.copy(orientation);
      controls.target.copy(orbit);
      controls.enabled = cameraMode === 3;
      if (cameraMode === 3) controls.update();
      render();
    };
  }

  function update(lab: Lab, selection: string, pending: string, rotation: number, cable = false, end?: { item: string; port: string }) {
    endpoint = end;
    ++tween;
    accent.visible = false;
    selected = selection;
    activeItem = pending;
    cableTool = cable;
    cables = lab.cables;
    cablesLeft = Math.max(0, lab.pcs.length - Object.keys(lab.cables).length);
    itemRotation = rotation;
    if (ghost) {
      ghost.traverse(node => { if (node instanceof THREE.LineSegments) node.geometry.dispose(); });
      scene.remove(ghost);
    }
    ghost = undefined;
    if (pending) {
      const model = pending.startsWith('Meja') ? 'lab-table' : pending === 'Rak' ? 'wall-rack' : pending === 'SW1' ? 'switch-8p' : 'pc-tower';
      ghost = clone(model);
      ghost.traverse(node => {
        if (node instanceof THREE.Mesh) {
          node.material = ghostMaterial;
          const edges = new THREE.LineSegments(new THREE.EdgesGeometry(node.geometry, 28), ghostEdgeMaterial);
          node.add(edges);
        }
      });
      ghost.visible = false;
      scene.add(ghost);
    }
    ++pulseId;
    dot.visible = false;
    marker.visible = false;
    currentSlot = '';
    targets = new Map();
    for (const child of slotGroup.children) {
      child.traverse(node => {
        if (node instanceof THREE.Mesh || node instanceof THREE.LineSegments) node.geometry?.dispose();
      });
    }
    for (const { fill, line } of slotPads.values()) {
      fill.dispose();
      line.dispose();
    }
    slotPads.clear();
    slotOutlines.length = 0;
    slotGroup.clear();
    objects.clear();
    wireCurves.clear();
    for (const mesh of dynamicMeshes.splice(0)) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
    furniture.traverse(child => child.userData.disposeMaterial?.dispose());
    furniture.clear();
    labels.clear();
    labelLayer.replaceChildren();

    for (const id of ['Meja 1', 'Meja 2', 'Rak']) {
      const placement = lab.placements[id];
      if (!placement) continue;
      const rack = id === 'Rak';
      const site = (rack ? wallSlots : floorSlots).find(slot => slot.id === placement.slot)!;
      const object = clone(rack ? 'wall-rack' : 'lab-table');
      object.position.set(site.x, rack ? 1.05 : 0, site.z);
      object.rotation.y = THREE.MathUtils.degToRad(placement.rotation);
      object.userData.item = id;
      objects.set(id, object);
      furniture.add(object);
    }

    for (const id of ['SW1', ...lab.pcs.map(pc => pc.id)]) {
      const placement = lab.placements[id];
      if (!placement) continue;
      const index = Number(placement.slot.split('-')[1]);
      const isSwitch = id === 'SW1';
      const parent = objects.get(isSwitch ? 'Rak' : `Meja ${Math.ceil(index / 2)}`);
      const slot = parent?.getObjectByName(isSwitch ? `SLOT_rack_${index}` : `SLOT_station_${(index - 1) % 2 + 1}`);
      if (!slot) continue;
      const assembly = new THREE.Group();
      assembly.userData.item = id;
      const device = clone(isSwitch ? 'switch-8p' : 'pc-tower');
      if (!isSwitch) {
        device.position.set(0.32, 0, 0.02);
        for (const [name, x, z] of [['monitor', -0.11, -0.14], ['keyboard', -0.1, 0.16], ['mouse', 0.16, 0.17]] as const) {
          const peripheral = clone(name);
          if (name === 'monitor') peripheral.name = 'desktop-monitor';
          peripheral.position.set(x, 0, z);
          assembly.add(peripheral);
        }
      }
      assembly.add(device);
      slot.add(assembly);
      objects.set(id, device);
    }

    furniture.updateMatrixWorld(true);
    const sw = objects.get('SW1');
    for (const [id, port] of Object.entries(lab.cables)) {
      const device = objects.get(id);
      const start = device && origin(device, 'PORT_eth0');
      const end = sw && origin(sw, `PORT_${port}`);
      if (!start || !end) continue;
      const route = new THREE.CatmullRomCurve3([
        start, start.clone().lerp(new THREE.Vector3(start.x, 0.07, start.z - 0.22), 0.92),
        new THREE.Vector3(end.x, 0.07, end.z + 0.26), end.clone().add(new THREE.Vector3(0, -0.07, 0.11)), end,
      ]);
      const cable = new THREE.Mesh(
        new THREE.TubeGeometry(route, 26, 0.019, 6, false),
        new THREE.MeshStandardMaterial({ color: link(lab, id) ? 0x18aa9f : 0xe88a69, roughness: 0.72 }),
      );
      cable.userData.item = id;
      cable.userData.cable = true;
      wireCurves.set(id, route);
      dynamicMeshes.push(cable);
      furniture.add(cable);
    }

    if (sw) {
      for (const [port, settings] of Object.entries(lab.ports)) {
        const pc = lab.pcs.find(item => lab.cables[item.id] === port);
        const node = sw.getObjectByName(`LED_${port}`);
        node?.traverse(child => {
          if (!(child instanceof THREE.Mesh) || !(child.material instanceof THREE.MeshStandardMaterial)) return;
          const baseMaterial = child.material;
          const led = baseMaterial.clone();
          led.color.set(pc && link(lab, pc.id) ? 0x42f5ab : settings.enabled ? 0x3d4c60 : 0xf15859);
          child.material = led;
          // The glow is local to this scene instance.
          child.userData.disposeMaterial = led;
        });
      }
    }

    for (const [id, object] of objects) {
      const point = object.getWorldPosition(new THREE.Vector3());
      point.y += id.startsWith('Meja') ? 0.53 : id === 'Rak' ? 0.43 : id === 'SW1' ? 0.17 : 0.42;
      label(id, point, () => cableTool ? actions.select(id) : actions.inspect(id), id === selection ? 'selected' : '');
    }
    colliders = [...objects.entries()].filter(([id]) => id.startsWith('Meja') || id === 'Rak')
      .map(([, object]) => new THREE.Box3().setFromObject(object));

    if (pending) {
      for (const slot of slotsFor(lab, pending)) {
        if (Object.entries(lab.placements).some(([id, p]) => id !== pending && p.slot === slot.id)) continue;
        const floor = floorSlots.find(site => site.id === slot.id);
        const wall = wallSlots.find(site => site.id === slot.id);
        const index = Number(slot.id.split('-')[1]);
        const desk = objects.get(`Meja ${Math.ceil(index / 2)}`);
        const rack = objects.get('Rak');
        const point = floor ? new THREE.Vector3(floor.x, 0.04, floor.z)
          : wall ? new THREE.Vector3(wall.x, 1.2, wall.z + 0.11)
            : slot.id.startsWith('desk') ? desk && origin(desk, `SLOT_station_${(index - 1) % 2 + 1}`)
              : rack && origin(rack, `SLOT_rack_${index}`);
        if (!point) continue;
        const dimensions = floor ? new THREE.Vector3(2.2, 0.04, 0.78) : wall ? new THREE.Vector3(0.7, 0.5, 0.06) : new THREE.Vector3(0.38, 0.05, 0.28);
        const slotRotation = floor ? THREE.MathUtils.degToRad(rotation) : desk ? desk.rotation.y : 0;
        targets.set(slot.id, { point, dimensions, rotation: slotRotation });
        const fill = new THREE.MeshBasicMaterial({ color: 0x1fffa8, transparent: true, opacity: 0.42, depthWrite: false });
        const line = new THREE.LineBasicMaterial({ color: 0xc4fff0, transparent: true, opacity: 1, depthTest: false });
        const pad = new THREE.Mesh(new THREE.BoxGeometry(dimensions.x, dimensions.y, dimensions.z), fill);
        pad.position.copy(point);
        pad.rotation.y = slotRotation;
        const edges = new THREE.EdgesGeometry(pad.geometry);
        // Two nested outlines read as a thicker border (WebGL ignores line width).
        for (const scale of [1, 1.035, 1.07]) {
          const outline = new THREE.LineSegments(edges, line);
          outline.scale.set(scale, scale === 1 ? 1 : 1.4, scale);
          pad.add(outline);
        }
        slotGroup.add(pad);
        slotPads.set(slot.id, { pad, fill, line });
        slotOutlines.push(line);
        const button = label(floor || wall ? slot.label : `Slot ${index}`, point.clone().add(new THREE.Vector3(0, 0.08, 0)), () => actions.place(slot.id), 'target');
        button.onmouseenter = () => preview(slot.id, rotation);
        button.onmouseleave = () => preview('', 0);
      }
    }
    if (walkActive()) aimAtScene();
    render();
  }

  function preview(slot: string, rotation: number, redraw = true) {
    currentSlot = slot;
    for (const [id, entry] of slotPads) {
      const active = id === slot;
      entry.fill.opacity = active ? 0.66 : 0.42;
      entry.fill.color.setHex(active ? 0x9dffd9 : 0x1fffa8);
    }
    const target = targets.get(slot);
    marker.visible = Boolean(target);
    if (ghost) ghost.visible = Boolean(target);
    if (target) {
      const slotRotation = slot.startsWith('floor') ? THREE.MathUtils.degToRad(rotation) : target.rotation;
      marker.position.copy(target.point);
      marker.scale.copy(target.dimensions);
      marker.rotation.y = slotRotation;
      if (ghost) {
        ghost.position.copy(target.point);
        ghost.rotation.y = slotRotation;
        if (slot.startsWith('wall')) ghost.position.add(new THREE.Vector3(0, -0.15, -0.11));
        if (slot.startsWith('desk')) ghost.position.add(new THREE.Vector3(0.32, 0, 0.02).applyAxisAngle(THREE.Object3D.DEFAULT_UP, slotRotation));
      }
    }
    if (redraw) render();
  }

  function setPointer(event: PointerEvent) {
    const bounds = renderer.domElement.getBoundingClientRect();
    aim.set((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
  }

  function updateDraft() {
    const object = endpoint && objects.get(endpoint.item);
    const start = object && origin(object, `PORT_${endpoint?.port}`);
    draft.visible = connector.visible = Boolean(start && !showcase);
    if (!start || showcase) return;
    const cursorRay = new THREE.Raycaster();
    cursorRay.setFromCamera(cameraMode === 3 ? aim : pointer, camera);
    const picked = cursorRay.intersectObject(furniture, true).find(hit => hit.object.parent?.userData.portId);
    const port = picked?.object.parent;
    let device = port;
    while (device && !device.userData.item) device = device.parent ?? undefined;
    const item = device?.userData.item;
    const portId = port?.userData.portId;
    const free = item === 'SW1' ? !Object.values(cables).includes(portId) : item && !cables[item];
    const eligible = picked && free && (item === 'SW1') !== (endpoint?.item === 'SW1')
      && (cameraMode === 3 || picked.point.distanceTo(position.clone().add(new THREE.Vector3(0, 1.55, 0))) <= 3);
    const end = eligible ? port!.getWorldPosition(new THREE.Vector3())
      : cameraMode === 3 ? cursorRay.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.13), new THREE.Vector3())
        ?? cursorRay.ray.at(4, new THREE.Vector3())
        : cursorRay.ray.at(cameraMode === 2 ? 2.1 : 0.65, new THREE.Vector3());
    const middle = start.clone().lerp(end, 0.5);
    middle.y -= Math.min(0.42, start.distanceTo(end) * 0.22);
    const curve = new THREE.QuadraticBezierCurve3(start, middle, end);
    const vertices = draft.geometry.getAttribute('position');
    curve.getPoints(24).forEach((point, i) => vertices.setXYZ(i, point.x, point.y, point.z));
    vertices.needsUpdate = true;
    connector.position.copy(end);
    connector.lookAt(middle);
    (connector.material as THREE.MeshStandardMaterial).emissive.setHex(eligible ? 0x4efebe : 0);
  }

  function effect(item: string, kind: 'place' | 'plug' | 'unplug', port?: string) {
    if (reduced) return;
    const object = objects.get(item);
    if (!object) return;
    const target = kind === 'place' ? object : accent;
    const location = kind === 'place' ? object.position.clone() : origin(object, `PORT_${port}`);
    if (!location) return;
    const direction = kind === 'place' ? new THREE.Vector3(0, 0.14, 0)
      : new THREE.Vector3(0, 0, item === 'SW1' ? 0.16 : -0.16).applyQuaternion(object.getWorldQuaternion(new THREE.Quaternion()));
    if (kind !== 'place') { accent.visible = true; accent.position.copy(location); accent.lookAt(location.clone().add(direction)); }
    workUntil = performance.now() + 500;
    const id = ++tween;
    let start: number | undefined;
    const tick = (now: number) => {
      if (id !== tween) return;
      start ??= now;
      const fraction = reduced ? 1 : Math.min((now - start) / (kind === 'place' ? 200 : 150), 1);
      target.position.copy(location).addScaledVector(direction, kind === 'unplug' ? fraction : (1 - fraction) ** 2);
      if (fraction < 1) requestAnimationFrame(tick);
      else accent.visible = false;
      render();
    };
    requestAnimationFrame(tick);
  }

  function hit(): Pick | null {
    const closest = ray.intersectObject(furniture, true)[0];
    if (!closest || (cameraMode !== 3 && closest.point.distanceTo(position.clone().add(new THREE.Vector3(0, 1.55, 0))) > 3)) return null;
    let node = closest?.object as THREE.Object3D | undefined;
    let port = '';
    while (node) {
      if (node.userData.portId) port = node.userData.portId;
      if (node.userData.item) return { item: String(node.userData.item), port, cable: Boolean(node.userData.cable), distance: closest.distance };
      node = node.parent ?? undefined;
    }
    return null;
  }

  function targetSlot(picked: Pick | null) {
    let best = '';
    let nearest = Infinity;
    const eye = position.clone().add(new THREE.Vector3(0, 1.55, 0));
    for (const [slot, target] of targets) {
      const extent = target.dimensions.clone();
      if (slot.startsWith('floor') && itemRotation % 180) extent.set(target.dimensions.z, extent.y, target.dimensions.x);
      if (slot.startsWith('rack')) extent.set(0.33, 0.056, 0.24);
      const box = new THREE.Box3().setFromCenterAndSize(target.point, extent);
      const point = ray.ray.intersectBox(box, new THREE.Vector3());
      if (!point || (cameraMode !== 3 && eye.distanceTo(point) > 3)) continue;
      if (slot.startsWith('floor') && Math.abs(position.x - target.point.x) < extent.x / 2 + 0.25
        && Math.abs(position.z - target.point.z) < extent.z / 2 + 0.25) continue;
      const distance = ray.ray.origin.distanceTo(point);
      const support = slot.startsWith('rack') ? 'Rak' : slot.startsWith('desk') ? `Meja ${Math.ceil(Number(slot.slice(5)) / 2)}` : '';
      if (distance < nearest && (!picked || picked.item === support || distance <= picked.distance + 0.07)) {
        best = slot;
        nearest = distance;
      }
    }
    return best;
  }

  function aimAtScene() {
    ray.setFromCamera(cameraMode === 3 ? aim : pointer, camera);
    const picked = hit();
    const slot = activeItem ? targetSlot(picked) : '';
    preview(slot, itemRotation, false);
    const portFree = Boolean(picked?.port && (picked.item === 'SW1' ? !Object.values(cables).includes(picked.port) : !cables[picked.item]));
    const canPull = Boolean(!activeItem && !cableTool && portFree && cablesLeft > 0);
    const name = picked ? picked.cable ? `Kabel ${picked.item}` : picked.port ? `${picked.item}/${picked.port}` : picked.item : '';
    aimText.textContent = activeItem ? slot ? `✓ ${activeItem} · ${touchMode ? 'Ketuk Pasang' : 'Klik kanan untuk pasang'}` : `${activeItem} · Bidik slot kosong dalam jangkauan`
      : cableTool ? picked?.port ? `${name} · ${touchMode ? 'Ketuk Sambung' : 'Klik kanan untuk sambung'}` : 'Kabel Ethernet · Bidik port'
      : name ? `${touchMode ? 'Buka' : 'E'} · Periksa ${name}${canPull && !touchMode ? ' · Klik kanan: tarik kabel' : ''}` : '';
    const state: AimState = {
      label: activeItem ? 'Pasang' : cableTool ? 'Sambung' : 'Buka',
      ready: activeItem ? Boolean(slot) : cableTool ? Boolean(picked?.port) : Boolean(picked && !picked.cable),
      removable: Boolean(picked),
      cable: canPull,
      target: name,
    };
    const signature = JSON.stringify(state);
    if (signature !== lastAim) {
      lastAim = signature;
      actions.aim?.(state);
    }
    return picked;
  }

  /** Walking input is live with a captured mouse, or with touch controls while nothing covers the room. */
  function walkActive() {
    return locked || (touchMode && cameraMode !== 3 && !showcase && !inspecting && actions.canWalk());
  }

  /** Runs the contextual action: place, connect, or (optionally) open the aimed device. */
  function act(picked: Pick | null, openDevice: boolean) {
    if (currentSlot) actions.place(currentSlot);
    else if (cableTool && picked?.port) actions.port(picked.item, picked.port);
    else if (!activeItem && !cableTool && !openDevice && picked?.port) {
      actions.port(picked.item, picked.port);
    } else if (activeItem || cableTool) actions.message(activeItem ? 'Tidak ada slot pemasangan yang valid dalam jangkauan.' : 'Bidik port Ethernet yang kosong.');
    else if (openDevice && picked && !picked.cable) {
      pause();
      workUntil = performance.now() + 650;
      actions.inspect(picked.item, picked.port);
      return;
    } else if (openDevice) actions.message('Bidik perangkat dalam jangkauan untuk membukanya.');
    workUntil = performance.now() + 650;
  }

  function primary() {
    if (!walkActive()) return;
    act(aimAtScene(), true);
  }

  function pullCable() {
    if (!walkActive()) return;
    const picked = aimAtScene();
    if (!picked?.port) return actions.message('Bidik port Ethernet yang kosong.');
    actions.port(picked.item, picked.port);
    workUntil = performance.now() + 650;
  }

  function holdStart() {
    if (!walkActive()) return;
    const picked = removalTarget(aimAtScene());
    if (!picked) return actions.message('Bidik perangkat, kabel, atau furnitur yang bisa dicopot.');
    held = { target: picked, started: performance.now(), start: new THREE.Vector2() };
    holdBar.value = 0;
    holdBar.hidden = false;
  }

  function look(dx: number, dy: number) {
    if (!walkActive()) return;
    yaw -= dx * 0.0042;
    pitch = THREE.MathUtils.clamp(pitch - dy * 0.0042, -1.35, 1.35);
    updateCamera();
    aimAtScene();
    render();
  }

  function move(x: number, y: number) {
    if (!walkActive()) stick.set(0, 0);
    else stick.set(x, y);
  }

  function setTouch(enabled: boolean) {
    touchMode = enabled;
    host.classList.toggle('touch', enabled);
    stick.set(0, 0);
    if (enabled && document.pointerLockElement === canvas) { releasing = true; document.exitPointerLock(); }
    lastAim = '';
    if (!showcase) aimAtScene();
  }

  function clearHold() {
    if (held) actions.hold?.(0);
    held = undefined;
    holdBar.hidden = true;
  }

  function removalTarget(picked: Pick | null) {
    if (!picked?.port || picked.cable) return picked;
    const peer = picked.item === 'SW1' ? Object.keys(cables).find(id => cables[id] === picked.port)
      : cables[picked.item] ? picked.item : undefined;
    return peer ? { ...picked, item: peer, cable: true } : picked;
  }

  function pause() {
    keys.clear();
    stick.set(0, 0);
    clearHold();
    if (document.pointerLockElement === canvas) { releasing = true; document.exitPointerLock(); }
  }

  function resume() {
    if (cameraMode !== 3 && actions.canWalk() && !touchMode) void canvas.requestPointerLock()?.catch(() => {});
    else canvas.focus();
  }

  function menuCamera() {
    pause();
    showcase = true;
    controls.enabled = false;
    display.visible = true;
    labelLayer.hidden = true;
    furniture.visible = player.visible = false;
    interior.visible = false;
    camera.position.set(2.35, 1.85, 2);
    camera.lookAt(0, 0.87, -1.35);
    render();
  }

  function intro(duration: number) {
    menuCamera();
    if (reduced) return;
    let start: number | undefined;
    const track = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.6, 1.66, 2.3),
      new THREE.Vector3(1.5, 1.54, 0.95),
      new THREE.Vector3(0.25, 1.47, 0.15),
    ]);
    const focus = new THREE.Vector3(0, 0.9, -1.4);
    const tick = (now: number) => {
      if (!showcase) return;
      start ??= now;
      const progress = Math.min((now - start) / duration, 1);
      camera.position.copy(track.getPointAt(progress));
      camera.lookAt(focus);
      render();
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function updateCamera() {
    const eye = position.clone().add(new THREE.Vector3(0, 1.55, 0));
    const direction = new THREE.Vector3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    const target = eye.clone().addScaledVector(direction, 4);
    camera.position.copy(eye);
    if (cameraMode === 2) {
      const offset = new THREE.Vector3(0.52, 0.36, 1.65).applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw);
      const desired = eye.clone().add(offset);
      desired.x = THREE.MathUtils.clamp(desired.x, -2.84, 2.84);
      desired.z = THREE.MathUtils.clamp(desired.z, -2.84, 2.84);
      const path = desired.clone().sub(eye);
      const obstruction = new THREE.Ray(eye, path.clone().normalize());
      for (const box of colliders) {
        const point = obstruction.intersectBox(box, new THREE.Vector3());
        if (point && eye.distanceTo(point) < eye.distanceTo(desired)) {
          desired.copy(point).lerp(eye, 0.12);
        }
      }
      camera.position.copy(desired);
    }
    camera.lookAt(target);
    player.visible = cameraMode !== 1 && camera.position.distanceTo(position) > 1.65;
    camera.updateMatrixWorld();
  }

  function mode(next: CameraMode) {
    pause();
    showcase = false;
    display.visible = false;
    furniture.visible = true;
    cameraMode = next;
    host.dataset.camera = String(next);
    controls.enabled = next === 3;
    hud.hidden = next === 3;
    labelLayer.hidden = next !== 3;
    interior.visible = next !== 3;
    player.visible = next !== 1;
    preview('', 0, false);
    actions.camera(next);
    if (next === 3) reset();
    else {
      updateCamera();
      if (walkActive()) aimAtScene();
      render();
    }
  }

  function restart() {
    position.set(0, 0, 2.65);
    player.position.copy(position);
    yaw = 0;
    pitch = -0.15;
    mode(1);
  }

  function editable(target: EventTarget | null) {
    return target instanceof HTMLElement && Boolean(target.closest('input, textarea, select, [contenteditable], dialog'));
  }

  document.addEventListener('keydown', event => {
    if (showcase) return;
    const walking = walkActive();
    if (editable(event.target) || (cameraMode !== 3 && !walking) || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (walking && ['w', 'a', 's', 'd'].includes(key)) {
      event.preventDefault();
      keys.add(key);
    }
    if (event.repeat) return;
    if (key === 'r') actions.rotate();
    if (key === 'e' && walking) {
      const picked = aimAtScene();
      if (picked && !picked.cable) {
        pause();
        workUntil = performance.now() + 650;
        actions.inspect(picked.item, picked.port);
      }
    }
  });
  document.addEventListener('keyup', event => keys.delete(event.key.toLowerCase()));
  document.addEventListener('pointerlockchange', () => {
    const wasLocked = locked;
    locked = document.pointerLockElement === canvas && cameraMode !== 3;
    host.classList.toggle('mouse-locked', locked);
    if (!locked) {
      keys.clear();
      clearHold();
      if (wasLocked && !releasing && cameraMode !== 3) actions.interrupted();
    }
    releasing = false;
  });
  document.addEventListener('pointerlockerror', () => actions.message('Kontrol mouse tidak tersedia. Gunakan kamera 3 untuk menata lab.'));
  document.addEventListener('mousemove', event => {
    if (!locked) return;
    yaw -= event.movementX * 0.0024;
    pitch = THREE.MathUtils.clamp(pitch - event.movementY * 0.0024, -1.35, 1.35);
    updateCamera();
    aimAtScene();
    render();
  });
  document.addEventListener('pointerup', event => { if (event.button === 0) clearHold(); });
  canvas.addEventListener('pointerleave', () => { if (cameraMode === 3) clearHold(); });
  window.addEventListener('blur', pause);
  canvas.addEventListener('wheel', event => {
    if (!locked) return;
    event.preventDefault();
    actions.scroll(Math.sign(event.deltaY));
  }, { passive: false });
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('pointermove', event => {
    if (cameraMode !== 3) return;
    if (held && held.start.distanceTo(new THREE.Vector2(event.clientX, event.clientY)) > 6) clearHold();
    setPointer(event);
    aimAtScene();
    if (activeItem || endpoint) render();
  });
  canvas.addEventListener('pointerdown', event => {
    if (showcase) return;
    if (cameraMode !== 3 && !locked) {
      if (event.button === 0) resume();
      return;
    }
    if (cameraMode === 3) {
      setPointer(event);
      tap = { started: performance.now(), start: new THREE.Vector2(event.clientX, event.clientY) };
    }
    const picked = aimAtScene();
    if (event.button === 2) act(picked, false);
    else if (event.button === 0 && picked) {
      held = { target: removalTarget(picked)!, started: performance.now(), start: new THREE.Vector2(event.clientX, event.clientY) };
      holdBar.value = 0;
      holdBar.hidden = false;
    }
  });
  canvas.addEventListener('dblclick', () => {
    if (cameraMode === 3) {
      const picked = aimAtScene();
      if (picked) {
        actions.inspect(picked.item, picked.port);
      }
    }
  });
  canvas.addEventListener('pointerup', event => {
    const started = tap;
    tap = undefined;
    if (cameraMode !== 3 || event.button !== 0 || !started || inspecting) return;
    if (performance.now() - started.started > 280 || started.start.distanceTo(new THREE.Vector2(event.clientX, event.clientY)) > 6) return;
    setPointer(event);
    const picked = aimAtScene();
    // A tap stands in for right-click on touch screens: place the held item or connect the cable.
    if (activeItem || cableTool) {
      if (event.pointerType !== 'mouse') act(picked, false);
      return;
    }
    if (picked && !picked.cable) actions.inspect(picked.item, picked.port);
  });

  let lastTime = 0;
  function animate(now: number) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (inspecting) return;
    if (showcase) {
      const visible = reduced || Math.floor(now / 730) % 2 === 0;
      if (statusLED.visible !== visible) { statusLED.visible = visible; render(); }
      return;
    }
    let moved = false;
    const walking = walkActive();
    if (!walking) stick.set(0, 0);
    if (walking && (keys.size || stick.lengthSq() > 0)) {
      const strafe = Number(keys.has('d')) - Number(keys.has('a')) + stick.x;
      const forward = Number(keys.has('w')) - Number(keys.has('s')) + stick.y;
      // Keys walk at full speed; the joystick scales speed with how far it is pushed.
      const direction = new THREE.Vector3(strafe, 0, -forward);
      if (direction.length() > 1) direction.normalize();
      const motion = direction.applyAxisAngle(THREE.Object3D.DEFAULT_UP, yaw).multiplyScalar(dt * 2.45);
      const previous = position.clone();
      for (const axis of ['x', 'z'] as const) {
        const next = position.clone();
        next[axis] = THREE.MathUtils.clamp(next[axis] + motion[axis], -2.72, 2.72);
        const blocked = colliders.some(box => next.x > box.min.x - 0.25 && next.x < box.max.x + 0.25
          && next.z > box.min.z - 0.25 && next.z < box.max.z + 0.25);
        if (!blocked) position[axis] = next[axis];
      }
      moved = !previous.equals(position);
    }
    if (held) {
      const picked = removalTarget(aimAtScene());
      if (!picked || picked.item !== held.target.item || picked.cable !== held.target.cable || picked.port !== held.target.port) clearHold();
      else {
        holdBar.value = now - held.started;
        actions.hold?.(Math.min(holdBar.value / 600, 1));
        if (holdBar.value >= 600) {
          clearHold();
          workUntil = now + 650;
          actions.remove(picked.item, picked.cable);
        }
      }
    }
    if (slotOutlines.length && !reduced) {
      const glow = 0.8 + 0.2 * Math.sin(now * 0.005);
      for (const line of slotOutlines) line.opacity = glow;
      render();
    }
    if (cameraMode === 3) return;
    player.position.copy(position);
    player.rotation.y = yaw + Math.PI;
    const animation = now < workUntil ? 'Work' : moved ? 'Walk' : 'Idle';
    if (animation !== playing) {
      clips.get(playing)?.fadeOut(0.18);
      clips.get(animation)?.reset().fadeIn(0.18).play();
      playing = animation;
    }
    if (moved || cameraMode === 2) {
      mixer.update(dt);
      updateCamera();
      if (walking) aimAtScene();
      render();
    }
  }

  function pulse(trace?: Trace) {
    if (reduced) return;
    const id = ++pulseId;
    const path = trace?.pc && wireCurves.get(trace.pc);
    dot.visible = Boolean(path);
    if (!path) return render();
    let start: number | undefined;
    const frame = (now: number) => {
      if (id !== pulseId) return;
      start ??= now;
      const progress = Math.min(Math.max((now - start) / 570, 0), 1);
      dot.position.copy(path.getPointAt(trace?.reverse ? 1 - progress : progress));
      dot.visible = progress < 1;
      render();
      if (dot.visible) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  controls.addEventListener('change', render);
  new ResizeObserver(size).observe(host);
  size();
  restart();
  requestAnimationFrame(animate);
  canvas.tabIndex = 0;
  return {
    update, reset: () => mode(3), restart, mode, pause, focus, inspect, pulse, menuCamera, intro, resume, effect,
    touch: setTouch, move, look, primary, pullCable, holdStart, holdEnd: clearHold,
    reduceMotion: value => { reduced = value; },
    soundPosition: item => {
      const object = item && objects.get(item);
      if (!object) return;
      const point = object.getWorldPosition(new THREE.Vector3());
      const local = camera.worldToLocal(point);
      return { pan: THREE.MathUtils.clamp(local.x / 3, -1, 1), gain: 1 / (1 + local.length() * 0.19) };
    },
  };
}

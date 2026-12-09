export type StickVector = { x: number; y: number };

/**
 * Converts a joystick drag offset (screen pixels) into a movement vector.
 * `x` strafes right, `y` walks forward. The length grows from 0 at the dead zone
 * to 1 at the rim, so a small push walks slowly for aiming at dense ports.
 */
export function stickVector(dx: number, dy: number, radius: number, deadZone = 0.12): StickVector {
  const length = Math.hypot(dx, dy);
  if (radius <= 0 || length === 0 || length / radius <= deadZone) return { x: 0, y: 0 };
  const magnitude = (Math.min(length / radius, 1) - deadZone) / (1 - deadZone);
  return { x: (dx / length) * magnitude || 0, y: (-dy / length) * magnitude || 0 };
}

export type TouchState = {
  label: string;
  ready: boolean;
  removable: boolean;
  cable: boolean;
  rotate: boolean;
  cancel: boolean;
};

export type TouchHandlers = {
  move(x: number, y: number): void;
  look(dx: number, dy: number): void;
  primary(): void;
  cable(): void;
  holdStart(): void;
  holdEnd(): void;
  rotate(): void;
  cancel(): void;
};

export type TouchControls = {
  update(state: Partial<TouchState>): void;
  hold(fraction: number): void;
  configure(options: { floating: boolean }): void;
  reset(): void;
};

/** Two-thumb HUD: joystick on the lower left, look area on the right, action cluster on the lower right. */
export function createTouchControls(host: HTMLElement, handlers: TouchHandlers): TouchControls {
  const root = document.createElement('div');
  root.className = 'touch-hud';
  root.innerHTML = `
    <div class="touch-look" aria-hidden="true"></div>
    <div class="touch-stick" aria-hidden="true"><div class="stick-base"><div class="stick-knob"></div></div></div>
    <div class="touch-actions" aria-label="Tombol aksi">
      <button type="button" class="touch-button touch-secondary" data-touch="rotate" hidden>Putar 90°</button>
      <button type="button" class="touch-button touch-secondary touch-cable" data-touch="cable" hidden>Tarik kabel</button>
      <button type="button" class="touch-button touch-secondary touch-cancel" data-touch="cancel" aria-label="Batal" hidden>×</button>
      <button type="button" class="touch-button touch-remove" data-touch="remove" hidden>Copot</button>
      <button type="button" class="touch-button touch-primary" data-touch="primary" data-ready="false">Buka</button>
    </div>`;
  host.append(root);

  const lookZone = root.querySelector<HTMLElement>('.touch-look')!;
  const stickZone = root.querySelector<HTMLElement>('.touch-stick')!;
  const base = root.querySelector<HTMLElement>('.stick-base')!;
  const knob = root.querySelector<HTMLElement>('.stick-knob')!;
  const primary = root.querySelector<HTMLButtonElement>('[data-touch="primary"]')!;
  const remove = root.querySelector<HTMLButtonElement>('[data-touch="remove"]')!;
  const cable = root.querySelector<HTMLButtonElement>('[data-touch="cable"]')!;
  const rotate = root.querySelector<HTMLButtonElement>('[data-touch="rotate"]')!;
  const cancel = root.querySelector<HTMLButtonElement>('[data-touch="cancel"]')!;

  let floating = true;
  let stickPointer: number | undefined;
  let center = { x: 0, y: 0 };
  let lookPointer: number | undefined;
  let last = { x: 0, y: 0 };
  let removePointer: number | undefined;

  function capture(element: HTMLElement, event: PointerEvent) {
    event.preventDefault();
    try { element.setPointerCapture(event.pointerId); } catch {}
  }

  function drag(event: PointerEvent) {
    const radius = base.offsetWidth / 2;
    const dx = event.clientX - center.x;
    const dy = event.clientY - center.y;
    const length = Math.hypot(dx, dy);
    const scale = length > radius ? radius / length : 1;
    knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
    const vector = stickVector(dx, dy, radius);
    handlers.move(vector.x, vector.y);
  }

  function releaseStick() {
    if (stickPointer === undefined) return;
    stickPointer = undefined;
    knob.style.transform = '';
    base.style.left = base.style.top = base.style.bottom = '';
    root.classList.remove('stick-active');
    handlers.move(0, 0);
  }

  stickZone.addEventListener('pointerdown', event => {
    if (stickPointer !== undefined) return;
    capture(stickZone, event);
    stickPointer = event.pointerId;
    root.classList.add('stick-active');
    if (floating) {
      // The base appears under the thumb, kept fully inside the zone.
      const zone = stickZone.getBoundingClientRect();
      const half = base.offsetWidth / 2;
      const x = Math.min(Math.max(event.clientX - zone.left, half), zone.width - half);
      const y = Math.min(Math.max(event.clientY - zone.top, half), zone.height - half);
      base.style.left = `${x - half}px`;
      base.style.top = `${y - half}px`;
      base.style.bottom = 'auto';
    }
    const bounds = base.getBoundingClientRect();
    center = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
    drag(event);
  });
  stickZone.addEventListener('pointermove', event => { if (event.pointerId === stickPointer) drag(event); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    stickZone.addEventListener(type, event => { if (event.pointerId === stickPointer) releaseStick(); });
  }

  lookZone.addEventListener('pointerdown', event => {
    if (lookPointer !== undefined) return;
    capture(lookZone, event);
    lookPointer = event.pointerId;
    last = { x: event.clientX, y: event.clientY };
  });
  lookZone.addEventListener('pointermove', event => {
    if (event.pointerId !== lookPointer) return;
    handlers.look(event.clientX - last.x, event.clientY - last.y);
    last = { x: event.clientX, y: event.clientY };
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    lookZone.addEventListener(type, event => { if (event.pointerId === lookPointer) lookPointer = undefined; });
  }

  // Buttons react on pointerup so they work while the other thumb holds the joystick.
  function tapButton(button: HTMLButtonElement, action: () => void) {
    let pointer: number | undefined;
    button.addEventListener('pointerdown', event => { capture(button, event); pointer = event.pointerId; });
    button.addEventListener('pointerup', event => {
      if (event.pointerId !== pointer) return;
      pointer = undefined;
      const bounds = button.getBoundingClientRect();
      const inside = event.clientX >= bounds.left - 12 && event.clientX <= bounds.right + 12
        && event.clientY >= bounds.top - 12 && event.clientY <= bounds.bottom + 12;
      if (inside) action();
    });
    button.addEventListener('pointercancel', () => { pointer = undefined; });
    // Keyboard activation (Enter / Space) arrives as a click without pointer details.
    button.addEventListener('click', event => { if (event.detail === 0) action(); });
  }
  tapButton(primary, () => handlers.primary());
  tapButton(cable, () => handlers.cable());
  tapButton(rotate, () => handlers.rotate());
  tapButton(cancel, () => handlers.cancel());

  function releaseRemove() {
    if (removePointer === undefined) return;
    removePointer = undefined;
    remove.classList.remove('holding');
    remove.style.setProperty('--hold', '0');
    handlers.holdEnd();
  }
  remove.addEventListener('pointerdown', event => {
    if (removePointer !== undefined) return;
    capture(remove, event);
    removePointer = event.pointerId;
    remove.classList.add('holding');
    handlers.holdStart();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    remove.addEventListener(type, event => { if (event.pointerId === removePointer) releaseRemove(); });
  }
  root.addEventListener('contextmenu', event => event.preventDefault());

  return {
    update(state) {
      if (state.label !== undefined) primary.textContent = state.label;
      if (state.ready !== undefined) primary.dataset.ready = String(state.ready);
      if (state.removable !== undefined) {
        remove.hidden = !state.removable && removePointer === undefined;
      }
      if (state.cable !== undefined) cable.hidden = !state.cable;
      if (state.rotate !== undefined) rotate.hidden = !state.rotate;
      if (state.cancel !== undefined) cancel.hidden = !state.cancel;
    },
    hold(fraction) {
      remove.style.setProperty('--hold', String(fraction));
      if (fraction === 0 && removePointer !== undefined) {
        remove.classList.remove('holding');
        removePointer = undefined;
      }
    },
    configure(options) {
      floating = options.floating;
      root.classList.toggle('stick-floating', floating);
      releaseStick();
    },
    reset() {
      releaseStick();
      lookPointer = undefined;
      releaseRemove();
    },
  };
}

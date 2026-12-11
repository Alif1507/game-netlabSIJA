# SIJA NetLab 3D

A browser-based networking lab for SIJA students. The classroom release includes **Ruang instalasi** (IPv4 and Ethernet) and **Lab bersama** (access VLANs and broadcast isolation). The game interface is in Indonesian. Version 5 adds touch play on tablets and phones next to the desktop controls.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. Choose **Masuk ke lab** to enable sound and request fullscreen, then **Mulai praktik** or **Lanjutkan**. **Pengaturan** stores volume, mute, reduced-motion, and touch-control preferences in the browser. During play, **Esc** (or **Jeda** on touch screens) dismisses the active action or panel before opening the pause menu. Switching the tab to the background also pauses the game.

Audio files in `soundtrack/` repeat as a playlist. **Pengaturan** has a separate music volume and shuffle switch. Press **M** during gameplay to mute or restore all game audio. Entering a room plays a silent intro that can be skipped with **Lewati cutscene** or **Esc**.

Run `npm test` for the simulator and joystick checks or `npm run build` to type-check and create the static site in `dist/`. Use `npm run preview` to play the built site locally. To try it on a phone, run `npm run dev -- --host 0.0.0.0` and open the network URL on a device in the same Wi-Fi.

## Play

1. In **Inventaris**, select a table or rack and choose a placement. Install the PCs and switch in their slots.
2. Select a PC's **eth0**, then select a free switch port. Open **Modul** to find the ticket and IP addresses.
3. Save IPv4 settings. In the second room, configure VLANs in **Konsol SW1**. Use `?` to list the supported commands for the current mode.
4. Predict the outcome and run a ping. Use **Langkah berikutnya** to follow the packets. Run a broadcast to inspect which PCs receive the frame.
5. Choose **Serahkan lab** to check the latest configuration. Pass Level 1 to unlock Level 2. Add a repair note and download the report from **Hasil lab**.

### Room controls (desktop)

- Press **V** to cycle cameras or **F1** (first-person), **F2** (follow technician), and **F3** (room overview). Camera changes keep your place in the room.
- Click the room to capture the mouse. Walk with **WASD**, aim with the mouse, and press **E** to inspect a device. Press **Tab** (or the **Lepas kursor** button) to release or lock the cursor without pausing, and **Esc** to cancel an action or open the pause menu.
- Press **1–9** (or scroll while walking) to select a hotbar item. Press **R** to rotate a table. Right-click a valid slot to place the item or right-click two free ports with **Kabel** selected to connect them. Hold the left button on a device or cable for 0.6 seconds to remove it.
- In the overview, drag with the middle button to orbit, drag with the left button to pan, and scroll to zoom. Double-click a device or use **Fokus port** for a close-up. Placement and cabling also work through the HTML panels.

### Room controls (touch)

Touch mode turns on automatically on devices whose main pointer is a finger. Force it on or off with **Pengaturan → Mode sentuh**. Landscape orientation gives the widest view.

- **Joystick (bottom left):** walk. A short push walks slowly for aiming at dense ports; the rim walks at full speed. The joystick follows your thumb by default or stays fixed, depending on **Posisi joystick**.
- **Look area (right side):** drag one finger to turn the view. **Sensitivitas kamera sentuh** and **Balik sumbu vertikal** adjust it.
- **Main button (bottom right):** changes with the context. It shows **Pasang** while holding furniture or a device, **Sambung** while holding a cable over a port, and **Buka** with empty hands to open the aimed device.
- **Copot:** hold for 0.6 seconds while the ring fills to remove the aimed device, cable, or furniture.
- **Putar 90°** appears while placing a table, and **×** cancels a pending item or cable.
- Tap a hotbar slot to select an item. Tap **1 2 3** in the top-right to switch cameras. In the overview, drag one finger to pan, pinch to zoom, drag two fingers to orbit, tap a slot or port to place or connect, tap a device to inspect it, and hold to remove it.
- **Getaran haptik** adds short vibrations for placing, connecting, removing, and rejected actions on devices that support it.

Progress autosaves in the current browser. The game simulates traffic locally.

The [version 5 game design](docs/SIJA-NetLab-3D_version5.md), the [version 4 design](docs/SIJA-NetLab-3D_version4.md) (device inspection, simulation rules, and acceptance checks), and the [model pack](docs/SIJA-NetLab-3D-Models/README.md) are under `docs/`.

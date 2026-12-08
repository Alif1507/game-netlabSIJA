# SIJA NetLab 3D — paket model

Dua belas model GLB mandiri untuk merakit ruangan dan perangkat di tujuh modul SIJA. Semua geometri, warna, teks, dan animasi disimpan di dalam GLB. Satuan meter, sumbu Y ke atas dalam glTF. Bagian depan perangkat menghadap +Z. File preview memperlihatkan contoh penempatan.

| Model dalam models/ | Cara memakai |
|---|---|
| floor-module.glb | Ubin lantai 3 × 3 m. Permukaan jalan di Y = 0. Gandakan untuk memperluas lab. |
| wall-module.glb | Dinding lebar 3 m, tinggi 2,7 m. Putar kelipatan 90° untuk membentuk denah. |
| lab-table.glb | Meja dua workstation, panjang 2,2 m. SLOT_station_1 dan SLOT_station_2 berada di permukaan meja. |
| wall-rack.glb | Rak dinding terbuka dengan empat titik pemasangan, SLOT_rack_1 sampai SLOT_rack_4. Tempel sisi belakang ke dinding. |
| pc-tower.glb | PC dengan port Ethernet di panel belakang, PORT_eth0. |
| monitor.glb | Monitor dengan dudukan dan tampilan terminal. |
| keyboard.glb | Keyboard desktop untuk tiap workstation. |
| mouse.glb | Mouse desktop untuk tiap workstation. |
| switch-8p.glb | Switch dengan delapan port depan, PORT_p1 sampai PORT_p8. |
| router-2p.glb | Router dengan dua port depan, PORT_eth0 dan PORT_eth1. |
| patch-cable.glb | Contoh patch cord lengkap dengan dua kepala RJ45 untuk inventaris dan inspeksi dekat. |
| player-technician.glb | Teknisi berseragam SIJA dengan pivot tubuh, lengan, siku, kaki, dan lutut. |

## Merakit

1. Muat GLB sebagai satu scene menggunakan GLTFLoader. Pertahankan seluruh scene di dalam satu group agar origin penempatan tetap benar. Untuk mengedit geometri di Blender, gunakan File → Import → glTF 2.0.
2. Untuk workstation, buat group di masing-masing slot meja. Letakkan monitor di tengah, tower di samping, lalu keyboard dan mouse di depan. Untuk rak, jadikan scene perangkat anak dari node SLOT_rack yang dipilih pada posisi lokal (0, 0, 0).
3. Sebuah node PORT memiliki geometri soket sebagai anak dan properti portId. Setelah raycast mengenai geometri, telusuri parent sampai menemukan userData.portId. Simpan koneksi sebagai pasangan ID instance dan ID port agar dua switch dengan nama port yang sama dapat dibedakan.
4. Pakai posisi dunia kedua node PORT sebagai titik ujung kabel terpasang. Buat jalurnya memakai kurva dan TubeGeometry, lalu perbarui saat furnitur bergerak. Bentuk patch-cable.glb adalah contoh kabel statis. Node LED dengan akhiran ID port bisa diberi material sesuai status simulasi. Saat mengubah warna satu lampu, clone material lebih dulu agar lampu lain tidak ikut berubah.
5. Karakter menggunakan hierarki bagian tubuh kaku. Mainkan klip Idle saat diam, Walk saat bergerak, dan Work saat berinteraksi. Walk berjalan di tempat. Controller game mengatur perpindahan pemain, collision, dan arah hadap.

## Contoh animasi di Three.js

```js
const { scene: player, animations } = await loader.loadAsync("models/player-technician.glb");
scene.add(player);
const mixer = new THREE.AnimationMixer(player);
const actions = Object.fromEntries(animations.map(clip => [clip.name, mixer.clipAction(clip)]));
actions.Idle.play();
// Di render loop, panggil mixer.update(deltaSeconds).
// Saat bergerak, mulai Walk dan lakukan transisi dari Idle.
```

Model menyediakan geometri dan titik interaksi. Pemilihan port, simulasi paket, kontrol karakter, dan penilaian level diimplementasikan oleh aplikasi game.

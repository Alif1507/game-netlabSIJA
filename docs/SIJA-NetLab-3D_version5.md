# SIJA NetLab 3D
## Dokumen desain game dan panduan implementasi web (Desktop & Mobile)

**Premis.** Pukul 07.15, ruang praktik baru dibuka. Empat komputer sudah datang, switch masih di kardus, dan guru meminta jaringan siap sebelum kelas dimulai. Pemain masuk ke ruangan sebagai teknisi yang berjalan menggunakan WASD di desktop atau joystick virtual di perangkat seluler. Pemain membaca tiket kerja, memilih posisi meja dan rak, memasang kabel, mengatur perangkat, lalu menyerahkan bukti bahwa lab berfungsi. Setiap level menghadirkan satu ruangan dan satu pekerjaan teknisi jaringan yang berbeda.

**Pemain dan target.** Siswa Sistem Informatika, Jaringan dan Aplikasi (SIJA) bermain sendiri melalui browser laptop, PC sekolah, tablet, maupun ponsel pintar. Setelah menyelesaikan rangkaian level, siswa dapat menerjemahkan modul praktik menjadi topologi fisik, mengonfigurasi jaringan, serta menjelaskan hasil pengujiannya. Nama game dan urutan modul di bawah merupakan usulan yang bisa disesuaikan oleh guru.

## Dari judul ke ruang praktik

**Start Menu.** Buka game dengan kamera diam menghadap meja teknisi di lab sebelum kelas dimulai. LED switch berkedip pelan di belakang judul *SIJA NetLab 3D*. Tampilkan satu aksi utama, **Masuk ke lab**, yang bisa dipilih dengan klik, ketuk (tap), atau Enter. Pada aksi ini, minta fullscreen untuk elemen yang membungkus seluruh game, termasuk HUD dan menu, serta aktifkan audio. Pada perangkat seluler, sarankan orientasi lanskap untuk ruang pandang optimal dan gunakan tinggi viewport dinamis (`100dvh`) jika fullscreen dibatasi browser (seperti iOS Safari). Sediakan tombol **Layar penuh** untuk mencoba lagi pada perangkat yang mendukung.

**Main Menu.** Kamera tetap di lab. Sebuah papan jadwal praktik menjadi latar daftar pilihan berikut. Semua pilihan bisa diakses dengan mouse, keyboard, atau layar sentuh dengan tata letak responsif yang menyesuaikan lebar layar.

| Pilihan | Hasil |
|---|---|
| Mulai praktik | Buka tiket Level 1 untuk pemain baru. Jika sudah ada progres, buka pilihan room agar pemain bisa memilih sesi. |
| Lanjutkan | Muncul ketika ada simpanan. Tampilkan nama room dan tujuan terakhir sebelum memulihkan sesi. |
| Pilih room | Tampilkan peta kampus dengan room aktif, selesai, dan terkunci. Memilih room aktif membuka briefing, lalu tombol **Masuk room** membawa teknisi ke dalam lab. |
| Pengaturan | Atur volume utama dan efek, matikan suara, kurangi animasi, ubah mode layar, serta atur sensitivitas kamera sentuh, ukuran joystick, dan getaran haptik. Simpan preferensi untuk sesi berikutnya. |

**Jeda dan kembali.** Saat eksplorasi, tekan Esc (desktop) atau ketuk tombol **Jeda** di sudut atas HUD (mobile) untuk membuka menu jeda berisi **Lanjutkan**, **Pengaturan**, dan **Simpan & kembali ke Main Menu**. Saat panel atau pemasangan aktif, Esc atau tombol **Batal** lebih dulu menutup panel atau membatalkan tindakan tersebut. Jika browser melepas kendali mouse, keluar fullscreen, atau tab berpindah latar belakang saat pemain sedang berjalan, hentikan gerakan dan tampilkan jeda. Tombol **Lanjutkan** mengembalikan fokus ke game. Membuka terminal atau tampilan luas melepas kendali jalan dan tetap memungkinkan interaksi dengan kursor atau sentuhan.

## 1. Satu sesi praktik

1. **Ambil tiket.** Peta kampus menampilkan ruangan yang terbuka, topik, dan prasyarat. Tiket memuat permintaan pengguna lab dan kondisi yang harus dibuktikan.
2. **Baca modul.** Buka lembar kerja berisi tujuan, inventaris, denah, tabel alamat, dan contoh perintah. Modul tetap dapat dibuka di tengah praktik dalam tampilan panel samping (desktop) atau layar penuh yang dapat digulir (mobile).
3. **Bangun ruangan.** Ambil meja, rak dinding, dan perangkat dari inventaris. Pilih posisi sesuai ruang yang tersedia, lalu lihat sisi belakang PC atau panel depan switch untuk menemukan port.
4. **Rakit dan konfigurasi.** Pilih port di kedua ujung kabel. Klik atau ketuk PC untuk mengatur alamat IP atau membuka terminal. Klik atau ketuk switch atau router untuk membuka konsol konfigurasi.
5. **Uji dugaan.** Sebelum mengirim ping, pilih prediksi “terhubung” atau “terisolasi”. Jalankan pengujian dan telusuri perjalanannya. Pemain boleh memperbaiki lab dan mencoba lagi.
6. **Serahkan pekerjaan.** Tombol **Serahkan lab** menjalankan pemeriksaan pada kondisi terbaru. Pemain menerima hasil per tujuan dan dapat menyimpan laporan berisi konfigurasi, pasangan yang diuji, serta satu kalimat tentang perbaikan yang dilakukan. Semua syarat wajib yang lulus membuka ruangan berikutnya.

## 2. Bergerak dan bekerja di dalam room

Saat level dimulai, pemain berdiri di pintu masuk dengan pandangan first-person. Di kedua mode berjalan, W/S atau dorongan vertikal **joystick virtual** menggerakkan teknisi maju/mundur, sementara A/D atau dorongan horizontal joystick menggeser teknisi ke kiri/kanan relatif terhadap arah pandang horizontal. Gerakan mouse (desktop) atau seret jari di area kanan layar (mobile) mengatur arah pandang. Siswa bisa berjalan ke belakang PC untuk mencari eth0, lalu menuju rak untuk memilih port switch.

| Tombol usulan | Kontrol sentuh | Sudut pandang | Pengalaman pemain |
|---|---|---|---|
| 1 | Tombol kamera (HUD) | First-person | Kamera setinggi mata teknisi. Dekati perangkat, arahkan penanda tengah layar ke panel, lalu tekan E atau ketuk tombol aksi **Buka** untuk memeriksa port atau membuka konsol. |
| 2 | Tombol kamera (HUD) | Third-person | Kamera mengikuti teknisi dari belakang bahu. WASD atau joystick tetap menggerakkan karakter. Model memakai animasi Idle, Walk, dan Work sesuai aktivitas. Kamera mendekat saat terhalang dinding. |
| 3 | Tombol kamera (HUD) | Tampilan seluruh ruangan | Kamera langsung membingkai batas room dari atas dengan sudut miring. Atap dan dinding yang menutupi interior disembunyikan. Teknisi diam di tempat sementara pemain memakai kursor atau gestur sentuh (seret 1 jari untuk geser/pilih, cubit 2 jari untuk zoom, seret 2 jari untuk putar) untuk menata furnitur atau melihat jalur kabel. |

**Pindah mode.** Tombol 1–3 dan pemilih kamera di layar mengakses tiga mode yang sama. Beralih sudut pandang mempertahankan posisi teknisi, konfigurasi perangkat, dan pasangan port. Saat kembali dari tampilan ruangan, kamera mengikuti lagi teknisi di tempat ia berhenti, dan joystick virtual muncul kembali pada perangkat sentuh.

**Fokus kontrol.** Pada desktop, klik area permainan untuk mengaktifkan kendali mouse saat berjalan. Pada perangkat sentuh, kontrol aktif langsung tanpa pointer lock; membidik dilakukan dengan menggeser jari di area pandang sambil tetap melihat bidikan tengah. Membuka terminal atau panel perangkat menyembunyikan joystick dan tombol aksi serta menjeda gerak. Selama mengetik perintah, WASD dan angka 1–3 masuk sebagai teks. Esc atau tombol tutup mengembalikan pemain ke ruang lab.

### Kontrol sentuh, joystick, dan tombol aksi

Pada perangkat layar sentuh (atau saat mode sentuh diaktifkan di Pengaturan), HUD menampilkan tata letak kendali dua ibu jari yang ramah lanskap maupun potret:

* **Joystick virtual (kiri bawah).** Beroperasi di zona sentuh kiri bawah layar (mendukung posisi tetap atau mengambang mengikuti sentuhan awal di area kiri). Jarak tarikan dari pusat mengatur kecepatan jalan secara proporsional dari pelan (untuk membidik port rapat) hingga kecepatan penuh.
* **Area putar kamera (tengah hingga kanan).** Menggeser satu jari di area kosong sisi kanan layar memutar arah pandang (yaw/pitch) secara mulus. Sensitivitas dan inversi sumbu vertikal dapat diatur di menu Pengaturan.
* **Klaster tombol aksi (kanan bawah).** Ditempatkan dalam jangkauan ibu jari kanan dengan ukuran sentuh minimal 48×48 px dan jarak aman antar-tombol:
  * **Tombol Aksi Utama (kontekstual).** Berubah ikon dan label sesuai item hotbar atau objek yang dibidik: **Pasang** (saat memegang furnitur/perangkat di posisi valid), **Sambung** (saat memegang kabel dan membidik port), atau **Buka** (saat tangan kosong dan membidik perangkat).
  * **Tombol Copot (tahan).** Muncul saat membidik perangkat, kabel, atau furnitur yang bisa diambil. Menahan tombol ini mengisi cincin progres melingkar selama 0,6 detik untuk mencopot objek.
  * **Tombol Sekunder Kontekstual.** Tombol **Putar 90°** muncul saat menata furnitur/perangkat; tombol **Batal (×)** muncul saat kabel sedang ditarik atau mode pindahkan aktif.
* **Dukungan multi-sentuh.** Pemain dapat berjalan menggunakan joystick kiri sambil memutar kamera dengan jari kanan atau menekan tombol aksi secara bersamaan tanpa saling memutus input.

### Pasang dan copot langsung di dalam room

Contoh satu rangkaian tindakan: pilih rak dinding di bilah inventaris cepat (hotbar), bidik dinding, lalu klik kanan (desktop) atau ketuk tombol **Pasang** (mobile). Pilih switch, bidik slot rak yang kosong, dan pasang lagi. Untuk mengambil kembali switch, bidik bodinya lalu tahan klik kiri atau tahan tombol **Copot** sampai indikator penuh. Nama sasaran di bawah bidikan memperjelas apakah yang sedang dipilih adalah switch, kabel, atau rak.

| Aksi | Input desktop | Input sentuh (Mobile) | Perilaku |
|---|---|---|---|
| Pilih hotbar | Gulir roda mouse / klik slot | Ketuk slot hotbar (geser horizontal bila padat) | Memilih item pada hotbar. Setiap slot menunjukkan ikon, nama, dan jumlah. Di tampilan luas desktop, roda mengatur zoom dan item dipilih dengan klik. |
| Pratinjau & putar | Bidik + R | Bidik + tombol **Putar 90°** | Tampilkan bayangan item di lokasi pemasangan. Memutar furnitur 90°. Meja menempel ke grid lantai, rak ke dinding, dan perangkat mengikuti orientasi slot. Tampilkan tanda centang atau alasan posisi terhalang. |
| Pasang / sambung | Klik kanan | Ketuk tombol aksi **Pasang / Sambung** | Pasang satu item pada posisi valid. Stok berkurang setelah berhasil. Saat kabel dipilih, aktifkan pada port sumber lalu port tujuan. |
| Copot objek | Tahan klik kiri (0,6 dtk) | Tahan tombol **Copot** (0,6 dtk) | Copot objek yang disorot setelah indikator penuh. Melepas tombol, mengganti sasaran, atau keluar jangkauan membatalkan aksi. Item kembali ke inventaris. |
| Inspeksi / konsol | E | Ketuk tombol aksi **Buka** | Buka panel perangkat yang dibidik untuk konfigurasi atau inspeksi. Input jalan, pasang, dan copot dijeda selama panel terbuka. |
| Batalkan aksi | Esc | Ketuk tombol **Batal (×)** | Membatalkan kabel yang masih menggantung tanpa memakai stok, atau keluar dari mode pindahkan/panel aktif. |

Dalam first-person dan third-person, sasaran harus terlihat dan berada dalam jangkauan teknisi (usulan awal 3 meter). Di tampilan luas, sasaran mengikuti kursor (desktop) atau titik ketukan (mobile) untuk menata seluruh room. Di desktop, klik kanan pada kanvas menjalankan aksi game dan tahan roda mouse + seret memutar kamera luas.

**Urutan melepas perangkat.** Bidik kepala kabel atau jalur kabel, lalu tahan klik kiri atau tombol **Copot** untuk melepas kedua ujung dan mengembalikan satu kabel. Link langsung turun. Untuk mencopot switch yang masih terhubung, tampilkan petunjuk “Lepaskan kabel di p1 dan p3 dulu” sesuai port yang terisi. Perangkat yang diambil menyimpan konfigurasi per unit sehingga siswa bisa memasangnya kembali. Rak atau meja dapat dicopot setelah slotnya kosong. Untuk menggeser seluruh susunan sekaligus, gunakan aksi **Pindahkan** di tampilan luas.

### Interaksi objek

| Kegiatan | Interaksi | Respons game |
|---|---|---|
| Menata furnitur | Pilih item, arahkan pratinjau ke lantai atau dinding, putar 90° (R / tombol Putar), lalu klik kanan atau ketuk **Pasang** | Jejak ukuran dan teks menjelaskan jika benda bertabrakan atau rak memerlukan dinding |
| Memasang perangkat | Letakkan PC di slot meja dan perangkat rackmount di slot rak | Posisi terkunci di permukaan yang valid. Nama perangkat dan jumlah slot kosong terlihat saat disorot |
| Menarik kabel | Pilih port sumber, berjalan menuju perangkat tujuan (WASD / joystick), lalu pilih port kedua. Dalam tampilan luas, pilih kedua perangkat dengan kursor atau ketukan | Label menampilkan kedua ujung, misalnya PC-G1/eth0 ↔ SW1/p1. Satu port Ethernet hanya menerima satu kabel |
| Memindahkan meja atau rak | Di tampilan luas, pilih aksi Pindahkan lalu geser furnitur dengan kursor atau seret jari | Perangkat ikut berpindah. Bentuk kabel diperbarui, pasangan port tetap tersambung. Melepas kabel merupakan tindakan tersendiri |
| Membaca panel rapat | Klik ganda perangkat (desktop) atau ketuk perangkat lalu pilih **Daftar Port** (mobile) untuk fokus | Daftar menyediakan tindakan yang sama seperti klik port 3D, termasuk dengan keyboard atau sentuhan |
| Mendiagnosis | Klik atau ketuk kabel, port, atau baris hasil ping | Panel menampilkan status fisik, status administratif, konfigurasi terkait, dan bukti terakhir |

Dalam tampilan luas, sediakan pan, zoom (roda mouse atau cubit 2 jari), dan tombol **Lihat seluruh room** untuk membingkai ulang denah. Sediakan undo untuk penempatan dan penyambungan. Letak dekorasi bebas selama perangkat terpasang dengan benar. Nilai jaringan dihitung dari port, konfigurasi, dan hasil komunikasi sehingga dua siswa bisa membuat denah berbeda dan sama-sama lulus.

### Animasi pemasangan dan penarikan kabel

| Aksi | Urutan visual, suara, dan haptik |
|---|---|
| Menaruh perangkat | Selama membidik, bayangan perangkat mengikuti slot. Setelah aksi pemasangan valid, tampilkan perangkat bergeser pendek ke posisi terkunci selama sekitar 0,2 detik. Di third-person, mainkan klip Work sekali. Di first-person cukup tampilkan gerakan perangkat di dekat bidikan. Akhiri dengan bunyi dudukan menyentuh meja atau kait rak mengunci (plus getaran haptik singkat opsional di mobile). |
| Menarik kabel | Pilih port awal untuk mengaitkan ujung pertama dengan bunyi klik RJ45. Selama pemain berjalan, ujung bebas mengikuti titik di depan pemain dan kurva kabel memanjang dengan sedikit lendutan. Di tampilan luas, ujung bebas mengikuti kursor atau titik sentuh terakhir. Sorot port tujuan yang valid. |
| Menancapkan ujung kedua | Saat port tujuan dipilih, arahkan kepala konektor ke soket dan geser masuk sekitar 0,15 detik. Efek klik kedua terdengar sekali dengan umpan balik haptik ringan. Lampu port kemudian mengikuti status link dari mesin jaringan. |
| Membatalkan atau mencopot | Esc atau tombol **Batal** menghilangkan kabel sementara dan membebaskan port awal. Untuk kabel terpasang, selesainya indikator tahan memicu bunyi kait lepas dan animasi pendek ujung kabel ditarik keluar. |
| Posisi pemasangan ditolak | Pertahankan bayangan item, tunjukkan alasan di dekat sasaran, dan bunyikan ketukan pendek sekali per percobaan (dengan pola getar penolakan singkat di mobile). |

Untuk kabel yang ditarik, gunakan model konektor di ujung dan jalur dinamis dari titik port. Simpan stok dan perubahan koneksi satu kali melalui aksi game yang valid. Animasi hanya menampilkan hasil aksi sehingga klik/ketukan cepat, pergantian kamera, atau mode kurangi animasi tetap menghasilkan jumlah perangkat dan kabel yang benar.

### Tata suara lab

Gunakan bunyi berbeda untuk perangkat diletakkan, kait rak mengunci, konektor terpasang, konektor dilepas, dan aksi ditolak. Putar efek dari posisi objek di room agar sumbernya terasa dekat saat teknisi berdiri di depan rak. Gunakan bunyi pendek untuk memilih menu dan satu nada saat tiket lulus. Hentikan suara tarik kabel saat aksi dibatalkan atau game dijeda. Pertahankan indikator visual (dan getaran haptik opsional di perangkat seluler) untuk tiap aksi agar siswa tetap dapat menyelesaikan lab ketika suara dimatikan.

## 3. Rangkaian level

| Level dan room | Tiket kerja | Bukti kelulusan utama |
|---|---|---|
| 1 · Ruang instalasi | Tata satu meja panjang dan rak, pasang dua PC dan satu switch, lalu buat LAN satu subnet | Kedua PC memiliki alamat unik sesuai modul dan dapat saling ping lewat switch |
| 2 · Lab bersama | Guru dan siswa berbagi satu switch. Pisahkan kedua kelompok memakai access VLAN | Pasangan dalam masing-masing VLAN dapat berkomunikasi. Frame broadcast dari satu kelompok tidak mencapai kelompok lain |
| 3 · Ruang praktik dua sisi | Setiap sisi ruangan punya switch serta PC guru dan siswa. Gunakan satu uplink untuk dua VLAN | VLAN 10 dan 20 melewati trunk. Kedua pasangan se-VLAN lintas switch lulus tes dan tetap terpisah antar-VLAN |
| 4 · Ruang layanan | Hubungkan dua subnet melalui router dengan dua antarmuka Ethernet dan satu switch per subnet | Kedua antarmuka router aktif, gateway tiap PC benar, ping antar-subnet berhasil dua arah |
| 5 · Pusat jaringan | Berikan layanan gateway untuk VLAN guru dan siswa melalui satu sambungan switch–router | Trunk dan subinterface router memakai tag yang sesuai. Kedua VLAN mencapai gateway masing-masing dan dapat bertukar paket sesuai tiket |
| 6 · Ruang distribusi | Bangun miniatur dua lokasi memakai dua router, subnet transit, dan satu LAN di tiap ujung | Rute statis pergi dan pulang benar. PC ujung saling ping dan jejak paket melewati kedua router |
| 7 · Ruang piket | Pulihkan lab yang sudah terpasang. Contoh insiden: setelah satu meja dipindah, hanya PC siswa di meja itu yang kehilangan akses | Temukan salah penempatan access VLAN, perbaiki layanan, buktikan segmen lain tetap berfungsi, lalu isi catatan penutupan tiket |

Level 1 memberi panduan tiap tindakan. Mulai level 2, petunjuk dibuka saat diminta. Level piket dibuka dengan keluhan pengguna dan konfigurasi awal yang bisa diperiksa. Pemain boleh mengulang ruangan yang sudah selesai untuk mencoba susunan lain.

## 4. Modul siap dibuat — Level 2, Lab bersama

**Tiket dari kepala lab.** “Dua PC guru perlu saling terhubung, begitu juga dua PC siswa. Keduanya memakai switch yang sama. Pastikan broadcast dari meja siswa tidak sampai ke meja guru.”

**Bekal.** Pemain sudah menyelesaikan Level 1. Sediakan dua meja berkapasitas dua PC, satu rak dinding, satu switch delapan port, empat PC, dan empat kabel Ethernet. Empat PC mulai tanpa IP. Switch menyala dengan semua port dalam access VLAN 1. Pada modul ini gateway dikosongkan.

| End device | Alamat/prefix | VLAN | Port contoh SW1 |
|---|---|---:|---|
| PC-G1 | 192.168.10.11/24 | 10 · GURU | p1 |
| PC-G2 | 192.168.10.12/24 | 10 · GURU | p2 |
| PC-S1 | 192.168.20.11/24 | 20 · SISWA | p3 |
| PC-S2 | 192.168.20.12/24 | 20 · SISWA | p4 |

**Langkah siswa.** Tata meja dan rak, tempatkan perangkat, lalu kabelkan empat PC ke empat port bebas. Catat pasangan port yang dipakai. Isi alamat pada panel masing-masing PC. Buat VLAN 10 dan 20 lalu tetapkan access VLAN pada port yang benar berdasarkan catatan. Nomor port pada tabel adalah contoh. Validator mengikuti kabel aktual.

**Contoh konsol game.** Gunakan penamaan antarmuka pendek yang cocok dengan label model 3D. Potongan berikut membuat VLAN guru dan menetapkan satu port. Pemain menerapkan pola yang sama pada port guru kedua serta VLAN siswa. Perintah `?` menampilkan pilihan sesuai mode.

```text
SW1> enable
SW1# configure terminal
SW1(config)# vlan 10
SW1(config-vlan)# name GURU
SW1(config-vlan)# exit
SW1(config)# interface p1
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10
SW1(config-if)# end
SW1# show vlan brief
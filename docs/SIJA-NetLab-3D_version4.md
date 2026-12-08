# SIJA NetLab 3D
## Dokumen desain game dan panduan implementasi web

**Premis.** Pukul 07.15, ruang praktik baru dibuka. Empat komputer sudah datang, switch masih di kardus, dan guru meminta jaringan siap sebelum kelas dimulai. Pemain masuk ke ruangan sebagai teknisi yang berjalan dengan WASD. Pemain membaca tiket kerja, memilih posisi meja dan rak, memasang kabel, mengatur perangkat, lalu menyerahkan bukti bahwa lab berfungsi. Setiap level menghadirkan satu ruangan dan satu pekerjaan teknisi jaringan yang berbeda.

**Pemain dan target.** Siswa Sistem Informatika, Jaringan dan Aplikasi (SIJA) bermain sendiri melalui browser laptop atau PC sekolah. Setelah menyelesaikan rangkaian level, siswa dapat menerjemahkan modul praktik menjadi topologi fisik, mengonfigurasi jaringan, serta menjelaskan hasil pengujiannya. Nama game dan urutan modul di bawah merupakan usulan yang bisa disesuaikan oleh guru.

## Dari judul ke ruang praktik

**Start Menu.** Buka game dengan kamera diam menghadap meja teknisi di lab sebelum kelas dimulai. LED switch berkedip pelan di belakang judul *SIJA NetLab 3D*. Tampilkan satu aksi utama, **Masuk ke lab**, yang bisa dipilih dengan klik atau Enter. Pada aksi ini, minta fullscreen untuk elemen yang membungkus seluruh game, termasuk HUD dan menu, serta aktifkan audio. Jika fullscreen tidak tersedia, lanjutkan ke Main Menu dengan game memenuhi area tab dan sediakan tombol **Layar penuh** untuk mencoba lagi.

**Main Menu.** Kamera tetap di lab. Sebuah papan jadwal praktik menjadi latar daftar pilihan berikut. Semua pilihan bisa diakses dengan mouse atau keyboard.

| Pilihan | Hasil |
|---|---|
| Mulai praktik | Buka tiket Level 1 untuk pemain baru. Jika sudah ada progres, buka pilihan room agar pemain bisa memilih sesi. |
| Lanjutkan | Muncul ketika ada simpanan. Tampilkan nama room dan tujuan terakhir sebelum memulihkan sesi. |
| Pilih room | Tampilkan peta kampus dengan room aktif, selesai, dan terkunci. Memilih room aktif membuka briefing, lalu tombol **Masuk room** membawa teknisi ke dalam lab. |
| Pengaturan | Atur volume utama dan efek, matikan suara, kurangi animasi, atau ubah mode layar. Simpan preferensi untuk sesi berikutnya. |

**Jeda dan kembali.** Saat eksplorasi, Esc membuka menu jeda berisi **Lanjutkan**, **Pengaturan**, dan **Simpan & kembali ke Main Menu**. Saat panel atau pemasangan aktif, Esc lebih dulu menutup panel atau membatalkan tindakan tersebut. Jika browser melepas kendali mouse atau keluar fullscreen saat pemain sedang berjalan, hentikan gerakan dan tampilkan jeda. Tombol **Lanjutkan** mengembalikan fokus ke game. Sediakan pilihan untuk masuk fullscreen lagi. Membuka terminal atau tampilan luas memang melepas kendali mouse dan tetap memungkinkan interaksi dengan kursor.

## 1. Satu sesi praktik

1. **Ambil tiket.** Peta kampus menampilkan ruangan yang terbuka, topik, dan prasyarat. Tiket memuat permintaan pengguna lab dan kondisi yang harus dibuktikan.
2. **Baca modul.** Buka lembar kerja berisi tujuan, inventaris, denah, tabel alamat, dan contoh perintah. Modul tetap dapat dibuka di tengah praktik.
3. **Bangun ruangan.** Ambil meja, rak dinding, dan perangkat dari inventaris. Pilih posisi sesuai ruang yang tersedia, lalu lihat sisi belakang PC atau panel depan switch untuk menemukan port.
4. **Rakit dan konfigurasi.** Pilih port di kedua ujung kabel. Klik PC untuk mengatur alamat IP atau membuka terminal. Klik switch atau router untuk membuka konsol konfigurasi.
5. **Uji dugaan.** Sebelum mengirim ping, pilih prediksi “terhubung” atau “terisolasi”. Jalankan pengujian dan telusuri perjalanannya. Pemain boleh memperbaiki lab dan mencoba lagi.
6. **Serahkan pekerjaan.** Tombol **Serahkan lab** menjalankan pemeriksaan pada kondisi terbaru. Pemain menerima hasil per tujuan dan dapat menyimpan laporan berisi konfigurasi, pasangan yang diuji, serta satu kalimat tentang perbaikan yang dilakukan. Semua syarat wajib yang lulus membuka ruangan berikutnya.

## 2. Bergerak dan bekerja di dalam room

Saat level dimulai, pemain berdiri di pintu masuk dengan pandangan first-person. Di kedua mode berjalan, W/S menggerakkan teknisi maju/mundur dan A/D menggeser teknisi ke kiri/kanan relatif terhadap arah pandang horizontal. Gerakan mouse mengatur arah pandang. Siswa bisa berjalan ke belakang PC untuk mencari eth0, lalu menuju rak untuk memilih port switch.

| Tombol usulan | Sudut pandang | Pengalaman pemain |
|---|---|---|
| 1 | First-person | Kamera setinggi mata teknisi. Dekati perangkat, arahkan penanda tengah layar ke panel, lalu tekan E untuk memeriksa port atau membuka konsol. |
| 2 | Third-person | Kamera mengikuti teknisi dari belakang bahu. WASD tetap menggerakkan karakter. Model memakai animasi Idle, Walk, dan Work sesuai aktivitas. Kamera mendekat saat terhalang dinding. |
| 3 | Tampilan seluruh ruangan | Kamera langsung membingkai batas room dari atas dengan sudut miring. Atap dan dinding yang menutupi interior disembunyikan dari pandangan. Teknisi diam di tempat sementara pemain memakai kursor untuk menata furnitur, memutar kamera, atau melihat jalur kabel. |

**Pindah mode.** Tombol 1–3 dan pemilih kamera di layar mengakses tiga mode yang sama. Beralih sudut pandang mempertahankan posisi teknisi, konfigurasi perangkat, dan pasangan port. Saat kembali dari tampilan ruangan, kamera mengikuti lagi teknisi di tempat ia berhenti.

**Fokus kontrol.** Klik area permainan untuk mengaktifkan kendali mouse saat berjalan. Membuka terminal atau panel perangkat melepas kursor dan menjeda gerak. Selama mengetik perintah, WASD dan angka 1–3 masuk sebagai teks. Esc menutup panel atau membatalkan pemasangan aktif. Klik area permainan lagi untuk melanjutkan berjalan.

### Pasang dan copot langsung di dalam room

Contoh satu rangkaian tindakan: pilih rak dinding di bilah inventaris cepat (hotbar), bidik dinding, lalu klik kanan untuk memasang rak. Pilih switch, bidik slot rak yang kosong, dan klik kanan lagi. Untuk mengambil kembali switch, bidik bodinya dan tahan klik kiri sampai indikator penuh. Nama sasaran di bawah bidikan memperjelas apakah yang sedang dipilih adalah switch, kabel, atau rak.

| Input usulan | Perilaku |
|---|---|
| Gulir roda mouse | Pilih item pada hotbar saat berjalan. Setiap slot menunjukkan ikon, nama, dan jumlah. Di tampilan luas, roda mengatur zoom dan item dipilih dengan klik pada hotbar. Angka 1–3 tetap untuk kamera. |
| Bidik + R | Tampilkan bayangan item di lokasi pemasangan. R memutar furnitur 90°. Meja menempel ke grid lantai, rak ke dinding, dan perangkat mengikuti orientasi slot. Tampilkan tanda centang atau alasan posisi terhalang. |
| Klik kanan | Pasang satu item pada posisi yang valid. Stok berkurang setelah pemasangan berhasil. Saat kabel dipilih, klik kanan pada port sumber lalu pada port tujuan. Esc membatalkan kabel yang masih menggantung tanpa memakai stok. |
| Tahan klik kiri | Copot objek yang disorot setelah indikator penuh (usulan awal 0,6 detik). Melepas tombol, mengganti sasaran, atau keluar dari jangkauan membatalkan aksi. Item yang dicopot kembali ke inventaris. |
| E | Buka panel perangkat yang dibidik untuk konfigurasi atau inspeksi. Input pasang dan copot dijeda selama panel terbuka. |

Dalam first-person dan third-person, sasaran harus terlihat dan berada dalam jangkauan teknisi (usulan awal 3 meter). Di tampilan luas, sasaran mengikuti kursor untuk menata seluruh room. Klik kanan pada kanvas menjalankan aksi game. Tahan roda mouse dan seret untuk memutar kamera luas.

**Urutan melepas perangkat.** Bidik kepala kabel atau jalur kabel, lalu tahan klik kiri untuk melepas kedua ujung dan mengembalikan satu kabel. Link langsung turun. Untuk mencopot switch yang masih terhubung, tampilkan petunjuk “Lepaskan kabel di p1 dan p3 dulu” sesuai port yang terisi. Perangkat yang diambil menyimpan konfigurasi per unit sehingga siswa bisa memasangnya kembali. Rak atau meja dapat dicopot setelah slotnya kosong. Untuk menggeser seluruh susunan sekaligus, gunakan aksi **Pindahkan** di tampilan luas.

### Interaksi objek


| Kegiatan | Interaksi | Respons game |
|---|---|---|
| Menata furnitur | Pilih item, arahkan pratinjau ke lantai atau dinding, putar 90° dengan R, klik kanan untuk memasang | Jejak ukuran dan teks menjelaskan jika benda bertabrakan atau rak memerlukan dinding |
| Memasang perangkat | Letakkan PC di slot meja dan perangkat rackmount di slot rak | Posisi terkunci di permukaan yang valid. Nama perangkat dan jumlah slot kosong terlihat saat disorot |
| Menarik kabel | Pilih port sumber, berjalan menuju perangkat tujuan, lalu pilih port kedua. Dalam tampilan luas, pilih kedua perangkat dengan kursor | Label menampilkan kedua ujung, misalnya PC-G1/eth0 ↔ SW1/p1. Satu port Ethernet hanya menerima satu kabel |
| Memindahkan meja atau rak | Di tampilan luas, pilih aksi Pindahkan lalu geser furnitur | Perangkat ikut berpindah. Bentuk kabel diperbarui, pasangan port tetap tersambung. Melepas kabel merupakan tindakan tersendiri |
| Membaca panel rapat | Klik ganda perangkat untuk fokus dan buka daftar port | Daftar menyediakan tindakan yang sama seperti klik port 3D, termasuk dengan keyboard |
| Mendiagnosis | Klik kabel, port, atau baris hasil ping | Panel menampilkan status fisik, status administratif, konfigurasi terkait, dan bukti terakhir |

Dalam tampilan luas, sediakan pan, zoom, dan tombol **Lihat seluruh room** untuk membingkai ulang denah. Sediakan undo untuk penempatan dan penyambungan. Letak dekorasi bebas selama perangkat terpasang dengan benar. Nilai jaringan dihitung dari port, konfigurasi, dan hasil komunikasi sehingga dua siswa bisa membuat denah berbeda dan sama-sama lulus.

### Memeriksa perangkat dari dalam lab

Saat bidikan mengenai port, petunjuknya spesifik, misalnya **E · Periksa SW1/p5**. Menekan E mendekatkan kamera ke panel depan dengan p5 sudah terpilih. Membidik bodi membuka gambaran perangkat. Di meja PC, menekan E pada monitor membawa layar desktop PC itu memenuhi bidang pandang. Di tampilan luas, klik perangkat untuk membuka tampilan yang sama. Sembunyikan hotbar selama inspeksi. **Kembali ke lab** mengembalikan sudut pandang, posisi teknisi, dan fullscreen sebelumnya.

#### Switch — panel depan dan konsol

Gambar panel delapan port sesuai urutan dan label pada model 3D. Baris atas memuat hostname, model, dan daya. Pemain memilih soket dengan klik atau tombol panah. Di bawahnya, tampilkan ujung kabel yang tersambung, status administratif, status link, dan konfigurasi port. Port kosong tetap bisa dipilih dan dikonfigurasi. Gunakan teks status di samping LED agar perbedaan tetap terbaca saat warna sulit dibedakan.

Contoh ketika siswa menelusuri kabel dari PC-S2 setelah merakit Level 2:

| Port terpilih | Ujung kabel | Admin | Link | Mode | Access VLAN |
|---|---|---|---|---|---|
| SW1/p5 | PC-S2/eth0 | Aktif | Up | Access | 1 |

Dari **Port**, siswa bisa mengganti access VLAN ke 20 setelah VLAN dibuat, lalu memilih **Terapkan**. Tab **VLAN** memperlihatkan ID, nama, dan anggota aktual. Tab **Konsol** membuka prompt perangkat yang sama, lengkap dengan riwayat perintah, bantuan `?`, dan keluaran `show vlan brief`. Pada level trunk, port menampilkan daftar VLAN yang diizinkan. LED tetap menunjukkan link fisik *up* ketika kesalahan ada pada VLAN. Siswa menemukan kesalahannya dengan membandingkan konfigurasi dan hasil tes.

#### Router — antarmuka dan tabel routing

Pada **Antarmuka**, pilih eth0 atau eth1 untuk melihat pasangan kabel, status admin/link, alamat IPv4, serta prefix. Sediakan kontrol untuk mengaktifkan antarmuka dan menerapkan alamat. Pada level inter-VLAN, tampilkan subinterface sebagai anak port fisik beserta tag VLAN dan alamat gateway masing-masing.

Pada **Routing**, tampilkan satu baris per rute dengan kolom *asal, prefix tujuan, next hop,* dan *port keluar*. Saat eth0 aktif dan memiliki 192.168.10.1/24 dengan link up, contoh rute connected adalah 192.168.10.0/24 melalui eth0 dengan next hop **Langsung**. Level rute statis menambahkan formulir prefix tujuan dan next hop. Tampilkan hasilnya juga pada `show ip route` di konsol router. Pisahkan konfigurasi tersimpan dari rute aktif agar siswa bisa menyelidiki dampak link yang putus.

#### End device — desktop PC siswa atau guru

Tampilkan nama PC pada bilah atas desktop dan dua aplikasi, **Pengaturan Ethernet** dan **Terminal**. Klik ikon Ethernet untuk membuka adaptor eth0 dengan alamat MAC, status kabel, serta kolom IPv4, prefix, dan default gateway. Gateway boleh kosong pada lab satu subnet. Saat siswa menekan **Terapkan**, tandai kolom yang salah dengan alasan spesifik, misalnya “Prefix IPv4 harus 0–32”. Pertahankan nilai aktif sebelumnya jika validasi gagal.

Terminal membuka sesi lokal milik PC yang dipilih. `ipconfig` membaca konfigurasi eth0. `ping 192.168.20.11` dari PC-S2 mengirim probe lewat mesin simulasi dan menampilkan hasil per percobaan serta jumlah kirim/terima. **Lihat perjalanan paket** membuka jejak tes itu. Jika kabel dicopot, desktop menampilkan **Kabel terlepas** sambil mempertahankan alamat yang sudah disetel. Layar inspeksi fisik tetap dapat dibuka ketika perangkat mati, dengan status **Daya mati** dan kontrol konfigurasi dinonaktifkan.

#### Uji penerimaan layar perangkat

1. Di Level 2, hubungkan PC-S2 ke p5 dan sisakan p5 pada VLAN 1. Biarkan PC-S1 pada VLAN 20. Dari desktop PC-S2, pastikan kabel terdeteksi tetapi ping ke PC-S1 gagal.
2. Buka SW1 dari p5 di rak, ubah access VLAN ke 20 melalui panel, lalu cek keanggotaan dengan `show vlan brief`. Ulangi ping dari PC-S2 dan pastikan balasan diterima. Ubah kembali melalui CLI dan pastikan panel ikut berubah.
3. Pada level routing, periksa alamat gateway dari PC lalu cocokkan dengan antarmuka router. Nonaktifkan antarmuka tersebut. Status admin, tabel rute aktif, dan hasil ping harus mengikuti keadaan terbaru.
4. Tutup layar, masuk lagi dari kamera lain, lalu muat ulang simpanan. Pastikan perangkat, konfigurasi, dan ujung kabel yang ditampilkan sesuai dengan instance yang diperiksa.

### Animasi pemasangan dan penarikan kabel

| Aksi | Urutan visual dan suara |
|---|---|
| Menaruh perangkat | Selama membidik, bayangan perangkat mengikuti slot. Setelah klik kanan yang valid, tampilkan perangkat bergeser pendek ke posisi terkunci selama sekitar 0,2 detik. Di third-person, mainkan klip Work sekali. Di first-person cukup tampilkan gerakan perangkat di dekat bidikan. Akhiri dengan bunyi dudukan menyentuh meja atau kait rak mengunci. |
| Menarik kabel | Klik port awal untuk mengaitkan ujung pertama dengan bunyi klik RJ45. Selama pemain berjalan, ujung bebas mengikuti titik di depan pemain dan kurva kabel memanjang dengan sedikit lendutan. Di tampilan luas, ujung bebas mengikuti kursor. Sorot port tujuan yang valid. |
| Menancapkan ujung kedua | Saat port tujuan dipilih, arahkan kepala konektor ke soket dan geser masuk sekitar 0,15 detik. Efek klik kedua terdengar sekali. Lampu port kemudian mengikuti status link dari mesin jaringan. |
| Membatalkan atau mencopot | Esc menghilangkan kabel sementara dan membebaskan port awal. Untuk kabel terpasang, selesainya indikator tahan memicu bunyi kait lepas dan animasi pendek ujung kabel ditarik keluar. |
| Posisi pemasangan ditolak | Pertahankan bayangan item, tunjukkan alasan di dekat sasaran, dan bunyikan ketukan pendek sekali per percobaan. |

Untuk kabel yang ditarik, gunakan model konektor di ujung dan jalur dinamis dari titik port. Simpan stok dan perubahan koneksi satu kali melalui aksi game yang valid. Animasi hanya menampilkan hasil aksi sehingga klik cepat, pergantian kamera, atau mode kurangi animasi tetap menghasilkan jumlah perangkat dan kabel yang benar.

### Tata suara lab

Gunakan bunyi berbeda untuk perangkat diletakkan, kait rak mengunci, konektor terpasang, konektor dilepas, dan aksi ditolak. Putar efek dari posisi objek di room agar sumbernya terasa dekat saat teknisi berdiri di depan rak. Gunakan bunyi pendek untuk memilih menu dan satu nada saat tiket lulus. Hentikan suara tarik kabel saat aksi dibatalkan atau game dijeda. Pertahankan indikator visual untuk tiap aksi agar siswa tetap dapat menyelesaikan lab ketika suara dimatikan.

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
```

**Uji terima.**

| Uji | Hasil yang harus terlihat |
|---|---|
| Ping PC-G1 → PC-G2 dan PC-S1 → PC-S2 | Masing-masing memperoleh balasan |
| Kirim frame broadcast uji dari PC-S1 | Switch meneruskan salinan ke PC-S2. Kedua port guru menerima nol salinan |
| Ulangi broadcast dari PC-G1 | PC-G2 menerima frame. Kedua PC siswa tidak menerimanya |
| Periksa pemasangan dan konfigurasi | Empat PC terpasang dan tersambung. Port aktual guru masuk VLAN 10 dan siswa VLAN 20. Alamat dan prefix sesuai modul |

Ping lintas subnet yang gagal saja belum membuktikan isolasi VLAN karena PC di level ini juga tidak memiliki gateway. Gunakan pemeriksaan keanggotaan port dan jangkauan broadcast untuk menilai pemisahan jaringan.

**Contoh umpan balik.** Jika kabel PC-S2 terpasang pada p5 tetapi siswa mengatur p4, tampilkan “PC-S2 tersambung ke SW1/p5. Bandingkan VLAN p5 dengan port PC-S1.” Saat diperbaiki, pemain dapat mengulangi pengujian yang sama dan melihat perubahannya.

## 5. Aturan simulasi

- **Satu sumber data.** Objek kabel menyimpan ID perangkat dan port di kedua ujung. Scene menggambar kabel dari data itu. CLI, formulir, indikator link, dan penilaian membaca konfigurasi yang sama.
- **Link Ethernet.** Modelkan daya perangkat, status administratif port, dan koneksi kedua ujung. Kedua ujung harus aktif agar link berstatus up. Sediakan teks status di samping warna LED.
- **Switching.** Petakan frame masuk dari access port ke VLAN port tersebut. Pelajari MAC sumber per VLAN. Untuk broadcast atau MAC tujuan yang belum dikenal, kirim hanya melalui port aktif yang membawa VLAN itu, kecuali port masuk. Terapkan tag pada trunk untuk VLAN yang diizinkan modul. Batasi topologi pembelajaran awal ke jalur bebas loop.
- **IPv4 dan routing.** PC memakai prefix untuk menentukan tujuan lokal atau gateway. Gunakan ARP untuk mencari MAC next hop. Router memilih rute dengan prefix cocok terpanjang, mengurangi TTL, lalu meneruskan paket melalui antarmuka yang tepat. Simulasikan echo request dan echo reply agar kesalahan rute balik juga terlihat.
- **Mode langkah.** Satu klik memajukan satu peristiwa, misalnya “SW1 menerima broadcast di p3, VLAN 20” lalu “SW1 meneruskan frame ke p5”. Animasi kabel dan log harus berasal dari peristiwa simulasi aktual. Matikan animasi tanpa memengaruhi hasil tes.
- **CLI bertahap.** Level awal mendukung konfigurasi VLAN/access dan inspeksi port. Tambahkan trunk, IP antarmuka, aktivasi antarmuka, subinterface bertag, tabel rute dan rute statis saat level terkait dibuat. Input salah memberi pesan berisi mode dan argumen yang diharapkan, tanpa mengubah konfigurasi.
- **Pengujian terisolasi.** Seluruh perangkat dan paket hidup di dalam simulasi browser. Tombol ping menggunakan mesin simulasi lokal.

## 6. Struktur aplikasi dan penyimpanan

Usulan stack untuk prototipe adalah TypeScript, React, Three.js melalui React Three Fiber, serta IndexedDB. Gunakan model GLB low-poly orisinal dengan port berlabel jelas. Buat UI konsol dan panel perangkat dengan HTML agar teks bisa dipilih, diperbesar, dan diakses dengan keyboard.

| Bagian | Tanggung jawab |
|---|---|
| Pustaka level | Menyimpan ID, prasyarat, briefing, inventaris, kondisi awal, petunjuk, serta pemeriksaan wajib. Modul baru menggunakan format data yang sama |
| Kontrol pemain dan kamera | Satu posisi pemain untuk kedua mode berjalan. Gunakan collider kapsul agar teknisi berhenti pada dinding dan furnitur. Pisahkan input berjalan, editor, dan terminal. Hitung bingkai kamera luas dari ukuran room. |
| Editor ruangan | Mengatur permukaan, slot furnitur, transformasi objek, serta pemilihan port |
| Mesin jaringan | Memproses perintah dan paket secara deterministik. Dapat diuji tanpa merender ruangan |
| Pemeriksa lab | Membaca snapshot jaringan, menjalankan probe, lalu menghasilkan daftar hasil dan bukti per tujuan. Ulangi probe pada kondisi terbaru saat diserahkan |
| Penyimpanan | Simpan versi skema, ID level, posisi furnitur, perangkat, kabel, konfigurasi, catatan, serta level yang terbuka. Autosave setelah tindakan selesai dan pulihkan saat halaman dimuat kembali |

**Tampilan gameplay fullscreen.** Render dunia 3D sampai ke keempat tepi layar. HUD eksplorasi hanya berisi bidikan di tengah, hotbar di bawah, dan satu tujuan tiket di sudut. Petunjuk seperti **E · Buka konsol SW1** muncul saat pemain membidik perangkat. Inventaris dan modul dibuka saat dipanggil, lalu ditutup untuk kembali melihat lab. Terminal tampil sebagai layar perangkat di atas dunia 3D. Log paket hanya muncul saat pengujian. Semua overlay berada di dalam elemen fullscreen yang sama.

**Saat kamera berubah.** First-person memakai bidikan kecil, third-person menjaga ruang pandang di sekitar karakter, dan tampilan luas mengganti bidikan dengan kursor serta label perangkat. Pertahankan canvas memenuhi layar pada ketiganya. Sesuaikan ukuran HUD ketika resolusi atau mode layar berubah agar hotbar dan tombol terminal tetap terjangkau.

## 7. Urutan pembangunan dan definisi selesai

1. **Potongan pertama yang bisa dimainkan.** Buat Level 1 dari tiket sampai laporan dengan WASD dan ketiga kamera. Pemain dapat menata satu room, memasang dua PC, menyambungkan kabel, mengisi IPv4, lalu melihat ping berubah dari gagal menjadi berhasil setelah perbaikan.
2. **MVP untuk diuji di kelas.** Tambahkan Level 2 lengkap sesuai modul di atas, konsol switch, mode langkah, dan autosave. Gunakan aset sederhana agar waktu pengembangan cukup untuk membuat hasil simulasi dan umpan balik akurat.
3. **Perluasan jaringan.** Rilis Level 3–6 bertahap. Untuk tiap fitur baru, siapkan setidaknya satu topologi berhasil dan satu topologi dengan satu kesalahan yang diketahui sebelum membuat animasi paketnya.
4. **Praktik mandiri.** Tambahkan ruang piket dan laporan yang dapat diunduh siswa. Setelah menyelesaikan tiket, siswa dapat menunjukkan gejala, perubahan konfigurasi, dan hasil tes ulang kepada guru.

**MVP diterima jika** siswa dapat menyelesaikan dua room melalui browser desktop, menukar nomor port tanpa dihukum selama konfigurasinya benar, melihat kegagalan saat kabel dicabut atau access VLAN salah, memulihkan koneksi setelah memperbaikinya, dan melanjutkan lab setelah memuat ulang halaman. Uji pada satu laptop lab sekolah dengan empat PC virtual di scene. Target awal adalah 30 FPS ketika kamera mengorbit pada resolusi 1366 × 768, dengan opsi mengurangi bayangan jika diperlukan.

**Uji kontrol.** Jalan dari pintu ke rak dengan WASD, ganti ke third-person di depan rak, lalu pastikan posisi teknisi tetap sama. Buka tampilan luas dan pastikan seluruh lantai room terlihat sekaligus. Pindahkan satu meja, kembali ke first-person, lalu dekati meja di lokasi baru. Ketik perintah berisi huruf WASD dan angka di terminal sambil memastikan teknisi dan kamera tetap diam.

**Uji pasang dan copot.** Pasang rak di dinding dan switch di slot rak. Pasang kabel pada p1, lalu coba copot switch dan periksa petunjuk port. Lepaskan tombol di tengah proses mencopot kabel dan pastikan link tetap aktif. Ulangi sampai selesai, periksa link turun, lalu ambil dan pasang kembali switch. Pastikan konfigurasi tetap tersimpan dan jumlah item sesuai setelah setiap tindakan.

**Uji pengalaman bermain.** Dari Start Menu, pilih Masuk ke lab, mulai Level 1, lalu periksa apakah room dan HUD memenuhi layar dalam tiga mode kamera. Pasang switch dan tarik kabel sambil berjalan. Pastikan setiap konektor berbunyi sekali dan stok kabel baru berkurang setelah ujung kedua terpasang. Ulangi dengan kabel dibatalkan di tengah, suara dimatikan, dan animasi dikurangi. Buka terminal, jeda, simpan ke Main Menu, lalu gunakan Lanjutkan untuk memeriksa kembali susunan lab. Uji juga jalur saat permintaan fullscreen ditolak.

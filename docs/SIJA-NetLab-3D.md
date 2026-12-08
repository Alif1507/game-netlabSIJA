# SIJA NetLab 3D
## Dokumen desain game dan panduan implementasi web

**Premis.** Pukul 07.15, ruang praktik baru dibuka. Empat komputer sudah datang, switch masih di kardus, dan guru meminta jaringan siap sebelum kelas dimulai. Pemain membaca tiket kerja, memilih posisi meja dan rak, memasang kabel, mengatur perangkat, lalu menyerahkan bukti bahwa lab berfungsi. Setiap level menghadirkan satu ruangan dan satu pekerjaan teknisi jaringan yang berbeda.

**Pemain dan target.** Siswa Sistem Informatika, Jaringan dan Aplikasi (SIJA) bermain sendiri melalui browser laptop atau PC sekolah. Setelah menyelesaikan rangkaian level, siswa dapat menerjemahkan modul praktik menjadi topologi fisik, mengonfigurasi jaringan, serta menjelaskan hasil pengujiannya. Nama game dan urutan modul di bawah merupakan usulan yang bisa disesuaikan oleh guru.

## 1. Satu sesi praktik

1. **Ambil tiket.** Peta kampus menampilkan ruangan yang terbuka, topik, dan prasyarat. Tiket memuat permintaan pengguna lab dan kondisi yang harus dibuktikan.
2. **Baca modul.** Buka lembar kerja berisi tujuan, inventaris, denah, tabel alamat, dan contoh perintah. Modul tetap dapat dibuka di tengah praktik.
3. **Bangun ruangan.** Ambil meja, rak dinding, dan perangkat dari inventaris. Pilih posisi sesuai ruang yang tersedia, lalu lihat sisi belakang PC atau panel depan switch untuk menemukan port.
4. **Rakit dan konfigurasi.** Pilih port di kedua ujung kabel. Klik PC untuk mengatur alamat IP atau membuka terminal. Klik switch atau router untuk membuka konsol konfigurasi.
5. **Uji dugaan.** Sebelum mengirim ping, pilih prediksi “terhubung” atau “terisolasi”. Jalankan pengujian dan telusuri perjalanannya. Pemain boleh memperbaiki lab dan mencoba lagi.
6. **Serahkan pekerjaan.** Tombol **Serahkan lab** menjalankan pemeriksaan pada kondisi terbaru. Pemain menerima hasil per tujuan dan dapat menyimpan laporan berisi konfigurasi, pasangan yang diuji, serta satu kalimat tentang perbaikan yang dilakukan. Semua syarat wajib yang lulus membuka ruangan berikutnya.

## 2. Cara berinteraksi dengan room

| Kegiatan | Interaksi | Respons game |
|---|---|---|
| Menata furnitur | Pilih item, arahkan pratinjau ke lantai atau dinding, putar 90°, klik untuk memasang | Jejak ukuran dan teks menjelaskan jika benda bertabrakan atau rak memerlukan dinding |
| Memasang perangkat | Letakkan PC di slot meja dan perangkat rackmount di slot rak | Posisi terkunci di permukaan yang valid. Nama perangkat dan jumlah slot kosong terlihat saat disorot |
| Menarik kabel | Klik port sumber, dekatkan kamera ke perangkat tujuan, pilih port tujuan | Label menampilkan kedua ujung, misalnya PC-G1/eth0 ↔ SW1/p1. Satu port Ethernet hanya menerima satu kabel |
| Memindahkan meja atau rak | Pilih furnitur lalu geser | Perangkat ikut berpindah. Bentuk kabel diperbarui, pasangan port tetap tersambung. Melepas kabel merupakan tindakan tersendiri |
| Membaca panel rapat | Klik ganda perangkat untuk fokus dan buka daftar port | Daftar menyediakan tindakan yang sama seperti klik port 3D, termasuk dengan keyboard |
| Mendiagnosis | Klik kabel, port, atau baris hasil ping | Panel menampilkan status fisik, status administratif, konfigurasi terkait, dan bukti terakhir |

Gunakan kamera orbit dengan pan, zoom, dan tombol **Kembali ke denah**. Tombol Esc membatalkan pemasangan. Sediakan undo untuk penempatan dan penyambungan. Letak dekorasi bebas selama perangkat terpasang dengan benar. Nilai jaringan dihitung dari port, konfigurasi, dan hasil komunikasi sehingga dua siswa bisa membuat denah berbeda dan sama-sama lulus.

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
| Editor ruangan | Mengatur kamera, permukaan, slot furnitur, transformasi objek, serta pemilihan port |
| Mesin jaringan | Memproses perintah dan paket secara deterministik. Dapat diuji tanpa merender ruangan |
| Pemeriksa lab | Membaca snapshot jaringan, menjalankan probe, lalu menghasilkan daftar hasil dan bukti per tujuan. Ulangi probe pada kondisi terbaru saat diserahkan |
| Penyimpanan | Simpan versi skema, ID level, posisi furnitur, perangkat, kabel, konfigurasi, catatan, serta level yang terbuka. Autosave setelah tindakan selesai dan pulihkan saat halaman dimuat kembali |

**Susunan layar praktik.** Ruang 3D mengisi tengah layar. Tab **Inventaris** dan **Modul** berbagi panel kiri agar denah tetap terlihat. Panel kanan muncul ketika pemain memilih perangkat. Panel bawah menampung terminal atau log paket dan bisa dilipat. Sediakan daftar perangkat untuk membuka panel suatu PC meskipun tertutup meja dari sudut kamera saat itu.

## 7. Urutan pembangunan dan definisi selesai

1. **Potongan pertama yang bisa dimainkan.** Buat Level 1 dari tiket sampai laporan. Pemain dapat menata satu room, memasang dua PC, menyambungkan kabel, mengisi IPv4, lalu melihat ping berubah dari gagal menjadi berhasil setelah perbaikan.
2. **MVP untuk diuji di kelas.** Tambahkan Level 2 lengkap sesuai modul di atas, konsol switch, mode langkah, dan autosave. Gunakan aset sederhana agar waktu pengembangan cukup untuk membuat hasil simulasi dan umpan balik akurat.
3. **Perluasan jaringan.** Rilis Level 3–6 bertahap. Untuk tiap fitur baru, siapkan setidaknya satu topologi berhasil dan satu topologi dengan satu kesalahan yang diketahui sebelum membuat animasi paketnya.
4. **Praktik mandiri.** Tambahkan ruang piket dan laporan yang dapat diunduh siswa. Setelah menyelesaikan tiket, siswa dapat menunjukkan gejala, perubahan konfigurasi, dan hasil tes ulang kepada guru.

**MVP diterima jika** siswa dapat menyelesaikan dua room melalui browser desktop, menukar nomor port tanpa dihukum selama konfigurasinya benar, melihat kegagalan saat kabel dicabut atau access VLAN salah, memulihkan koneksi setelah memperbaikinya, dan melanjutkan lab setelah memuat ulang halaman. Uji pada satu laptop lab sekolah dengan empat PC virtual di scene. Target awal adalah 30 FPS ketika kamera mengorbit pada resolusi 1366 × 768, dengan opsi mengurangi bayangan jika diperlukan.

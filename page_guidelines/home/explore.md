# Section: Explore — Koleksi Pengetahuan

## 1. Tujuan Section

Section Explore bertujuan memperkenalkan tiga kategori utama koleksi pengetahuan Banten Bali dan mengarahkan pengunjung untuk menjelajahi katalog berdasarkan kategori yang tersedia.

Terdapat tiga kategori utama:

1. **Banten** — koleksi informasi mengenai berbagai jenis Banten Bali.
2. **Komponen** — koleksi komponen atau bagian penyusun Banten.
3. **Bahan** — koleksi bahan yang digunakan dalam penyusunan Banten.

Section ini harus memberikan pengalaman eksplorasi yang visual, sederhana, dan intuitif tanpa membuat antarmuka terlalu ramai.

## 2. Layout dan Struktur

### 2.1. Section Container

- Menggunakan background off-white yang konsisten dengan landing page.
- Memiliki padding horizontal yang proporsional.
- Jarak antara header dan collection cards cukup luas.
- Hindari penggunaan border atau shadow dekoratif yang tidak diperlukan.

### 2.2. Header Section

Header menggunakan horizontal layout dengan dua bagian:

**Bagian kiri:**

- Judul section: `Koleksi Pengetahuan`
- Deskripsi singkat mengenai isi dataset.

**Bagian kanan:**

- Tombol CTA: `Selengkapnya`
- Menggunakan bentuk pill dengan border radius penuh.
- Background hijau pastel.
- Tidak menggunakan shadow.
- Memiliki hover state yang sederhana dan responsif.

Konten deskripsi:

`Dataset digital Banten Bali yang berisi informasi banten, wilayah asal, komponen penyusun, proses pembuatan komponen penyusun.`

### 2.3. Collection Cards

- Menggunakan grid 3 kolom pada desktop.
- Ketiga kartu memiliki ukuran dan rasio yang konsisten.
- Menggunakan format portrait.
- Gambar memenuhi seluruh area kartu.
- Gunakan `object-fit: cover`.
- Border radius sekitar 40–44px.
- Jarak antar-card konsisten.
- Tidak menggunakan border atau shadow.

Setiap kartu merepresentasikan satu kategori koleksi.

## 3. Collection Card Design

### 3.1. Default State

Pada kondisi normal:

- Kartu hanya menampilkan gambar.
- Gambar memenuhi seluruh area kartu.
- Tidak menampilkan judul, deskripsi, label, maupun statistik.
- Gunakan gambar fotografi autentik yang relevan dengan kategori.
- Pastikan gambar memiliki komposisi yang baik dan tidak terpotong pada bagian penting.

### 3.2. Hover State

Ketika pointer berada di atas kartu:

- Tambahkan overlay gelap pada gambar.
- Overlay dapat menggunakan gradient agar informasi di bagian bawah lebih mudah dibaca.
- Tampilkan informasi kartu secara bertahap.
- Gunakan transisi yang halus dan tidak berlebihan.

Informasi yang ditampilkan:

1. Label kategori kecil: `KOLEKSI`.
2. Nama kategori menggunakan font serif.
3. Deskripsi singkat kategori.
4. Statistik jumlah data.

Contoh konten kartu:

**Bahan**

- Label: `KOLEKSI`
- Judul: `Bahan`
- Deskripsi: `Koleksi bahan yang digunakan dalam penyusunan berbagai Banten Bali.`
- Statistik: `200+`

**Komponen**

- Label: `KOLEKSI`
- Judul: `Komponen`
- Deskripsi: `Koleksi komponen penyusun yang membentuk berbagai jenis Banten Bali.`
- Statistik: jumlah komponen aktual.

**Banten**

- Label: `KOLEKSI`
- Judul: `Banten`
- Deskripsi: `Koleksi berbagai jenis Banten Bali beserta informasi dan wilayah asalnya.`
- Statistik: jumlah Banten aktual.

### 3.3. Posisi Konten

- Informasi ditempatkan di bagian bawah kartu.
- Berikan padding internal yang cukup.
- Judul kategori menjadi elemen paling dominan.
- Deskripsi memiliki lebar yang nyaman dibaca.
- Statistik diletakkan di bawah deskripsi dengan ukuran font besar.
- Pastikan semua konten memiliki kontras yang baik terhadap gambar.

## 4. Count-Up Animation

Statistik pada setiap collection card menggunakan animasi count-up.

### Behavior

- Angka dimulai dari `0`.
- Angka bertambah secara bertahap hingga mencapai nilai target.
- Animasi dipicu ketika card pertama kali memasuki kondisi hover.
- Durasi animasi sekitar 800–1200 ms.
- Gunakan easing yang halus agar pergerakan angka terasa natural.
- Jangan menjalankan animasi secara terus-menerus selama pointer berada di atas kartu.
- Ketika pointer keluar dan masuk kembali, animasi boleh dijalankan kembali.

### Data

- Nilai akhir harus berasal dari jumlah data aktual pada database.
- Jangan menggunakan angka dummy atau hardcoded untuk statistik produksi.
- Format angka harus tetap konsisten, misalnya `200+`.
- Jika nilai target berubah, animasi harus mengikuti nilai terbaru.

### Accessibility

- Hormati preferensi `prefers-reduced-motion`.
- Jika pengguna mengaktifkan pengurangan animasi, tampilkan angka akhir secara langsung.
- Pastikan informasi statistik tetap dapat dibaca oleh screen reader.

## 5. Custom Cursor Interaction

Setiap card memiliki custom cursor ketika pointer berada di area kartu.

### Appearance

- Bentuk: lingkaran.
- Ukuran: **50 × 50 px**.
- Background: hijau pastel.
- Ikon: `ArrowUpRight` dari Lucide React.
- Warna ikon: gelap.
- Ikon berada tepat di tengah lingkaran.
- Tidak menggunakan border atau shadow berlebihan.

### Behavior

- Custom cursor muncul ketika pointer memasuki area card.
- Mengikuti posisi pointer secara halus.
- Gunakan transisi ringan untuk kemunculan dan pergerakan.
- Custom cursor menghilang ketika pointer keluar dari area card.
- Custom cursor menggantikan tampilan pointer normal selama berada di area card.
- Gunakan `pointer-events: none` agar custom cursor tidak menghalangi interaksi dengan card.

### Responsive dan Accessibility

- Custom cursor hanya aktif pada perangkat yang menggunakan pointer presisi.
- Jangan tampilkan custom cursor pada perangkat touchscreen.
- Pastikan navigasi tetap dapat digunakan melalui keyboard.
- Jangan menghilangkan indikator fokus keyboard.

## 6. Card Navigation

- Seluruh area card dapat diklik.
- Setiap card mengarah ke halaman katalog kategori terkait.
- Gunakan semantic link, bukan sekadar elemen `div` dengan click handler.
- Custom cursor hanya menjadi elemen visual, bukan pengganti fungsi navigasi.

Rute tujuan:

| Card     | Destination |
| -------- | ----------- |
| Banten   | `/banten`   |
| Komponen | `/komponen` |
| Bahan    | `/bahan`    |

## 7. Typography

- Judul section: Nanum Myeongjo atau font serif utama website.
- Deskripsi section: Outfit.
- Label kategori: Outfit, uppercase, dengan letter spacing ringan.
- Judul kategori pada card: Nanum Myeongjo, ukuran besar.
- Deskripsi card: Outfit, ukuran nyaman dibaca.
- Statistik: font dengan ukuran besar dan warna hijau pastel.

Pertahankan konsistensi typography dengan Hero Section.

## 8. Color Direction

| Element                  | Color                   |
| ------------------------ | ----------------------- |
| Section background       | Off-white               |
| Heading                  | `#2C2C2D`               |
| Description              | `#535353`               |
| Accent green             | `#D9F6B1`               |
| Card overlay             | Black with transparency |
| Custom cursor background | `#D9F6B1`               |
| Custom cursor icon       | `#2C2C2D`               |
| Statistic                | `#D9F6B1`               |

Gunakan warna secara konsisten dan hindari penambahan warna aksen baru yang tidak diperlukan.

## 9. Responsive Behavior

### Desktop

- Header menggunakan horizontal alignment.
- Tiga card ditampilkan dalam satu baris.
- Custom cursor dan hover interaction aktif.
- Statistik menggunakan count-up animation.

### Tablet

- Header menyesuaikan lebar layar.
- Card dapat menggunakan grid dua kolom jika diperlukan.
- Pastikan ukuran gambar tetap proporsional.
- Informasi card tetap mudah diakses.

### Mobile

- Header menggunakan layout vertikal.
- CTA ditempatkan di bawah deskripsi atau menyesuaikan komposisi.
- Card ditampilkan satu kolom atau horizontal scroll sesuai kebutuhan layout.
- Informasi card harus selalu dapat diakses tanpa hover.
- Custom cursor tidak ditampilkan.
- Pastikan ukuran teks dan tombol tetap nyaman digunakan melalui touchscreen.

## 10. Animation Guidelines

Gunakan animasi secara sederhana dan konsisten.

| Element          | Animation                           |
| ---------------- | ----------------------------------- |
| Card image       | Subtle scale on hover               |
| Card overlay     | Fade in                             |
| Card information | Fade in with slight upward movement |
| Statistic        | Count-up                            |
| Custom cursor    | Smooth follow and fade in/out       |
| CTA button       | Subtle background transition        |

Hindari:

- Animasi yang terlalu lambat.
- Efek bouncing berlebihan.
- Animasi dekoratif yang tidak memiliki tujuan.
- Pergerakan elemen yang mengganggu keterbacaan.

## 11. Image Guidelines

- Gunakan gambar fotografi autentik yang relevan dengan budaya Bali dan Banten.
- Hindari penggunaan gambar generik yang tidak merepresentasikan kategori.
- Setiap kategori harus memiliki gambar yang berbeda dan relevan.
- Pastikan kualitas gambar cukup tinggi.
- Gunakan rasio gambar yang konsisten.
- Gunakan Next.js Image untuk optimasi gambar.

## 12. Implementation Notes

- Buat collection card sebagai reusable component.
- Data setiap kategori dikelola melalui konfigurasi atau sumber data yang sesuai.
- Hindari menulis komponen card yang sama berulang kali.
- Statistik harus mengambil jumlah data aktual.
- Gunakan Lucide React untuk ikon custom cursor.
- Gunakan Motion atau mekanisme animasi yang sudah tersedia dalam proyek.
- Hindari menambahkan dependency baru jika kebutuhan dapat dipenuhi oleh library yang sudah digunakan.
- Pastikan implementasi tidak menimbulkan hydration mismatch.
- Perhatikan cleanup event listener dan animation frame jika custom cursor diimplementasikan menggunakan pointer tracking.
- Pastikan interaksi hover tidak mengganggu aksesibilitas keyboard dan touchscreen.

## 13. Acceptance Criteria

- [ ] Section memiliki header berisi judul, deskripsi, dan CTA.
- [ ] Terdapat tiga collection card: Banten, Komponen, dan Bahan.
- [ ] Ketiga card memiliki ukuran, rasio, dan border radius yang konsisten.
- [ ] Default state hanya menampilkan gambar.
- [ ] Hover menampilkan overlay dan informasi kategori.
- [ ] Statistik menggunakan animasi count-up dari nol ke nilai target.
- [ ] Count-up tidak berjalan berulang selama pointer tetap berada di card.
- [ ] Custom cursor berbentuk lingkaran berukuran tepat 50 × 50 px.
- [ ] Custom cursor menampilkan ikon panah `ArrowUpRight`.
- [ ] Custom cursor mengikuti pointer dengan pergerakan halus.
- [ ] Custom cursor tidak menghalangi klik.
- [ ] Custom cursor tidak ditampilkan pada perangkat touchscreen.
- [ ] Seluruh card dapat diklik dan mengarah ke katalog yang benar.
- [ ] Informasi tetap dapat diakses tanpa hover pada perangkat mobile.
- [ ] Statistik menggunakan data aktual.
- [ ] Tampilan responsif pada desktop, tablet, dan mobile.
- [ ] Preferensi reduced motion dihormati.

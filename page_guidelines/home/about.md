Implementasikan section **About / Siapa & Kenapa** pada landing page BantenPedia berdasarkan screenshot desain referensi yang diberikan.

### Layout

Buat layout editorial asimetris dengan tiga kolom utama:

1. **Header**
    - Judul "Siapa & Kenapa" berada di tengah.
    - Deskripsi singkat berada tepat di bawah judul.
    - Keduanya menggunakan text alignment center.

2. **Kolom kiri — Siapa**
    - Judul "Siapa" menggunakan font serif.
    - Deskripsi singkat berada di bawah judul.
    - Satu gambar landscape ditempatkan di bagian bawah.

3. **Kolom tengah — Main Image**
    - Satu gambar utama berukuran besar dengan orientasi portrait.
    - Tinggi gambar menyesuaikan komposisi dua kolom lainnya.
    - Gambar menjadi elemen visual paling dominan.

4. **Kolom kanan — Kenapa**
    - Satu gambar landscape ditempatkan di bagian atas.
    - Judul "Kenapa" dan deskripsi ditempatkan di bawah gambar.

### Visual Guidelines

- Pertahankan layout asimetris seperti screenshot.
- Gunakan background off-white yang konsisten dengan landing page.
- Heading menggunakan Nanum Myeongjo.
- Body text menggunakan Outfit.
- Warna heading `#2C2C2D`.
- Warna body text `#535353`.
- Gunakan border radius gambar sekitar 36–40px.
- Hindari border, drop shadow, dan ornamen dekoratif yang tidak diperlukan.
- Gunakan spacing yang proporsional dan whitespace yang cukup.

### Image Guidelines

- Gunakan gambar yang relevan dengan budaya dan tradisi Bali.
- Pertahankan rasio landscape untuk gambar kiri dan kanan.
- Gunakan rasio portrait untuk gambar tengah.
- Gunakan placeholder gambar sementara jika aset final belum tersedia.
- Jangan menggunakan Unsplash API atau mengambil gambar secara otomatis.

### Responsive Behavior

- Desktop: pertahankan layout tiga kolom asimetris.
- Tablet: sesuaikan ukuran kolom dan gambar agar tetap proporsional.
- Mobile: susun konten secara vertikal dengan urutan header, Siapa, gambar utama, lalu Kenapa.
- Pastikan gambar tidak terdistorsi dan teks tetap mudah dibaca.

### Implementation Rules

- Tempatkan komponen di `src/components/landing/about-section/`.
- Integrasikan section ke landing page yang sudah ada.
- Ikuti struktur folder dan coding guidelines proyek.
- Gunakan komponen function dengan struktur yang bersih.
- Jangan membuat abstraksi atau komponen tambahan yang tidak diperlukan.
- Jangan mengubah section lain, global styling, konfigurasi, atau dependency yang tidak berkaitan.
- Gunakan Next.js Image dengan konfigurasi ukuran atau container yang benar.
- Pastikan tidak ada TypeScript error, lint error, maupun hydration mismatch.

**Penting:** Screenshot merupakan acuan visual utama. Jangan mengubah konsep layout menjadi tiga card biasa atau layout simetris. Pertahankan karakter editorial asimetrisnya.

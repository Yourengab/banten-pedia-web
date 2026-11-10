# Hero Section — BantenPedia

## 1. Design Direction

Hero section merupakan bagian pembuka landing page BantenPedia.

Konsep desain:

- Minimalist editorial.
- Centered composition.
- Warm and clean atmosphere.
- Cultural identity through a frangipani flower visual.
- Generous whitespace.
- Clear typographic hierarchy.

Gunakan screenshot referensi Hero Section sebagai acuan visual utama.

Jangan menambahkan ornamen dekoratif yang tidak terdapat pada referensi.

## 2. Color Palette

| Element                | Color          | HEX                       |
| ---------------------- | -------------- | ------------------------- |
| Heading                | Dark Charcoal  | `#2C2C2D`                 |
| Paragraph / Small Text | Dark Gray      | `#535353`                 |
| Highlight / CTA        | Light Green    | `#D9F6B1`                 |
| Background             | Warm Off-White | Mengikuti warna referensi |

Aturan:

- Heading menggunakan `#2C2C2D`.
- Paragraf dan teks kecil menggunakan `#535353`.
- Hijau `#D9F6B1` digunakan untuk highlight headline dan background CTA.
- Hindari warna tambahan yang tidak diperlukan.

## 3. Typography

### Font Family

**Serif**

- Font: `Nanum Myeongjo`
- Letter spacing: `-0.02em`
- Usage: Main headline.

**Sans-serif**

- Font: `Outfit`
- Letter spacing: `-0.02em`
- Usage: Eyebrow, paragraph, button, and supporting text.

### Typography Hierarchy

| Element      | Font           | Weight | Size |
| ------------ | -------------- | ------ | ---- |
| Eyebrow      | Outfit         | 500    | 14px |
| Main Heading | Nanum Myeongjo | 700    | 38px |
| Description  | Outfit         | 400    | 14px |
| CTA          | Outfit         | 500    | 13px |

Ukuran dapat disesuaikan secara responsif menggunakan `clamp()`.

## 4. Layout Structure

Gunakan centered vertical layout.

Urutan elemen:

1. Frangipani flower image.
2. Eyebrow text.
3. Main headline.
4. Supporting description.
5. Primary CTA.

Seluruh elemen memiliki alignment center.

### Layout Specifications

- Content container: centered.
- Maximum content width: sekitar `760px`.
- Horizontal alignment: center.
- Vertical spacing: generous whitespace.
- Tidak menggunakan card atau border pada hero container.
- Tidak menggunakan drop shadow.

## 5. Content

### Flower Image

Visual utama berupa bunga kamboja Bali berwarna kuning-putih dengan daun hijau.

- Posisi: paling atas.
- Alignment: center.
- Gunakan image dengan background transparan jika tersedia.
- Pertahankan proporsi asli gambar.
- Hindari crop yang menghilangkan bentuk bunga.

### Eyebrow

Text:

`ENSIKLOPEDIA BANTEN BALI`

Style:

- Outfit.
- Uppercase.
- Letter spacing sekitar `0.12em`.
- Color `#535353`.
- Center aligned.

### Main Heading

Text:

`Mengenal Banten Bali Lebih Dekat.`

Style:

- Nanum Myeongjo.
- Color `#2C2C2D`.
- Center aligned.
- Highlight hanya pada teks `Lebih Dekat.` menggunakan background `#D9F6B1`.
- Highlight mengikuti ukuran teks, bukan seluruh container.
- Hindari padding highlight yang terlalu besar.

### Supporting Description

Text:

`Dataset digital Banten Bali yang berisi informasi banten, wilayah asal, komponen penyusun, proses pembuatan komponen penyusun.`

Style:

- Outfit.
- Color `#535353`.
- Center aligned.
- Maximum width sekitar `500px`.
- Line height sekitar `1.5`.

### Primary CTA

Text:

`Saya Ingin Tahu`

Style:

- Background `#D9F6B1`.
- Text `#2C2C2D`.
- Pill-shaped.
- Padding horizontal `24px`.
- Padding vertical `12px`.
- Border: none.
- Shadow: none.
- Hover: subtle brightness or background transition.

CTA mengarahkan pengguna menuju section informasi berikutnya pada landing page.

## 6. Spacing

Gunakan spacing yang konsisten.

| Element               | Spacing |
| --------------------- | ------: |
| Flower → Eyebrow      |    24px |
| Eyebrow → Heading     |    12px |
| Heading → Description |    16px |
| Description → CTA     |    28px |
| Hero bottom spacing   |    96px |

Sesuaikan spacing jika diperlukan untuk mempertahankan proporsi screenshot.

## 7. Responsive Behavior

### Desktop

- Seluruh elemen tetap center aligned.
- Heading berada dalam satu baris jika lebar layar mencukupi.
- Description menggunakan maximum width.
- Pertahankan whitespace yang luas.

### Tablet

- Heading boleh mengecil secara proporsional.
- Description tetap center aligned.
- Jaga jarak antar elemen.

### Mobile

- Heading dapat membungkus menjadi dua baris.
- Ukuran bunga diperkecil.
- Description menggunakan lebar container yang tersedia.
- CTA tetap berada di tengah.
- Kurangi vertical whitespace agar konten tidak terlalu panjang.

## 8. Interaction & Motion

- Hero tidak memerlukan animasi kompleks.
- CTA memiliki hover transition yang halus.
- Jika menggunakan entrance animation, gunakan fade-in sederhana.
- Hindari parallax dan animasi dekoratif.
- Pastikan konten tetap terlihat ketika motion dikurangi.

## 9. Implementation Rules

1. Implementasikan hanya Hero Section.
2. Jangan mengubah section landing page lainnya.
3. Gunakan komponen React yang reusable jika relevan.
4. Gunakan font Nanum Myeongjo dan Outfit.
5. Gunakan CSS variables atau design tokens untuk warna.
6. Jangan menambahkan ornamen baru.
7. Jangan mengganti copywriting tanpa persetujuan.
8. Pastikan responsive pada desktop, tablet, dan mobile.
9. Gunakan gambar bunga kamboja yang telah disiapkan sebagai asset.
10. Cocokkan hasil implementasi dengan screenshot referensi.

## 10. Acceptance Criteria

- [ ] Background sesuai referensi.
- [ ] Bunga kamboja berada di bagian paling atas dan center.
- [ ] Eyebrow menggunakan Outfit.
- [ ] Heading menggunakan Nanum Myeongjo.
- [ ] Highlight `Lebih Dekat.` menggunakan `#D9F6B1`.
- [ ] Paragraph menggunakan `#535353`.
- [ ] CTA menggunakan background `#D9F6B1`.
- [ ] Semua elemen center aligned.
- [ ] Whitespace dan proporsi sesuai screenshot.
- [ ] Responsive tanpa horizontal overflow.

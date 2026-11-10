# Clean Code Guidelines

> Aturan penulisan dan pemeliharaan kode untuk project BantenPedia
> berbasis Next.js, React, TypeScript, dan Tailwind CSS.

Dokumen ini menjadi pedoman saat menulis, mengubah, melakukan review,
atau refactor kode. Prioritaskan keterbacaan, konsistensi, kemudahan
pemeliharaan, aksesibilitas, dan kompatibilitas dengan versi library
yang digunakan project.

## 1. Prinsip Umum

-   Tulis kode yang mudah dibaca dan dipahami oleh developer lain.
-   Utamakan solusi sederhana; hindari abstraksi atau pola yang belum
    diperlukan.
-   Ikuti pola dan konvensi yang sudah digunakan project sebelum
    memperkenalkan pola baru.
-   Jangan mengubah perilaku, desain, atau alur aplikasi di luar cakupan
    tugas.
-   Hindari duplikasi kode. Abstraksikan hanya jika ada pola berulang
    yang memang layak digunakan bersama.
-   Jangan menambahkan dependency baru jika kebutuhan dapat dipenuhi
    dengan library atau utilitas yang sudah tersedia.
-   Jangan menonaktifkan aturan lint, TypeScript, atau pemeriksaan
    keamanan hanya untuk menghilangkan error.
-   Jangan mengorbankan type safety dengan `any`, type assertion, atau
    non-null assertion tanpa alasan yang jelas.

## 2. Struktur File dan Folder

-   Pisahkan kode berdasarkan tanggung jawab dan fitur, bukan sekadar
    berdasarkan jenis file.
-   Letakkan komponen yang hanya digunakan oleh satu halaman dekat
    dengan halaman tersebut.
-   Pindahkan komponen ke direktori bersama jika digunakan lintas
    halaman atau fitur.
-   Pisahkan UI, business logic, data access, validasi, dan utilitas
    jika kompleksitasnya sudah membenarkan pemisahan.
-   Gunakan nama file dan folder yang konsisten dengan konvensi project.
-   Hindari membuat terlalu banyak folder atau file kecil tanpa manfaat
    yang jelas.
-   Jangan membuat barrel file (`index.ts`) secara berlebihan jika
    menyulitkan pelacakan import atau menimbulkan circular dependency.

Contoh struktur yang dapat digunakan bila sesuai dengan arsitektur
project:

``` text
src/
├── app/
├── components/
│   ├── ui/
│   └── shared/
├── features/
│   └── nama-fitur/
│       ├── components/
│       ├── hooks/
│       ├── services/
│       ├── types/
│       └── utils/
├── hooks/
├── lib/
├── services/
└── types/
```

Struktur tersebut merupakan referensi, bukan kewajiban untuk memindahkan
seluruh kode yang sudah ada.

## 3. React dan Komponen

-   Gunakan function component dan function declaration atau arrow
    function secara konsisten dengan pola project.
-   Setiap komponen harus memiliki tanggung jawab yang jelas.
-   Pisahkan komponen besar menjadi subkomponen ketika bagian tersebut
    memiliki tanggung jawab, state, atau penggunaan ulang yang jelas.
-   Jangan memecah komponen hanya berdasarkan jumlah baris.
-   Hindari komponen yang mengerjakan terlalu banyak hal sekaligus,
    misalnya mengambil data, memproses business logic, mengelola banyak
    state, dan merender seluruh halaman.
-   Gunakan props dengan tipe TypeScript yang eksplisit.
-   Hindari prop drilling yang berlebihan; pilih composition, context,
    atau state management yang memang sudah digunakan project.
-   Jangan mendefinisikan komponen baru di dalam komponen lain kecuali
    ada alasan kuat. Definisi ulang dapat menyebabkan identitas komponen
    berubah saat render.
-   Gunakan `key` yang stabil pada list. Hindari index sebagai key jika
    item dapat ditambah, dihapus, atau diurutkan ulang.
-   Jangan memanipulasi DOM secara langsung jika dapat diselesaikan
    melalui state, props, atau ref React.
-   Hindari side effect saat render.

### Hooks

-   Panggil React Hooks hanya pada level teratas function component atau
    custom hook.
-   Jangan memanggil Hooks di dalam kondisi, loop, callback, atau fungsi
    bersarang.
-   Patuhi `Rules of Hooks` dan `exhaustive-deps`.
-   Buat custom hook jika ada logika stateful yang digunakan ulang atau
    perlu dipisahkan agar komponen lebih mudah dibaca.
-   Jangan menggunakan `useEffect` untuk menghitung nilai yang dapat
    langsung diturunkan dari props atau state.
-   Gunakan `useMemo` dan `useCallback` bila ada alasan performa atau
    kebutuhan stabilitas referensi, bukan sebagai default.
-   Bersihkan subscription, event listener, timer, dan resource lain di
    cleanup effect jika diperlukan.

## 4. TypeScript

-   Utamakan tipe yang spesifik dan eksplisit pada batas antar-modul,
    props, API, dan data penting.
-   Hindari `any`. Gunakan `unknown` lalu lakukan narrowing jika tipe
    belum diketahui.
-   Gunakan `type` atau `interface` secara konsisten sesuai konvensi
    project.
-   Gunakan union type untuk status atau variasi data yang terbatas.
-   Tangani kemungkinan `null` dan `undefined` secara eksplisit.
-   Hindari duplikasi definisi tipe; gunakan kembali tipe yang memang
    merepresentasikan kontrak data yang sama.
-   Jangan menggunakan `as` untuk menutupi ketidaksesuaian tipe tanpa
    validasi.
-   Jangan mengubah konfigurasi TypeScript menjadi lebih longgar hanya
    agar build lolos.
-   Jangan menambahkan deklarasi global atau `@types` yang tidak
    diperlukan.

## 5. Penamaan dan Format Kode

-   Gunakan nama yang menjelaskan maksud, bukan nama singkat yang
    ambigu.
-   Komponen React menggunakan `PascalCase`.
-   Variabel, fungsi, dan custom hook mengikuti `camelCase`.
-   Konstanta yang benar-benar bersifat konstan dapat menggunakan
    `UPPER_SNAKE_CASE` sesuai konvensi project.
-   Nama boolean sebaiknya mencerminkan kondisi, misalnya `isLoading`,
    `hasError`, atau `canSubmit`.
-   Hindari singkatan yang tidak umum.
-   Satu fungsi sebaiknya mengerjakan satu tanggung jawab utama.
-   Jaga fungsi tetap ringkas dan mudah diuji; ekstrak bagian kompleks
    menjadi fungsi bernama.
-   Gunakan early return untuk mengurangi nested condition jika membuat
    alur lebih jelas.
-   Ikuti formatter project (misalnya Prettier) dan jangan melakukan
    format manual yang bertentangan dengannya.
-   Jangan mengubah format file yang tidak terkait dengan tugas tanpa
    kebutuhan.

## 6. Komentar dan Dokumentasi

-   Jangan menambahkan komentar untuk menjelaskan kode yang sudah jelas.
-   Komentar harus menjelaskan alasan, konteks, batasan, keputusan
    teknis, atau perilaku yang tidak biasa; bukan mengulang apa yang
    dilakukan kode.
-   Hindari komentar berlebihan, komentar dekoratif, emoji, dan komentar
    yang hanya menjadi pemisah visual.
-   Gunakan bahasa komentar yang konsisten. Untuk project ini, utamakan
    bahasa Inggris untuk komentar teknis agar konsisten dengan ekosistem
    kode, kecuali project sudah menetapkan bahasa lain.
-   Tulis komentar singkat, jelas, dan tetap relevan setelah kode
    berubah.
-   Perbarui atau hapus komentar yang sudah tidak sesuai dengan
    implementasi.
-   Gunakan TODO hanya jika ada tindak lanjut yang nyata. Sertakan
    konteks atau referensi tiket bila tersedia.
-   Tambahkan JSDoc pada API internal yang kompleks atau fungsi publik
    yang membutuhkan penjelasan kontrak. Jangan menambahkan JSDoc pada
    setiap fungsi sederhana.
-   Jangan meninggalkan kode yang dikomentari sebagai pengganti
    penghapusan atau version control.

Contoh:

``` ts
// Good: explains why this workaround exists.
// Keep this delay because the provider sends the completion event before the file is available.

// Bad: repeats what the code already says.
// Set loading to true.
setIsLoading(true);
```

## 7. Styling dan UI

-   Gunakan Tailwind CSS sesuai versi dan konfigurasi yang terpasang di
    project.
-   Ikuti design token, warna, spacing, typography, radius, dan komponen
    yang sudah ada.
-   Hindari inline style jika utility class atau pola styling project
    sudah mencukupi.
-   Hindari class Tailwind yang sangat panjang dan berulang; ekstrak
    komponen atau helper bila memang meningkatkan keterbacaan.
-   Jangan membuat variasi warna, spacing, atau radius baru tanpa
    kebutuhan desain.
-   Pertahankan tampilan responsif pada ukuran layar yang relevan.
-   Pastikan state UI seperti loading, empty, error, disabled, dan
    success ditangani dengan konsisten.
-   Jangan menambahkan shadow, border, animasi, atau dekorasi yang tidak
    sesuai dengan design system.
-   Pastikan kontras, focus state, ukuran target interaksi, dan hierarki
    visual tetap memadai.

## 8. Next.js

-   Ikuti App Router atau Pages Router yang sudah digunakan project;
    jangan mencampur pola tanpa alasan.
-   Pahami batas Server Component dan Client Component.
-   Jadikan komponen Server Component secara default pada App Router.
-   Tambahkan `"use client"` hanya ketika membutuhkan state, event
    handler, browser API, atau fitur client-side.
-   Letakkan `"use client"` sedekat mungkin dengan komponen yang
    membutuhkannya.
-   Jangan mengubah seluruh halaman menjadi Client Component hanya untuk
    satu interaksi kecil.
-   Gunakan mekanisme data fetching, caching, metadata, routing, dan
    error handling sesuai dokumentasi versi Next.js yang terpasang.
-   Gunakan `next/image` untuk gambar jika sesuai. Jika menggunakan
    `fill`, parent harus memiliki positioning dan ukuran yang valid.
-   Gunakan `width` dan `height` atau container dengan aspect ratio yang
    jelas untuk mencegah layout shift.
-   Prioritaskan hanya gambar LCP/hero yang benar-benar perlu; jangan
    memberi prioritas pada semua gambar.
-   Validasi domain gambar eksternal melalui `remotePatterns` jika
    menggunakan remote image.
-   Jangan menaruh secret atau private API key di kode client maupun
    variabel dengan prefix `NEXT_PUBLIC_`.
-   Gunakan route handler atau server-side code untuk operasi yang
    membutuhkan kredensial rahasia.

## 9. Data, API, dan Keamanan

-   Pisahkan akses API atau database dari komponen presentasi jika
    kompleksitasnya sudah meningkat.
-   Validasi input pada batas sistem, terutama data dari form, URL, API,
    dan database.
-   Jangan mempercayai data dari client.
-   Tangani error API secara eksplisit dan tampilkan pesan yang aman
    serta mudah dipahami.
-   Jangan menampilkan stack trace, secret, token, atau informasi
    internal kepada pengguna.
-   Jangan mencatat data sensitif ke console atau logging.
-   Gunakan environment variable untuk konfigurasi dan secret.
-   Jangan melakukan query atau request berulang yang sebenarnya dapat
    digabung atau di-cache dengan aman.
-   Hindari mengembalikan data lebih banyak daripada yang diperlukan.
-   Terapkan otorisasi di sisi server; menyembunyikan tombol di UI bukan
    mekanisme keamanan.
-   Gunakan parameterized query atau mekanisme query aman dari library
    database yang digunakan.

## 10. Form dan Aksesibilitas

-   Setiap input harus memiliki label yang jelas.
-   Gunakan elemen HTML semantik sesuai fungsinya.
-   Pastikan tombol, link, dan kontrol dapat digunakan dengan keyboard.
-   Jangan menggunakan elemen non-interaktif sebagai tombol tanpa alasan
    dan dukungan aksesibilitas.
-   Tampilkan pesan validasi yang jelas dan hubungkan dengan input
    terkait.
-   Jangan hanya mengandalkan warna untuk menyampaikan status atau
    error.
-   Sediakan alt text yang bermakna untuk gambar informatif; gunakan alt
    kosong untuk gambar dekoratif.
-   Ikuti aturan aksesibilitas dari library dan linter yang digunakan
    project.

## 11. State, Performa, dan Efisiensi

-   Tempatkan state sedekat mungkin dengan komponen yang menggunakannya.
-   Pilih state lokal untuk kebutuhan lokal; gunakan shared state hanya
    jika benar-benar dibutuhkan.
-   Hindari menyimpan nilai turunan sebagai state jika dapat dihitung
    dari state lain.
-   Hindari request, render, atau kalkulasi mahal yang tidak diperlukan.
-   Gunakan pagination, filtering di server, atau virtualisasi jika
    volume data memang membutuhkannya.
-   Hindari optimasi prematur; ukur atau identifikasi bottleneck sebelum
    menambah kompleksitas.
-   Pastikan event listener, subscription, dan request yang tidak lagi
    diperlukan dibersihkan atau dibatalkan bila sesuai.
-   Gunakan dynamic import atau lazy loading untuk bagian besar yang
    tidak perlu dimuat di awal, jika bermanfaat.

## 12. Error Handling dan Logging

-   Jangan membiarkan error penting tertelan tanpa penanganan.
-   Hindari `catch` kosong.
-   Berikan fallback yang sesuai untuk kegagalan yang dapat dipulihkan.
-   Bedakan error validasi, autentikasi, otorisasi, jaringan, dan server
    bila relevan.
-   Gunakan logging seperlunya dan jangan meninggalkan `console.log`
    debugging sebelum merge.
-   Jangan menampilkan pesan error teknis mentah kepada pengguna.
-   Gunakan error boundary atau mekanisme error handling framework jika
    sesuai.

## 13. Penggunaan Library dan Dependency

-   Ikuti dokumentasi resmi dan API sesuai versi library yang
    benar-benar terpasang.
-   Jangan menebak nama props, method, atau konfigurasi. Periksa type
    definition atau dokumentasi versi tersebut.
-   Gunakan library yang sudah tersedia sebelum menambahkan dependency
    baru.
-   Periksa kompatibilitas peer dependency dengan React, Next.js,
    TypeScript, dan Node.js yang digunakan.
-   Hindari memasang dua library untuk kebutuhan yang sama tanpa alasan.
-   Jangan menggunakan API deprecated jika tersedia alternatif yang
    didukung.
-   Jangan mengubah versi dependency utama atau konfigurasi build tanpa
    kebutuhan dan verifikasi.
-   Setelah menambah, menghapus, atau memperbarui dependency, jalankan
    instalasi, audit, lint, dan build yang relevan.
-   Jangan menggunakan `--force` atau `--legacy-peer-deps` untuk
    menutupi konflik tanpa memahami risikonya.
-   Jangan menambahkan `overrides` global tanpa memeriksa dampaknya pada
    seluruh dependency tree.

## 14. Testing dan Validasi

-   Tambahkan atau perbarui test ketika mengubah business logic,
    validasi, atau perilaku penting.
-   Uji kondisi normal, kondisi kosong, input tidak valid, dan kegagalan
    yang relevan.
-   Jangan menghapus test hanya agar pipeline lolos.
-   Jangan mengubah ekspektasi test untuk menyamarkan regresi.
-   Jalankan script yang tersedia di `package.json`; jangan
    mengasumsikan nama script.
-   Sebelum menyelesaikan pekerjaan, jalankan pemeriksaan yang relevan,
    minimal:
    -   lint
    -   type check jika tersedia
    -   test jika tersedia
    -   build
-   Laporkan pemeriksaan yang tidak dapat dijalankan dan alasannya.
    Jangan mengklaim berhasil jika belum dijalankan.

## 15. Aturan Saat Refactoring

-   Pahami implementasi dan pemanggilnya sebelum mengubah kode.
-   Pertahankan kontrak API, perilaku, URL, struktur data, dan tampilan
    kecuali perubahan memang diminta.
-   Hindari refactor besar yang tidak terkait dengan kebutuhan.
-   Lakukan perubahan bertahap agar regresi mudah dilacak.
-   Hapus import, variabel, fungsi, dan dependency yang benar-benar
    tidak digunakan.
-   Jangan menghapus kode hanya karena terlihat tidak digunakan sebelum
    memeriksa kemungkinan penggunaan dinamis atau eksternal.
-   Setelah refactor, periksa kembali seluruh pemanggil dan jalankan
    validasi.

## 16. Checklist Sebelum Menyelesaikan Task

-   [ ] Kode memiliki tanggung jawab yang jelas dan mudah dibaca.
-   [ ] Komponen besar sudah dipisah jika pemisahan memang memberi
    manfaat.
-   [ ] Tidak ada komentar berlebihan atau komentar yang sudah usang.
-   [ ] Tidak ada `any`, `eslint-disable`, atau type assertion yang
    tidak beralasan.
-   [ ] Tidak ada import, variabel, atau kode debugging yang tidak
    digunakan.
-   [ ] Hooks mengikuti Rules of Hooks.
-   [ ] Tampilan responsif dan state loading/error/empty ditangani.
-   [ ] Aksesibilitas dasar diperhatikan.
-   [ ] Tidak ada secret atau data sensitif di client/log.
-   [ ] Library digunakan sesuai dokumentasi dan versi yang terpasang.
-   [ ] Tidak ada perubahan tidak terkait yang merusak perilaku
    aplikasi.
-   [ ] Lint, type check, test, dan build dijalankan sesuai ketersediaan
    script.

## 17. Instruksi untuk AI Coding Agent

Saat mengerjakan project ini:

1.  Baca file dan pola implementasi yang relevan sebelum mengubah kode.
2.  Periksa `package.json`, konfigurasi, serta versi library sebelum
    memilih API atau menambah dependency.
3.  Ikuti guidelines ini dan konvensi yang sudah ada di project.
4.  Buat perubahan sekecil mungkin tetapi tetap menyelesaikan akar
    masalah.
5.  Pisahkan komponen, hooks, service, dan utilitas jika pemisahan
    membuat tanggung jawab lebih jelas.
6.  Jangan menambahkan komentar yang tidak diperlukan.
7.  Jangan mengubah desain atau perilaku yang tidak diminta.
8.  Jangan mengabaikan error TypeScript, lint, test, atau build.
9.  Setelah selesai, ringkas file yang diubah, alasan perubahan, dan
    hasil validasi.
10. Jika ada keputusan yang berisiko atau informasi penting yang belum
    tersedia, jelaskan asumsi dan tanyakan satu hal yang paling
    menentukan sebelum melakukan perubahan besar.

------------------------------------------------------------------------

**Prinsip akhir:** Kode yang baik bukan kode yang paling pendek atau
paling banyak abstraksinya, melainkan kode yang jelas, konsisten, aman,
teruji, dan mudah dipelihara.

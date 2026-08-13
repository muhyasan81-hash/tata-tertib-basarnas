# Tata Tertib BASARNAS Kendari — Website Dokumen

Website statis (HTML/CSS/JS murni — tanpa server, tanpa build tool) untuk
menampilkan dokumen tata tertib / identifikasi bahaya, penilaian, dan
pengendalian risiko K3 (HIRARC) Kantor SAR Kendari.

## Cara membuka

- **Cepat:** klik dua kali `index.html` untuk membuka langsung di browser.
- **Direkomendasikan:** upload seluruh folder ini ke hosting statis apa pun
  (misalnya cPanel, Netlify, Vercel, GitHub Pages, atau server internal
  kantor) lalu buka `index.html`. Tidak perlu database atau backend.

## Struktur folder

```
├── index.html              Halaman utama (satu-satunya file HTML)
├── css/
│   └── style.css            Semua styling
├── js/
│   ├── data.js               ISI SEMUA DOKUMEN (lihat panduan di bawah)
│   └── app.js                 Logika tampilan, pencarian, cetak, dsb.
└── assets/
    ├── logo-basarnas.png              Lambang BASARNAS
    └── matriks-referensi-risiko.jpg    Gambar lampiran matriks penilaian risiko
```

## Cara kerja

Website ini adalah *single page application* sederhana:

- `index.html` memuat `js/data.js` (data) lalu `js/app.js` (tampilan).
- Alamat halaman memakai format `#/doc/<slug>` untuk tiap dokumen, dan
  `#/` untuk beranda — sehingga tombol back/forward browser & tautan
  langsung tetap berfungsi walau tanpa server.
- Pencarian di beranda mencocokkan judul **dan seluruh isi tabel** setiap
  dokumen, jadi pencarian seperti "carabiner" atau "APD" akan tetap
  menemukan dokumen yang relevan walau kata itu tidak ada di judul.

## ➕ Menambahkan dokumen baru

**Cara termudah:** kirim file Word (.docx) dokumen baru ke Claude dan minta
"tambahkan sebagai dokumen baru di website Tata Tertib BASARNAS Kendari
yang sudah ada". Struktur tabel HIRARC pada dokumen BASARNAS punya banyak
sel gabungan (merged cell) yang cukup rumit untuk dipetakan manual ke HTML
dengan aman — Claude dapat mengulang proses ekstraksi yang sama persis
seperti dokumen-dokumen yang sudah ada, tanpa mengubah dokumen lain.

**Cara manual (untuk pengguna teknis):** buka `js/data.js` — file ini
berisi satu array bernama `BASARNAS_DOCUMENTS`. Setiap dokumen adalah satu
object dengan format:

```js
{
  "id": 8,
  "slug": "nama-url-unik-tanpa-spasi",
  "nama": "Nama Dokumen (tampil di menu)",
  "judul_asli": "JUDUL PERSIS SEPERTI DI DOKUMEN ASLI",
  "no_dok": "", "terbit": "", "no_rev": "0", "tgl_rev": "-",
  "footer_note": "Catatan kaki dokumen (jika ada)",
  "kategori": "Evakuasi",   // atau "Pelatihan" — bebas menambah kategori baru
  "table_html": "<table class=\"doc-table\">...</table>",
  "signature": {
    "catatan_label": "Catatan :",
    "kolom": [
      { "peran": "Disusun", "jabatan": "Ahli K3 Umum",
        "nama_raw": "Nama : ...", "tanggal_raw": "Tanggal :" }
    ]
  },
  "risk_summary": { "tinggi": 0, "sedang": 0, "rendah": 0 },
  "source_file": "nama_file_asli.docx"
}
```

Tambahkan satu object baru (dengan koma pemisah) ke dalam array — **jangan
menghapus atau mengubah object dokumen yang sudah ada.** Simpan file, lalu
refresh browser.

Field `table_html` harus berupa tabel HTML lengkap (elemen `<thead>` dan
`<tbody>`, dengan `rowspan`/`colspan` bila ada sel gabungan). Cara paling
aman menghasilkan ini untuk dokumen Word yang kompleks tetap lewat Claude.

## Kebijakan isi dokumen

Sesuai permintaan awal, seluruh isi tabel (kata, kalimat, angka, urutan
poin) ditampilkan **persis sama** dengan dokumen Word aslinya — termasuk
sel yang memang kosong pada dokumen asli. Yang disesuaikan hanya tampilan
visual: warna, tata letak, lencana warna tingkat risiko (merah/kuning/
hijau untuk tinggi/sedang/rendah), dan navigasi.

## Fitur yang tersedia

- 🏠 Beranda dengan daftar seluruh dokumen + jumlah item risiko tinggi/
  sedang/rendah per dokumen
- 🔍 Pencarian (judul dokumen + seluruh isi tabel)
- 🗂️ Filter kategori (Evakuasi / Pelatihan)
- 📄 Halaman per dokumen dengan Daftar Isi (lompat ke tiap Area/Aktivitas)
- 🖨️ Cetak dokumen (tata letak lanskap A4, otomatis menyembunyikan menu
  & tombol saat dicetak/disimpan sebagai PDF)
- 📱 Responsif untuk desktop, tablet, dan HP

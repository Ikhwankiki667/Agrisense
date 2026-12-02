# BRIEF - AgriSense (Projek Bahasa Indonesia)

Proyek Akhir: dashboard web analitik dengan backend lokal dan model forecast untuk pemantauan kondisi lingkungan lahan serta identifikasi pola kelembapan tanah dari dataset historis satu tahun.

## Keputusan yang sudah dibuat
- **v2 (2 Des 2026):** dashboard dirombak menjadi aplikasi analitik dengan backend FastAPI, model forecast Ridge, dan Chart.js lokal. Data CSV dibaca di server, bukan di browser.
- **v2:** endpoint `/api/dashboard?days=7|30|90` mengirim KPI, forecast 24 jam + interval 90%, evaluasi model, EDA (pola jam WIB, korelasi, distribusi), kualitas data, dan observasi terakhir dalam satu payload.
- **v2:** histori 30/90 hari diagregasi menjadi rata-rata harian agar tren terbaca; tampilan 7 hari tetap per jam.
- Dashboard v1 (statis, tanpa backend) tidak dipakai lagi.
- Soil_Moisture diperlakukan sebagai indeks relatif sensor (rentang 1,69-238,43, median 80,6), bukan persen volumetrik. Tidak ada kategori agronomis absolut maupun rekomendasi penyiraman.
- Status relatif memakai persentil riwayat: di bawah P10 (33,1) = Lebih kering, di atas P90 (134,4) = Lebih basah, selebihnya Normal.
- Waktu: stempel dataset UTC; kartu, label tanggal, tabel, dan grafik pola jam menampilkan WIB (UTC+7).
- Laporan final dibuat sebagai file baru (Laporan_AgriSense_Final.docx); file contoh tidak ditimpa dan versi lama hanya disimpan di Laporan/Arsip.
- Gambar laporan (tren, per jam, scatter, per periode) dihasilkan dari CSV yang sama dengan data yang dipakai dashboard.

## Lokasi penting
- Backend: backend/model.py (data + model), backend/server.py (FastAPI + static)
- Dashboard: AgriSense/ (index.html, app.js, styles.css, vendor/, README.md)
- Dataset: Dataset/soil_data_incl_rain_v3.csv (8.761 baris per jam, 11 Jun 2017 21:00 UTC - 11 Jun 2018 21:00 UTC)
- Referensi UI: docs/Refrensi UI/Agrisense UI.pdf
- Laporan aktif (satu-satunya acuan): Laporan/Laporan_AgriSense_Final.docx
- Gambar laporan: Laporan/Gambar/*.png

## Batasan yang masih berlanjut
- Belum ada koneksi sensor real-time, login, notifikasi, atau kontrol penyiraman. Backend dan model forecast sudah tersedia, tetapi sumber datanya masih CSV historis.
- Tidak ada kolom curah hujan pada dataset meski nama berkas memuat incl_rain.
- Kalibrasi volumetrik, kapasitas lapang, dan titik layu belum tersedia.

## Cara menjalankan
Dari folder Projek:
```
python backend/server.py
```
Buka http://127.0.0.1:8000/AgriSense/ · dokumentasi API di /docs

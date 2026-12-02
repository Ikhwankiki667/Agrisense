# STATUS - AgriSense

## Selesai
- [x] 2 Des 2026: **rombak v2** — backend FastAPI + model forecast Ridge + dashboard analitik. Dashboard lama (statis) diganti. API `/api/dashboard?days=` mengirim KPI, forecast 24 jam dengan interval 90% dari error uji, MAE/RMSE/R² vs baseline, pola jam WIB, korelasi, histogram, kualitas data, dan 8 observasi terakhir. Chart.js disimpan lokal. Diverifikasi lewat server 8000, klik 7/30/90 hari, screenshot desktop/mobile, dan cek console tanpa error.
- [x] 2 Des 2026: metrik v2 dari data yang sama — MAE 33,3 vs baseline 47,5 (29,8% lebih baik), RMSE 40,8, R² ≈ 0, interval 90% [−53,8; +73,9] poin. Forecast rata-rata 24 jam 83,7 (+12,3 dari observasi terakhir 71,4), status relatif Normal. Uji cepat: `python backend/model.py`.
- [x] Dashboard v1 dibuat dan diuji di AgriSense (filter 24 jam/7 hari/30 hari/1 tahun, lima kartu, grafik tren, pola per jam, parameter pendukung, status relatif P10/P90).
- [x] Laporan final (acuan aktif): Laporan/Laporan_AgriSense_Final.docx. Versi panjang 5 bab dipindahkan ke Laporan/Arsip/Laporan_Final_Agrisense.docx dan tidak dipakai lagi.
- [x] Gambar laporan dibuat dari CSV yang sama (tren, per jam, scatter, per periode) dan disisipkan pada Bab III-IV.
- [x] Verifikasi server lokal: http://localhost:8000/AgriSense/ merespons 200; tombol periode mengubah rentang; kartu cocok dengan baris terakhir CSV (71,4; 8,6 C; 10,8 C; 25,1 %; 22,9 C; status Normal).
- [x] Dokumen BRIEF.md dan STATUS.md dibuat agar konteks tidak hilang.

- [x] 1 Des 2026: revisi laporan dijalankan pada salinan baru (dari Laporan_Final_Agrisense.docx); salinan itu kini di `Laporan/Arsip/Laporan_AgriSense_v1.docx`. Yang dirapikan: judul seragam (tanpa "Kubis"), klaim BPS tanpa sumber dihapus, sitasi [5]-[9] yang menggantung dibersihkan, rujukan kesehatan di PENELITIAN TERKAIT diganti, daftar pustaka diisi 4 rujukan yang dapat diperiksa + catatan dataset/UI. File asli tidak disentuh.

- [x] 1 Des 2026: bagian **3.4 Sistem Desain Antarmuka** ada di `Laporan/Laporan_AgriSense_Final.docx` (hlm. 6-7): tabel 13 token warna `:root`, tabel tipografi/jarak, empat paragraf alasan (palet, tipografi, komposisi sidebar+topbar+content, fokus visual data historis & status relatif), komponen, breakpoint 1100/800/520, catatan adaptasi Agrisense UI.pdf dan keterbatasan. Terverifikasi di Word: 11 halaman, 7 tabel, 3 gambar; halaman 6-7 dicek lewat render PDF.

- [x] 1 Des 2026, setelah perbaikan UI (verdict Inspector): Lampiran A.1, Gambar 4.1, dan 4.2 diganti screenshot UI final periode 1 tahun; Tabel 4.4 diisi 24/168/720/8.761 baris + rentang WIB; label "Kelembapan tanah terakhir" disamakan; 3.4 dikoreksi (7 tautan sidebar, warna grafik dibaca dari token CSS, kontras WCAG AA: sweep 51 pasangan teks, minimum 4,56:1 pada label banner, token `--muted` #406B5C). Terverifikasi di Word: 11 halaman, 105 paragraf, 7 tabel, 3 gambar.

- [x] 1 Des 2026, menutup 4 saran Inspector: klaim kontras di 3.4 jadi 100 simpul teks / 77 pasangan unik, minimum 4,56:1, 0 di bawah 4,5 kecuali logo dekoratif aria-hidden; caption Lampiran A.1 jadi "versi halaman penuh dari Gambar 4.1 (UI final)"; `Laporan/Revisi/` dikosongkan ke `Laporan/Arsip/Laporan_AgriSense_v1.docx`; BRIEF hanya menunjuk `Laporan/Laporan_AgriSense_Final.docx`. Verifikasi Word: 11 halaman, 105 paragraf, 7 tabel, 3 gambar, 2.420 kata.

- [x] 1 Des 2026, setelah UI final: `Laporan/Laporan_AgriSense_Final.docx` diperbarui. Ditambah 2.4 Keterbatasan Data (Humidity min -5,04/15 negatif; Dew_Point > Atmospheric_Temp 8.210/8.761 = 93,7%), korelasi SM (0,12/0,12/0,01/0,00), dua screenshot UI final, baris uji 30 hari/1 tahun/navigasi, satuan °C diperbaiki. Terverifikasi terbaca: 86 paragraf, 5 tabel, 3 gambar.

- [x] 3 Des 2026: laporan disamakan dengan UI v2. Screenshot v1 diganti tiga tangkapan layar v2; ringkasan, batasan, tujuan, arsitektur, fitur, 3.4, 3.5 (backend + model), 4.2–4.4, 4.6 (evaluasi model), kesimpulan, saran, dan daftar pustaka diperbarui. Verifikasi Word: 13 halaman, 8 tabel, 3 gambar, tanpa halaman kosong; PDF diekspor dan dicek per halaman.

## Tujuan yang tertunda
- [ ] Koneksi sensor real-time, jika disetujui pembimbing. (v2 sudah punya backend + API; tinggal sumber data live.)
- [ ] Kalibrasi volumetrik dan ambang agronomis sebelum ada rekomendasi penyiraman.

## Temuan di luar scope
- File contoh laporan berisi campuran isi pertanian dan isi kesehatan (IoTensi tekanan darah); laporan final sudah diganti total agar konsisten dengan domain pertanian. File contoh tidak diubah.
- Daftar pustaka pada contoh menunjuk literatur hipertensi; laporan final menyelaraskan entri [1]-[4] dengan kutipan BAB I dan menambahkan catatan dataset serta referensi UI.
- Parameter pendukung memuat nilai negatif (kelembapan udara 15 observasi, titik embun 18 observasi) dan indeks kelembapan tanah 32,1% di atas 100; perlu ditandai sebagai data yang perlu diperiksa, bukan dibuang.

## Pertanyaan terbuka
- Nama anggota, program studi, dan institusi pada sampul laporan masih placeholder `[ISI ...]`; hanya pengguna yang bisa mengisi.
- `Laporan/Revisi/` sudah kosong; arsip laporan ada di `Laporan/Arsip/` (Laporan_Final_Agrisense.docx, Laporan_AgriSense_v1.docx).
- Audit Inspector: verdict LULUS DENGAN CATATAN, empat saran perapian sudah ditutup 1 Des 2026. Sisa non-blocker: placeholder identitas di sampul (hanya pengguna) dan tabel data alternatif untuk canvas (v2 sudah menampilkan tabel observasi terakhir, bukan seluruh seri).

## Angka kunci (semua dari soil_data_incl_rain_v3.csv)
- 8.761 observasi per jam, 11 Jun 2017 21:00 UTC - 11 Jun 2018 21:00 UTC.
- Indeks kelembapan tanah: min 1,69, P10 33,1, median 80,6, P90 134,4, max 238,43, rata-rata 83,0, simpangan baku 38,6.
- Rata-rata per jam WIB: 79,30 (01:00) sampai 85,68 (17:00).
- Korelasi dengan indeks kelembapan tanah: kelembapan udara 0,12, titik embun 0,12, suhu tanah 0,01, suhu udara 0,00.

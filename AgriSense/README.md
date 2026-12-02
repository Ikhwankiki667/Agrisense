# AgriSense v2

Dashboard analitik untuk dataset kelembapan tanah, dengan backend Python dan model forecast yang dievaluasi terbuka.

## Menjalankan

Dari folder `Projek`:

```powershell
python backend/server.py
```

Buka `http://127.0.0.1:8000/AgriSense/`. Dokumentasi API otomatis tersedia di `http://127.0.0.1:8000/docs`.

Tidak perlu menjalankan server statis terpisah: FastAPI menyajikan dashboard dan API dari port yang sama.

## Isi

- `backend/model.py` — memuat CSV, membangun fitur, melatih Ridge regression, menguji 14 hari terakhir, dan menyiapkan payload analitik.
- `backend/server.py` — FastAPI: static dashboard, `/api/dashboard?days=7|30|90`, dan `/docs`.
- `AgriSense/` — dashboard v2: KPI, forecast + interval, evaluasi model, EDA (pola jam, korelasi, distribusi), kualitas data, tabel observasi.
- `AgriSense/vendor/chart.umd.min.js` — Chart.js 4.4.7 (MIT) disimpan lokal agar dashboard tetap jalan tanpa internet.
- `requirements.txt` — dependensi Python (FastAPI, uvicorn, pandas, NumPy, scikit-learn).

## Model

- Target: `Soil_Moisture` (indeks sensor, bukan persen volumetrik).
- Fitur: lag 1–168 jam, rata-rata bergerak 6–48 jam, fitur jam dan hari.
- Evaluasi: 14 hari terakhir disisihkan; setiap hari diuji sebagai awal forecast rekursif 24 jam.
- Metrik aktual: MAE 33,3 vs baseline 47,5 (29,8% lebih baik); RMSE 40,8; R² ≈ 0.
- Autokorelasi lag-1 hanya 0,006; sinyal jangka pendek lemah, sehingga model cenderung kembali ke rata-rata.
- Interval 90% dihitung dari distribusi error uji; lebarnya menunjukkan ketidakpastian itu.
- Forecast adalah simulasi retrospektif dari ujung dataset 2018, bukan kondisi lahan saat ini.

## Uji cepat

```powershell
python backend/model.py
```

Perintah ini memastikan jumlah baris, panjang forecast, profil per jam, dan bahwa MAE model lebih baik dari baseline.

## Batasan

- Tidak ada sensor real-time, database, login, atau notifikasi.
- Tidak ada rekomendasi penyiraman: kalibrasi volumetrik belum tersedia.
- Dataset tetap satu-satunya sumber; model dilatih ulang setiap server start (±4 detik).

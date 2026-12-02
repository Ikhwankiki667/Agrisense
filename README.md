# AgriSense

Dashboard analitik kelembapan tanah dengan backend FastAPI dan model forecast yang dievaluasi terbuka.

## Menjalankan

```powershell
pip install -r requirements.txt
python backend/server.py
```

Buka `http://127.0.0.1:8000/AgriSense/`. Dokumentasi API ada di `http://127.0.0.1:8000/docs`.

## Struktur

- `backend/model.py` — pemuatan data, fitur, model Ridge, evaluasi, payload analitik.
- `backend/server.py` — FastAPI dan penyajian dashboard.
- `AgriSense/` — dashboard v2 (Chart.js lokal, responsif).
- `Dataset/soil_data_incl_rain_v3.csv` — 8.761 observasi per jam, Juni 2017–Juni 2018.
- `Laporan/` — laporan akhir dan gambar.
- `docs/` — brief, status, dan referensi UI.

## Model

Ridge regression pada lag 1–168 jam, rolling mean, dan fitur jam/hari. Evaluasi memakai 14 hari terakhir di luar training: MAE 33,3 vs baseline 47,5 (29,8% lebih baik), RMSE 40,8, R² ≈ 0. Sinyal jangka pendek lemah, sehingga forecast ditampilkan bersama interval 90%.

Forecast adalah simulasi retrospektif dari ujung dataset 2018, bukan kondisi lahan saat ini. Tidak ada rekomendasi penyiraman.

## Uji cepat

```powershell
python backend/model.py
```

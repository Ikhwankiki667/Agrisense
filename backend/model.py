"""Data + forecast layer for AgriSense v2.

ponytail: model is a small ridge autoregression with calendar features, refit
when the server starts. Upgrade to SARIMAX/boosting only if the data grows a
real short-term signal; on this dataset lag-1 autocorrelation is ~0.006.
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge

ROOT = Path(__file__).resolve().parents[1]
CSV = ROOT / "Dataset" / "soil_data_incl_rain_v3.csv"
STATIC = ROOT / "AgriSense"

HORIZON = 24
TEST_DAYS = 14
LAGS = (1, 2, 3, 6, 12, 24, 25, 48, 168)
WINDOWS = (6, 12, 24, 48)
FIELDS = ["Humidity", "Atmospheric_Temp", "Soil_Temp", "Soil_Moisture", "Dew_Point"]
LABELS = {
    "Humidity": "Kelembapan udara",
    "Atmospheric_Temp": "Suhu udara",
    "Soil_Temp": "Suhu tanah",
    "Dew_Point": "Titik embun",
}


def load() -> pd.DataFrame:
    df = pd.read_csv(CSV)
    df["Time"] = pd.to_datetime(df["Time"], utc=True)
    return df.sort_values("Time").set_index("Time")


DF = load()


def _row(ts: pd.Timestamp, hist) -> dict:
    h = np.asarray(hist, dtype=float)
    feats = {f"lag{lag}": h[-lag] for lag in LAGS}
    feats.update({f"roll{win}": h[-win:].mean() for win in WINDOWS})
    feats["hour_sin"] = np.sin(2 * np.pi * ts.hour / 24)
    feats["hour_cos"] = np.cos(2 * np.pi * ts.hour / 24)
    feats["dow_sin"] = np.sin(2 * np.pi * ts.dayofweek / 7)
    feats["dow_cos"] = np.cos(2 * np.pi * ts.dayofweek / 7)
    return feats


def _design(index, values):
    warm = max(LAGS)
    rows = [_row(index[i], values[:i]) for i in range(warm, len(values))]
    return pd.DataFrame(rows), np.asarray(values[warm:], dtype=float)


def _predict(model: Ridge, row: dict) -> float:
    cols = model.feature_names_in_
    return float(model.predict(pd.DataFrame([row], columns=cols))[0])


def _num(value: float, digits: int = 1) -> str:
    return f"{value:.{digits}f}".replace(".", ",")


def _quality() -> list[dict]:
    d = DF
    humidity = d["Humidity"]
    dew = d["Dew_Point"]
    air = d["Atmospheric_Temp"]
    soil = d["Soil_Moisture"]
    dew_above = int((dew > air).sum())
    above_100 = int((soil > 100).sum())
    return [
        {
            "label": "Kelembapan udara negatif",
            "count": int((humidity < 0).sum()),
            "detail": f"Nilai minimum {_num(humidity.min())}%. Kelembapan negatif tidak fisis, perlu dicek.",
            "level": "warn",
        },
        {
            "label": "Titik embun negatif",
            "count": int((dew < 0).sum()),
            "detail": f"Nilai minimum {_num(dew.min())} °C. Nilai ini tidak mungkin secara fisik.",
            "level": "warn",
        },
        {
            "label": "Titik embun di atas suhu udara",
            "count": dew_above,
            "detail": f"{_num(dew_above / len(d) * 100)}% baris. Titik embun seharusnya ≤ suhu udara; indikasi masalah sensor atau derivasi data.",
            "level": "warn",
        },
        {
            "label": "Indeks kelembapan di atas 100",
            "count": above_100,
            "detail": f"{_num(above_100 / len(d) * 100)}% baris. Skala ini indeks sensor, bukan persen volumetrik.",
            "level": "info",
        },
    ]


def history(days: int) -> tuple[list[dict], str]:
    start = DF.index[-1] - pd.Timedelta(days=days)
    part = DF.loc[DF.index > start, "Soil_Moisture"]
    if days > 7:
        part = part.tz_convert("Asia/Jakarta").resample("1D").mean()
        granularity = "harian"
    else:
        granularity = "per jam"
    return (
        [{"t": ts.isoformat(), "v": round(float(v), 2)} for ts, v in part.items()],
        granularity,
    )


def build() -> dict:
    values = DF["Soil_Moisture"].to_numpy(dtype=float)
    index = DF.index
    n = len(values)
    split = n - TEST_DAYS * HORIZON

    train_x, train_y = _design(index[:split], values[:split])
    model = Ridge(alpha=1.0).fit(train_x, train_y)

    preds, actuals = [], []
    for origin in range(TEST_DAYS):
        hist = list(values[: split + origin * HORIZON])
        for step in range(HORIZON):
            ts = index[split + origin * HORIZON + step]
            pred = _predict(model, _row(ts, hist))
            hist.append(pred)
            preds.append(pred)
            actuals.append(values[split + origin * HORIZON + step])

    actual = np.asarray(actuals)
    pred = np.asarray(preds)
    errors = actual - pred
    mae = float(np.mean(np.abs(errors)))
    rmse = float(np.sqrt(np.mean(errors**2)))
    r2 = float(1 - np.mean(errors**2) / np.var(actual))
    baseline = values[split - HORIZON : n - HORIZON]
    baseline_mae = float(np.mean(np.abs(actual - baseline)))
    lo_off, hi_off = (float(v) for v in np.percentile(errors, [5, 95]))

    all_x, all_y = _design(index, values)
    final = Ridge(alpha=1.0).fit(all_x, all_y)
    hist = list(values)
    points = []
    for step in range(1, HORIZON + 1):
        ts = index[-1] + pd.Timedelta(hours=step)
        value = _predict(final, _row(ts, hist))
        hist.append(value)
        points.append(
            {
                "t": ts.isoformat(),
                "v": round(value, 2),
                "lo": round(value + lo_off, 2),
                "hi": round(value + hi_off, 2),
            }
        )

    forecast_mean = float(np.mean([p["v"] for p in points]))
    p10, median, p90 = (float(v) for v in np.percentile(values, [10, 50, 90]))
    status = "Lebih kering" if forecast_mean < p10 else "Lebih basah" if forecast_mean > p90 else "Normal"

    corr = DF[FIELDS].corr()["Soil_Moisture"].drop("Soil_Moisture")
    corr_rows = sorted(
        [
            {"field": LABELS[key], "r": round(float(value), 3)}
            for key, value in corr.items()
        ],
        key=lambda item: abs(item["r"]),
        reverse=True,
    )

    wib_hour = DF.index.tz_convert("Asia/Jakarta").hour
    hourly = (
        DF["Soil_Moisture"].groupby(wib_hour).mean().reindex(range(24))
    )
    counts, edges = np.histogram(values, bins=np.arange(0, 241, 20))

    tail = DF.tail(8)
    recent = [
        {
            "t": ts.isoformat(),
            "soil": round(float(row.Soil_Moisture), 2),
            "humidity": round(float(row.Humidity), 2),
            "air": round(float(row.Atmospheric_Temp), 2),
            "soil_temp": round(float(row.Soil_Temp), 2),
            "dew": round(float(row.Dew_Point), 2),
        }
        for ts, row in tail.iterrows()
    ]

    return {
        "meta": {
            "rows": n,
            "start": index[0].isoformat(),
            "end": index[-1].isoformat(),
            "last_soil": round(float(values[-1]), 2),
            "p10": round(p10, 1),
            "median": round(median, 1),
            "p90": round(p90, 1),
            "above_100": int((values > 100).sum()),
        },
        "forecast": {
            "horizon": HORIZON,
            "mean": round(forecast_mean, 1),
            "delta": round(forecast_mean - float(values[-1]), 1),
            "status": status,
            "points": points,
        },
        "model": {
            "name": "Ridge · autoregresi + kalender",
            "alpha": 1.0,
            "features": len(final.feature_names_in_),
            "train_rows": int(len(train_y)),
            "test_rows": int(len(actual)),
            "test_days": TEST_DAYS,
            "split": index[split].isoformat(),
            "mae": round(mae, 1),
            "rmse": round(rmse, 1),
            "r2": round(r2, 3),
            "baseline_mae": round(baseline_mae, 1),
            "improvement": round(1 - mae / baseline_mae, 3),
            "interval_90": [round(lo_off, 1), round(hi_off, 1)],
        },
        "hourly": [
            {"hour": int(hour), "avg": round(float(value), 1)}
            for hour, value in hourly.items()
        ],
        "correlation": corr_rows,
        "distribution": {
            "labels": [f"{int(edges[i])}–{int(edges[i + 1])}" for i in range(len(counts))],
            "counts": [int(v) for v in counts],
        },
        "quality": _quality(),
        "recent": recent,
    }


if __name__ == "__main__":
    state = build()
    metric = state["model"]
    assert len(state["forecast"]["points"]) == HORIZON
    assert len(state["hourly"]) == 24
    assert len(history(7)[0]) == 7 * 24
    assert history(30)[1] == "harian"
    assert metric["mae"] < metric["baseline_mae"], metric
    print(
        f"OK {state['meta']['rows']} baris | MAE {metric['mae']} vs baseline "
        f"{metric['baseline_mae']} ({metric['improvement'] * 100:.1f}% lebih baik) | "
        f"R2 {metric['r2']} | forecast {state['forecast']['mean']}"
    )

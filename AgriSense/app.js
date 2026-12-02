const $ = (id) => document.getElementById(id);
const num = (value, digits = 1) =>
  Number(value).toLocaleString('id-ID', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const timeFmt = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit', month: 'short', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta',
});
const dateFmt = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta',
});
const shortFmt = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  hourCycle: 'h23', timeZone: 'Asia/Jakarta',
});
const dateOnly = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit', month: 'short', timeZone: 'Asia/Jakarta',
});

const charts = {};
let days = 7;
let controller;

Chart.defaults.font.family = 'Arial, Helvetica, sans-serif';
Chart.defaults.font.size = 11;
Chart.defaults.color = '#4a6b5f';
Chart.defaults.borderColor = '#e1f0e7';
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.boxWidth = 10;

const axis = {
  grid: { color: '#eaf5ee', drawTicks: false },
  border: { display: false },
  ticks: { maxTicksLimit: 7, padding: 8 },
};

function mount(id, config) {
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart($(id), config);
}

function chipClass(status) {
  if (status === 'Normal') return 'chip chip-ok';
  if (status === 'Lebih basah') return 'chip chip-cool';
  return 'chip chip-warn';
}

function render(data) {
  const { meta, forecast, model, history, hourly, correlation, distribution, quality, recent } = data;
  const lastTime = new Date(meta.end);
  const sign = forecast.delta >= 0 ? '+' : '−';
  const low = Math.min(...forecast.points.map((p) => p.lo));
  const high = Math.max(...forecast.points.map((p) => p.hi));

  $('datasetRange').textContent = `${dateFmt.format(new Date(meta.start))} – ${dateFmt.format(lastTime)}`;
  $('rowCount').textContent = meta.rows.toLocaleString('id-ID');
  $('dataPeriod').textContent = `${dateFmt.format(new Date(meta.start))} – ${dateFmt.format(lastTime)}`;
  $('lastUpdated').textContent = `Observasi terakhir ${timeFmt.format(lastTime)} WIB`;
  $('modelBadge').textContent = `${model.name} · ${model.features} fitur`;
  $('loading').hidden = true;

  $('bannerTitle').textContent = `Forecast 24 jam: ${num(forecast.mean)} — ${sign}${num(Math.abs(forecast.delta))} poin dari observasi terakhir.`;
  $('bannerText').textContent = `Status relatif ${forecast.status.toLowerCase()} terhadap riwayat (P10 ${num(meta.p10)} – P90 ${num(meta.p90)}). Rentang error 90% adalah ${num(low)}–${num(high)}. Ini simulasi dari ujung dataset 2018, bukan kondisi terkini.`;
  $('bannerForecast').textContent = num(forecast.mean);
  $('bannerDelta').textContent = `${sign}${num(Math.abs(forecast.delta))} vs terakhir`;
  $('bannerInterval').textContent = `${num(low)}–${num(high)}`;
  $('bannerStatus').textContent = forecast.status;

  const lastStatus = meta.last_soil < meta.p10 ? 'Lebih kering' : meta.last_soil > meta.p90 ? 'Lebih basah' : 'Normal';
  $('lastValue').textContent = num(meta.last_soil);
  $('lastChip').className = chipClass(lastStatus);
  $('lastChip').textContent = lastStatus;
  $('lastTime').textContent = `${timeFmt.format(lastTime)} WIB`;

  $('forecastValue').textContent = num(forecast.mean);
  $('forecastNote').textContent = `${sign}${num(Math.abs(forecast.delta))} vs observasi terakhir`;

  $('maeValue').textContent = num(model.mae);
  $('maeChip').textContent = `Skill ${num(model.improvement * 100)}%`;
  $('maeNote').textContent = `Baseline ${num(model.baseline_mae)}`;

  $('anomalyValue').textContent = meta.above_100.toLocaleString('id-ID');
  $('anomalyChip').textContent = `${num((meta.above_100 / meta.rows) * 100)}% baris`;
  $('anomalyNote').textContent = `dari ${meta.rows.toLocaleString('id-ID')} observasi`;

  $('maeCell').textContent = `${num(model.mae)} poin`;
  $('rmseCell').textContent = num(model.rmse);
  $('r2Cell').textContent = Math.abs(model.r2) < 0.01 ? '≈ 0' : num(model.r2, 2);
  $('baseCell').textContent = num(model.baseline_mae);
  $('skillCell').textContent = `${num(model.improvement * 100)}%`;
  $('modelVerdict').textContent = model.improvement > 0 && Math.abs(model.r2) < 0.05
    ? `Model ${num(model.improvement * 100)}% lebih baik dari baseline, tetapi R² mendekati nol: sebagian besar variasi belum terjelaskan. Gunakan rentang forecast, bukan angka tunggal.`
    : `Model ${num(model.improvement * 100)}% lebih baik dari baseline pola harian. Tetap perlakukan hasil sebagai simulasi, bukan kepastian.`;
  $('modelMeta').textContent = `Uji mulai ${dateFmt.format(new Date(model.split))} · ${model.test_rows} titik (${model.test_days} hari) · train ${model.train_rows.toLocaleString('id-ID')} baris.`;

  $('qualityCount').textContent = `${quality.length} catatan`;
  $('qualityList').replaceChildren(...quality.map((item) => {
    const row = document.createElement('article');
    row.className = `quality-row ${item.level}`;
    const body = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = item.label;
    const detail = document.createElement('p');
    detail.textContent = item.detail;
    body.append(title, detail);
    const count = document.createElement('span');
    count.className = 'quality-count mono';
    count.textContent = item.count.toLocaleString('id-ID');
    row.append(body, count);
    return row;
  }));

  $('recentBody').innerHTML = recent.map((r) => `
    <tr>
      <td class="mono">${timeFmt.format(new Date(r.t))}</td>
      <td class="mono">${num(r.soil)}</td>
      <td class="mono">${num(r.humidity)}%</td>
      <td class="mono">${num(r.air)} °C</td>
      <td class="mono">${num(r.soil_temp)} °C</td>
      <td class="mono">${num(r.dew)} °C</td>
    </tr>`).join('');

  $('distMedian').textContent = num(meta.median);
  $('distP10').textContent = num(meta.p10);
  $('distP90').textContent = num(meta.p90);

  const hottest = hourly.reduce((a, b) => (b.avg > a.avg ? b : a));
  const coolest = hourly.reduce((a, b) => (b.avg < a.avg ? b : a));
  $('hourlyNote').textContent = `Tertinggi ${String(hottest.hour).padStart(2, '0')}.00 WIB (${num(hottest.avg)}), terendah ${String(coolest.hour).padStart(2, '0')}.00 WIB (${num(coolest.avg)}). Selisih hanya ${num(hottest.avg - coolest.avg)} poin.`;

  const strongest = correlation[0];
  $('corrNote').textContent = `Korelasi terkuat: ${strongest.field.toLowerCase()} (r = ${num(strongest.r, 2)}). Nilai di bawah 0,2 tergolong lemah; tidak ada parameter yang menjelaskan kelembapan secara kuat.`;

  const historyLabel = data.history_granularity === 'harian' ? 'Rata-rata harian' : 'Observasi per jam';
  $('chartNote').textContent = `${historyLabel} hingga ${timeFmt.format(lastTime)} WIB, lalu forecast ${forecast.horizon} jam ke depan.`;
  $('chartRange').textContent = `${dateFmt.format(new Date(history[0].t))} – ${dateFmt.format(new Date(forecast.points.at(-1).t))} WIB`;

  drawForecast(data, lastTime);
  drawHourly(hourly, hottest);
  drawCorrelation(correlation);
  drawDistribution(distribution, meta);
}

function drawForecast(data, lastTime) {
  const { history, forecast } = data;
  const daily = data.history_granularity === 'harian';
  const iso = [...history.map((p) => p.t), ...forecast.points.map((p) => p.t)];
  const labels = iso.map((t) => (daily ? dateOnly : shortFmt).format(new Date(t)));
  const bridge = history.length - 1;
  const lastValue = history.at(-1).v;
  const nulls = (n) => Array(n).fill(null);

  const actual = [...history.map((p) => p.v), ...nulls(forecast.points.length)];
  const predicted = [...nulls(history.length), ...forecast.points.map((p) => p.v)];
  predicted[bridge] = lastValue;
  const upper = [...nulls(history.length), ...forecast.points.map((p) => p.hi)];
  upper[bridge] = lastValue;
  const lower = [...nulls(history.length), ...forecast.points.map((p) => p.lo)];
  lower[bridge] = lastValue;

  mount('forecastChart', {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Batas atas 90%',
          data: upper,
          borderWidth: 0,
          pointRadius: 0,
          fill: '+1',
          backgroundColor: 'rgba(11, 158, 106, 0.13)',
        },
        { label: 'Batas bawah 90%', data: lower, borderWidth: 0, pointRadius: 0 },
        {
          label: daily ? 'Rata-rata harian' : 'Observasi',
          data: actual,
          borderColor: '#07523b',
          backgroundColor: '#07523b',
          borderWidth: 2,
          pointRadius: daily ? 2.5 : 0,
          tension: 0.25,
        },
        {
          label: 'Forecast 24 jam',
          data: predicted,
          borderColor: '#b7791f',
          backgroundColor: '#b7791f',
          borderWidth: 2,
          borderDash: [6, 4],
          pointRadius: 0,
          tension: 0.25,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: { x: axis, y: { ...axis, grace: '8%', ticks: { ...axis.ticks, callback: (v) => num(v, 0) } } },
      plugins: {
        legend: { labels: { filter: (item) => !item.text.startsWith('Batas') } },
        tooltip: {
          filter: (item) => !item.dataset.label.startsWith('Batas'),
          callbacks: {
            title: (items) => `${timeFmt.format(new Date(iso[items[0].dataIndex]))} WIB`,
            label: (item) => `${item.dataset.label}: ${num(item.parsed.y)}`,
          },
        },
      },
    },
  });
}

function drawHourly(hourly, hottest) {
  mount('hourlyChart', {
    type: 'line',
    data: {
      labels: hourly.map((h) => String(h.hour).padStart(2, '0')),
      datasets: [{
        label: 'Rata-rata indeks',
        data: hourly.map((h) => h.avg),
        borderColor: '#0b9e6a',
        backgroundColor: 'rgba(11, 158, 106, 0.12)',
        borderWidth: 2,
        fill: true,
        tension: 0.3,
        pointRadius: hourly.map((h) => (h.hour === hottest.hour ? 5 : 2.5)),
        pointBackgroundColor: hourly.map((h) => (h.hour === hottest.hour ? '#b7791f' : '#0b9e6a')),
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: { ...axis, title: { display: true, text: 'Jam WIB', color: '#4a6b5f', font: { size: 10 } } },
        y: {
          ...axis,
          suggestedMin: Math.min(...hourly.map((h) => h.avg)) - 3,
          suggestedMax: Math.max(...hourly.map((h) => h.avg)) + 3,
          ticks: { ...axis.ticks, callback: (v) => num(v, 0) },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (item) => `Rata-rata ${num(item.parsed.y)} indeks` } },
      },
    },
  });
}

function drawCorrelation(correlation) {
  mount('corrChart', {
    type: 'bar',
    data: {
      labels: correlation.map((c) => c.field),
      datasets: [{
        data: correlation.map((c) => c.r),
        backgroundColor: correlation.map((c) => (Math.abs(c.r) < 0.05 ? '#c7dfd3' : '#0b9e6a')),
        borderRadius: 5,
        barThickness: 24,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          ...axis,
          min: -0.05,
          max: 0.2,
          ticks: { ...axis.ticks, callback: (v) => num(v, 2) },
        },
        y: { grid: { display: false }, border: { display: false } },
      },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (item) => `r = ${num(item.parsed.x, 3)}` } },
      },
    },
  });
}

function drawDistribution(distribution, meta) {
  const mid = distribution.labels.map((label) => {
    const [a, b] = label.split('–').map(Number);
    return (a + b) / 2;
  });
  const colors = mid.map((value) => {
    if (value <= meta.p10) return '#e3a63b';
    if (value >= meta.p90) return '#5fa8c4';
    return '#0b9e6a';
  });

  mount('distChart', {
    type: 'bar',
    data: {
      labels: distribution.labels,
      datasets: [{ data: distribution.counts, backgroundColor: colors, borderRadius: 4, barPercentage: 0.96 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          ...axis,
          grid: { display: false },
          ticks: { maxTicksLimit: 6, padding: 6, callback: (_, i) => distribution.labels[i] },
        },
        y: { ...axis, ticks: { ...axis.ticks, callback: (v) => num(v, 0) } },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (items) => `Rentang ${items[0].label}`,
            label: (item) => `${item.parsed.y.toLocaleString('id-ID')} observasi`,
          },
        },
      },
    },
  });
}

async function load(selectedDays) {
  controller?.abort();
  controller = new AbortController();
  $('error').hidden = true;
  $('loading').hidden = false;
  try {
    const response = await fetch(`/api/dashboard?days=${selectedDays}`, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    days = selectedDays;
    render(data);
  } catch (error) {
    if (error.name === 'AbortError') return;
    $('loading').hidden = true;
    $('error').hidden = false;
  }
}

document.querySelectorAll('.segmented button').forEach((button) => {
  button.addEventListener('click', () => {
    const next = Number(button.dataset.days);
    if (next === days) return;
    document.querySelectorAll('.segmented button').forEach((b) => b.classList.toggle('active', b === button));
    load(next);
  });
});

const links = [...document.querySelectorAll('.nav-link')];
const sections = links
  .map((link) => $(link.getAttribute('href').slice(1)))
  .sort((a, b) => a.offsetTop - b.offsetTop);
function markActive() {
  const marker = window.scrollY + 120;
  const current = sections.filter((section) => section.offsetTop <= marker).at(-1) || sections[0];
  links.forEach((link) => {
    const active = link.getAttribute('href') === `#${current.id}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', markActive, { passive: true });
markActive();

load(days);

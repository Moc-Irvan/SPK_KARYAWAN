// ── DATA ─────────────────────────────────────────────────────────────────────
let kriteria = [
  { nama: 'Kinerja',          bobot: 30, tipe: 'benefit', skala: [
    { nilai: 1,  label: 'Sangat Buruk' },
    { nilai: 2,  label: 'Buruk' },
    { nilai: 3,  label: 'Cukup Buruk' },
    { nilai: 4,  label: 'Kurang Baik' },
    { nilai: 5,  label: 'Cukup' },
    { nilai: 6,  label: 'Cukup Baik' },
    { nilai: 7,  label: 'Baik' },
    { nilai: 8,  label: 'Sangat Baik' },
    { nilai: 9,  label: 'Luar Biasa' },
    { nilai: 10, label: 'Sempurna' },
  ]},
  { nama: 'Kedisiplinan',     bobot: 25, tipe: 'benefit', skala: [
    { nilai: 1, label: 'Sangat Tidak Disiplin' },
    { nilai: 2, label: 'Tidak Disiplin' },
    { nilai: 3, label: 'Kurang Disiplin' },
    { nilai: 4, label: 'Cukup Disiplin' },
    { nilai: 5, label: 'Disiplin' },
  ]},
  { nama: 'Pengalaman (thn)', bobot: 20, tipe: 'benefit', skala: [
    { nilai: 1, label: '< 1 Tahun' },
    { nilai: 2, label: '1–2 Tahun' },
    { nilai: 3, label: '3–5 Tahun' },
    { nilai: 4, label: '5–10 Tahun' },
    { nilai: 5, label: '> 10 Tahun' },
  ]},
  { nama: 'Komunikasi',       bobot: 15, tipe: 'benefit', skala: [
    { nilai: 1, label: 'Sangat Buruk' },
    { nilai: 2, label: 'Buruk' },
    { nilai: 3, label: 'Cukup' },
    { nilai: 4, label: 'Baik' },
    { nilai: 5, label: 'Sangat Baik' },
  ]},
  { nama: 'Inisiatif',        bobot: 10, tipe: 'benefit', skala: [
    { nilai: 1, label: 'Sangat Rendah' },
    { nilai: 2, label: 'Rendah' },
    { nilai: 3, label: 'Cukup' },
    { nilai: 4, label: 'Tinggi' },
    { nilai: 5, label: 'Sangat Tinggi' },
  ]},
];

let alternatif = [
  { nama: 'Andi Saputra',     nilai: [8, 4, 3, 4, 4] },
  { nama: 'Budi Hartono',     nilai: [7, 3, 2, 3, 3] },
  { nama: 'Citra Lestari',    nilai: [9, 5, 4, 5, 5] },
  { nama: 'Deni Firmansyah',  nilai: [6, 2, 1, 2, 2] },
];

// ── PAGE META ────────────────────────────────────────────────────────────────
const PAGE_META = {
  dashboard:  { title: 'Dashboard',            sub: 'Ringkasan sistem pendukung keputusan' },
  kriteria:   { title: 'Kriteria Penilaian',   sub: 'Tambah, edit, atau hapus kriteria dan bobotnya' },
  alternatif: { title: 'Data Karyawan',        sub: 'Kelola daftar kandidat karyawan' },
  ranking:    { title: 'Hasil Ranking',        sub: 'Perankingan karyawan berdasarkan metode SAW' },
  proses:     { title: 'Proses SAW',           sub: 'Detail langkah normalisasi dan pembobotan' },
};

// ── NAVIGATION ───────────────────────────────────────────────────────────────
function gotoPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.toggle('active', n.dataset.page === name);
  });
  const pg = document.getElementById('page-' + name);
  if (pg) pg.classList.add('active');
  document.getElementById('topbar-title').textContent = PAGE_META[name].title;
  document.getElementById('topbar-sub').textContent   = PAGE_META[name].sub;

  if (name === 'dashboard')  refreshDashboard();
  if (name === 'alternatif') renderAlt();
  if (name === 'ranking')    hitung();
  if (name === 'proses')     hitung();
}

// ── BOBOT INDICATOR ──────────────────────────────────────────────────────────
function updateBobot() {
  const total = kriteria.reduce((s, k) => s + k.bobot, 0);
  const pill  = document.getElementById('bobot-pill');
  pill.textContent = 'Bobot: ' + total + '%';
  pill.className   = 'bobot-pill ' + (Math.abs(total - 100) < 0.01 ? 'ok' : 'warn');
}

// ── KRITERIA ─────────────────────────────────────────────────────────────────
function renderKriteria() {
  const list = document.getElementById('kriteria-list');
  list.innerHTML = '';

  kriteria.forEach((k, i) => {
    const skalaRows = (k.skala || []).map((s, si) => `
      <div class="skala-row" id="skala-${i}-${si}">
        <input type="number" value="${s.nilai}" step="1" placeholder="Nilai"
          onchange="kriteria[${i}].skala[${si}].nilai = parseFloat(this.value) || 0; syncNilaiAlt()">
        <input type="text" value="${s.label}" placeholder="Label (contoh: Sangat Bagus)"
          onchange="kriteria[${i}].skala[${si}].label = this.value">
        <button class="btn btn-danger skala-del" onclick="hapusSkala(${i},${si})" title="Hapus baris">
          <i class="ti ti-minus"></i>
        </button>
      </div>`).join('');

    const row = document.createElement('div');
    row.className = 'kr-block';
    row.innerHTML = `
      <div class="kr-row">
        <input type="text" value="${k.nama}"
          onchange="kriteria[${i}].nama = this.value; renderAlt()"
          placeholder="Nama kriteria">
        <input type="number" value="${k.bobot}" min="0" max="100"
          onchange="kriteria[${i}].bobot = parseFloat(this.value) || 0; updateBobot()"
          placeholder="Bobot">
        <select onchange="kriteria[${i}].tipe = this.value">
          <option value="benefit" ${k.tipe === 'benefit' ? 'selected' : ''}>Benefit</option>
          <option value="cost"    ${k.tipe === 'cost'    ? 'selected' : ''}>Cost</option>
        </select>
        <button class="btn btn-danger" onclick="hapusKriteria(${i})" title="Hapus kriteria">
          <i class="ti ti-trash"></i>
        </button>
      </div>
      <div class="skala-wrap">
        <div class="skala-header">
          <span><i class="ti ti-list-numbers"></i> Skala Penilaian</span>
          <button class="btn btn-sm skala-add-btn" onclick="tambahSkala(${i})">
            <i class="ti ti-plus"></i> Tambah Pilihan
          </button>
        </div>
        <div class="skala-hdr-row">
          <span>Nilai (Angka)</span>
          <span>Label (Teks untuk Dropdown)</span>
          <span></span>
        </div>
        <div class="skala-list" id="skala-list-${i}">
          ${skalaRows}
        </div>
      </div>`;
    list.appendChild(row);
  });

  updateBobot();
  renderAlt();
}

function tambahSkala(i) {
  const skala = kriteria[i].skala || [];
  const lastNilai = skala.length ? skala[skala.length - 1].nilai + 1 : 1;
  skala.push({ nilai: lastNilai, label: 'Label Baru' });
  kriteria[i].skala = skala;
  renderKriteria();
}

function hapusSkala(i, si) {
  if ((kriteria[i].skala || []).length <= 1) { alert('Minimal 1 pilihan skala harus ada!'); return; }
  kriteria[i].skala.splice(si, 1);
  renderKriteria();
}

function syncNilaiAlt() {
  alternatif.forEach((a, ai) => {
    kriteria.forEach((k, ki) => {
      const skala = k.skala || [];
      if (skala.length && !skala.find(s => s.nilai === a.nilai[ki])) {
        a.nilai[ki] = skala[0].nilai;
      }
    });
  });
  renderAlt();
}

function tambahKriteria() {
  kriteria.push({ nama: 'Kriteria Baru', bobot: 0, tipe: 'benefit', skala: [
    { nilai: 1, label: 'Kurang' },
    { nilai: 2, label: 'Cukup' },
    { nilai: 3, label: 'Baik' },
    { nilai: 4, label: 'Sangat Baik' },
    { nilai: 5, label: 'Sempurna' },
  ]});
  alternatif.forEach(a => a.nilai.push(1));
  renderKriteria();
}

function hapusKriteria(i) {
  if (kriteria.length <= 1) { alert('Minimal 1 kriteria harus ada!'); return; }
  kriteria.splice(i, 1);
  alternatif.forEach(a => a.nilai.splice(i, 1));
  renderKriteria();
}

// ── ALTERNATIF ───────────────────────────────────────────────────────────────
function renderAlt() {
  const head = document.getElementById('alt-head');
  const body = document.getElementById('alt-body');

  head.innerHTML = `
    <tr>
      <th style="min-width:140px">Nama Karyawan</th>
      ${kriteria.map(k => {
        const skala = k.skala || [];
        const best = k.tipe === 'benefit'
          ? skala.reduce((a,b) => b.nilai > a.nilai ? b : a, skala[0] || {})
          : skala.reduce((a,b) => b.nilai < a.nilai ? b : a, skala[0] || {});
        return `
        <th style="min-width:130px">
          ${k.nama}
          <br><span style="font-weight:400;font-size:10px;color:rgba(148,163,184,.5);text-transform:none;letter-spacing:0">(${k.tipe})</span>
          <br><span style="font-weight:500;font-size:10px;color:#2dd4bf;text-transform:none;letter-spacing:0">★ Terbaik: ${best ? best.label : '—'}</span>
        </th>`;
      }).join('')}
      <th style="width:40px"></th>
    </tr>`;

  body.innerHTML = '';
  alternatif.forEach((a, i) => {
    const tr = document.createElement('tr');
    let cells = `<td><input type="text" value="${a.nama}" onchange="alternatif[${i}].nama = this.value"></td>`;
    kriteria.forEach((k, j) => {
      const skala = k.skala || [];
      const currentVal = a.nilai[j] ?? (skala[0]?.nilai ?? 0);
      const options = skala.map(s =>
        `<option value="${s.nilai}" ${s.nilai === currentVal ? 'selected' : ''}>${s.nilai} — ${s.label}</option>`
      ).join('');
      cells += `<td>
        <select onchange="alternatif[${i}].nilai[${j}] = parseFloat(this.value) || 0" style="font-size:12px">
          ${options}
        </select>
      </td>`;
    });
    cells += `<td>
      <button class="btn btn-danger" onclick="hapusAlt(${i})" title="Hapus">
        <i class="ti ti-trash"></i>
      </button></td>`;
    tr.innerHTML = cells;
    body.appendChild(tr);
  });
}

function tambahAlt() {
  alternatif.push({ nama: 'Karyawan Baru', nilai: kriteria.map(() => 0) });
  renderAlt();
}

function hapusAlt(i) {
  if (alternatif.length <= 1) { alert('Minimal 1 karyawan harus ada!'); return; }
  alternatif.splice(i, 1);
  renderAlt();
}

// ── SAW CALCULATION ──────────────────────────────────────────────────────────
function hitungSkor() {
  const totalW = kriteria.reduce((s, k) => s + k.bobot, 0) || 1;
  const wn     = kriteria.map(k => k.bobot / totalW);
  const matrix = alternatif.map(a => kriteria.map((_, j) => a.nilai[j] ?? 0));

  const norm = matrix.map(row => row.map((v, j) => {
    const col = matrix.map(r => r[j]);
    if (kriteria[j].tipe === 'benefit') {
      const m = Math.max(...col); return m ? v / m : 0;
    } else {
      const m = Math.min(...col); return v ? m / v : 0;
    }
  }));

  const skor = norm.map((row, i) => ({
    nama:    alternatif[i].nama,
    skor:    row.reduce((s, v, j) => s + v * wn[j], 0),
    origRow: matrix[i],
    normRow: row,
    skorRow: row.map((v, j) => v * wn[j]),
  }));

  skor.sort((a, b) => b.skor - a.skor);
  return { skor, wn };
}

function hitung() {
  if (alternatif.length < 2) return null;

  const { skor, wn } = hitungSkor();
  const maxS   = skor[0].skor || 1;
  const medals = ['🥇', '🥈', '🥉'];

  const kat = i => {
    if (i === 0) return { cls: 'badge-1', txt: 'Karyawan Terbaik' };
    if (i === 1) return { cls: 'badge-2', txt: 'Sangat Baik' };
    if (i === 2) return { cls: 'badge-3', txt: 'Baik' };
    return { cls: 'badge-4', txt: 'Perlu Peningkatan' };
  };

  // Ranking table
  const hb = document.getElementById('hasil-body');
  if (hb) {
    hb.innerHTML = '';
    skor.forEach((s, i) => {
      const k   = kat(i);
      const pct = (s.skor / maxS * 100).toFixed(1);
      const tr  = document.createElement('tr');
      if (i === 0) tr.classList.add('rank-top');
      tr.innerHTML = `
        <td style="font-size:20px">${medals[i] || '#' + (i + 1)}</td>
        <td style="font-weight:600">${s.nama}</td>
        <td style="font-weight:700;color:#f0c96a">${s.skor.toFixed(4)}</td>
        <td><div class="bar-wrap"><div class="bar-fill" style="width:${pct}%"></div></div></td>
        <td><span class="badge ${k.cls}">${k.txt}</span></td>`;
      hb.appendChild(tr);
    });
  }

  // Ranking summary cards
  const rs = document.getElementById('rank-summary');
  if (rs) {
    rs.innerHTML = `
      <div class="stat-card">
        <i class="ti ti-users stat-icon"></i>
        <div class="stat-label">Total Kandidat</div>
        <div class="stat-val">${alternatif.length}</div>
        <div class="stat-hint">karyawan terdaftar</div>
      </div>
      <div class="stat-card">
        <i class="ti ti-list-check stat-icon"></i>
        <div class="stat-label">Total Kriteria</div>
        <div class="stat-val">${kriteria.length}</div>
        <div class="stat-hint">kriteria aktif</div>
      </div>
      <div class="stat-card">
        <i class="ti ti-trophy stat-icon"></i>
        <div class="stat-label">Karyawan Terpilih</div>
        <div class="stat-val" style="font-size:14px;padding-top:4px">${skor[0].nama}</div>
        <div class="stat-hint">peringkat pertama</div>
      </div>
      <div class="stat-card">
        <i class="ti ti-chart-bar stat-icon"></i>
        <div class="stat-label">Skor Tertinggi</div>
        <div class="stat-val" style="color:#f0c96a">${skor[0].skor.toFixed(4)}</div>
        <div class="stat-hint">nilai SAW</div>
      </div>`;
  }

  // ── PROSES PAGE ──────────────────────────────────────────────────────────────

  // Matriks awal + penjelasan rumus langkah 1
  const ap = document.getElementById('awal-panel');
  if (ap) {
    const matrix = alternatif.map(a => kriteria.map((_, j) => a.nilai[j] ?? 0));

    // Penjelasan variabel
    let rumus1 = `<div class="rumus-box">
      <div class="rumus-title"><i class="ti ti-info-circle"></i> Keterangan Variabel</div>
      <div class="rumus-grid">
        <div class="rumus-item"><span class="rumus-var">x<sub>ij</sub></span><span class="rumus-desc">Nilai karyawan ke-<em>i</em> pada kriteria ke-<em>j</em></span></div>
        <div class="rumus-item"><span class="rumus-var">m</span><span class="rumus-desc">Jumlah alternatif (karyawan): <strong>${alternatif.length}</strong></span></div>
        <div class="rumus-item"><span class="rumus-var">n</span><span class="rumus-desc">Jumlah kriteria: <strong>${kriteria.length}</strong></span></div>
        <div class="rumus-item"><span class="rumus-var">w<sub>j</sub></span><span class="rumus-desc">Bobot kriteria ke-<em>j</em> (ternormalisasi)</span></div>
      </div>
    </div>`;

    // Contoh nilai per kriteria
    let contoh1 = `<div class="rumus-box rumus-example">
      <div class="rumus-title"><i class="ti ti-eye"></i> Contoh Pembacaan Matriks</div>
      <p style="font-size:12px;color:#94a3b8;margin-bottom:8px">Baris = karyawan, Kolom = kriteria. Nilai diambil langsung dari input data.</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${kriteria.map((k, j) => {
          const col = matrix.map(r => r[j]);
          const maxV = Math.max(...col), minV = Math.min(...col);
          return `<div class="rumus-kol">
            <div class="rumus-kol-nama">${k.nama}</div>
            <div class="rumus-kol-tipe badge-${k.tipe === 'benefit' ? 'benefit' : 'cost'}">${k.tipe}</div>
            <div class="rumus-kol-stat">Max: <strong>${maxV}</strong> | Min: <strong>${minV}</strong></div>
          </div>`;
        }).join('')}
      </div>
    </div>`;

    let h = `<table><thead><tr><th>Karyawan</th>${kriteria.map(k => `<th>${k.nama}</th>`).join('')}</tr></thead><tbody>`;
    skor.forEach(s => {
      h += `<tr><td style="font-weight:600">${s.nama}</td>${s.origRow.map((v, j) => {
        const skala = kriteria[j]?.skala || [];
        const found = skala.find(sk => sk.nilai === v);
        return `<td>${v}${found ? `<br><span style="font-size:10px;color:#2dd4bf">${found.label}</span>` : ''}</td>`;
      }).join('')}</tr>`;
    });
    ap.innerHTML = rumus1 + contoh1 + h + '</tbody></table>';
  }

  // Matriks normalisasi + penjelasan rumus langkah 2
  const mp = document.getElementById('matriks-panel');
  if (mp) {
    const matrix = alternatif.map(a => kriteria.map((_, j) => a.nilai[j] ?? 0));

    let rumus2 = `<div class="rumus-box">
      <div class="rumus-title"><i class="ti ti-math"></i> Rumus Normalisasi</div>
      <div class="rumus-formula-row">
        <div class="rumus-formula-block benefit">
          <div class="rumus-formula-label">Kriteria <span class="badge badge-benefit" style="font-size:10px;padding:1px 7px">Benefit</span></div>
          <div class="rumus-formula-eq">r<sub>ij</sub> = x<sub>ij</sub> / max(x<sub>j</sub>)</div>
          <div class="rumus-formula-note">Dibagi nilai <strong>maksimum</strong> kolom — semakin besar nilai asli, semakin baik.</div>
        </div>
        <div class="rumus-formula-block cost">
          <div class="rumus-formula-label">Kriteria <span class="badge badge-cost" style="font-size:10px;padding:1px 7px">Cost</span></div>
          <div class="rumus-formula-eq">r<sub>ij</sub> = min(x<sub>j</sub>) / x<sub>ij</sub></div>
          <div class="rumus-formula-note">Dibagi nilai <strong>minimum</strong> kolom — semakin kecil nilai asli, semakin baik.</div>
        </div>
      </div>
    </div>`;

    // Contoh perhitungan per kriteria
    let contoh2 = `<div class="rumus-box rumus-example">
      <div class="rumus-title"><i class="ti ti-calculator"></i> Contoh Perhitungan Normalisasi</div>
      ${kriteria.map((k, j) => {
        const col = matrix.map(r => r[j]);
        const maxV = Math.max(...col), minV = Math.min(...col);
        const sampleAlt = skor[0];
        const xij = sampleAlt.origRow[j];
        const rij = sampleAlt.normRow[j];
        return `<div class="rumus-contoh-row">
          <span class="rumus-contoh-nama">${k.nama}</span>
          <span class="rumus-contoh-eq">
            ${k.tipe === 'benefit'
              ? `r = ${xij} / ${maxV} = <strong>${rij.toFixed(4)}</strong>`
              : `r = ${minV} / ${xij} = <strong>${rij.toFixed(4)}</strong>`}
          </span>
          <span class="rumus-contoh-note">(untuk ${sampleAlt.nama})</span>
        </div>`;
      }).join('')}
    </div>`;

    let h = `<table><thead><tr><th>Karyawan</th>${kriteria.map(k =>
      `<th>${k.nama}<br><span style="font-weight:400;font-size:10px;color:rgba(148,163,184,.5);text-transform:none;letter-spacing:0">(${k.tipe})</span></th>`
    ).join('')}</tr></thead><tbody>`;
    skor.forEach(s => {
      const maxNorm = s.normRow.indexOf(Math.max(...s.normRow));
      h += `<tr><td style="font-weight:600">${s.nama}</td>${s.normRow.map((v, j) =>
        `<td style="${j === maxNorm ? 'color:#4ade80;font-weight:600' : ''}">${v.toFixed(4)}</td>`
      ).join('')}</tr>`;
    });
    mp.innerHTML = rumus2 + contoh2 + h + '</tbody></table>';
  }

  // Skor tertimbang + penjelasan rumus langkah 3
  const sp = document.getElementById('skor-panel');
  if (sp) {
    let rumus3 = `<div class="rumus-box">
      <div class="rumus-title"><i class="ti ti-sigma"></i> Rumus Skor Akhir (SAW)</div>
      <div class="rumus-formula-single">
        V<sub>i</sub> = &Sigma;<sub>j=1..n</sub> (w<sub>j</sub> &times; r<sub>ij</sub>)
      </div>
      <div class="rumus-bobot-list">
        ${kriteria.map((k, j) =>
          `<div class="rumus-bobot-item">
            <span class="rumus-var">w<sub>${j+1}</sub></span>
            <span>${k.nama}</span>
            <span class="rumus-bobot-val">${k.bobot}% &rarr; <strong>${(wn[j]*100).toFixed(1)}%</strong> (ternormalisasi)</span>
          </div>`
        ).join('')}
      </div>
      <div class="rumus-formula-note" style="margin-top:8px">
        Bobot ternormalisasi = bobot kriteria / total semua bobot (${kriteria.reduce((s,k)=>s+k.bobot,0)}%).
        Alternatif dengan V terbesar adalah <strong>karyawan terbaik</strong>.
      </div>
    </div>`;

    // Contoh perhitungan skor akhir untuk karyawan terbaik
    const best = skor[0];
    let contoh3 = `<div class="rumus-box rumus-example">
      <div class="rumus-title"><i class="ti ti-trophy"></i> Contoh Perhitungan V untuk ${best.nama} (Peringkat 1)</div>
      <div class="rumus-contoh-row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">
        ${best.skorRow.map((v, j) =>
          `<span class="rumus-chip">${(wn[j]*100).toFixed(1)}% &times; ${best.normRow[j].toFixed(4)} = ${v.toFixed(4)}</span>`
        ).join('<span style="color:#5a6b85;align-self:center">+</span>')}
        <span style="color:#5a6b85;align-self:center">=</span>
        <span class="rumus-chip rumus-chip-total">V = ${best.skor.toFixed(4)}</span>
      </div>
    </div>`;

    let h = `<table><thead><tr><th>Karyawan</th>${kriteria.map((k, j) =>
      `<th>${k.nama}<br><span style="font-weight:600;font-size:10px;color:#2dd4bf;text-transform:none;letter-spacing:0">w=${(wn[j]*100).toFixed(1)}%</span></th>`
    ).join('')}<th style="color:#f0c96a">Total (V)</th></tr></thead><tbody>`;
    skor.forEach(s => {
      h += `<tr><td style="font-weight:600">${s.nama}</td>${s.skorRow.map(v => `<td>${v.toFixed(4)}</td>`).join('')}
        <td style="font-weight:700;color:#f0c96a">${s.skor.toFixed(4)}</td></tr>`;
    });
    sp.innerHTML = rumus3 + contoh3 + h + '</tbody></table>';
  }

  // ── CHART PERBANDINGAN SKOR ───────────────────────────────────────────────
  renderChartSkor(skor, wn);

  return skor;
}

// ── CHART SVG ────────────────────────────────────────────────────────────────
function renderChartSkor(skor, wn) {
  const chartContainer = document.getElementById('chart-skor-panel');
  if (!chartContainer) return;

  const COLORS = ['#d4a843','#6395f9','#2dd4bf','#4ade80','#f87171','#fbbf24','#818cf8','#fb7185'];
  const W = 560, H = 220, padL = 130, padR = 20, padT = 20, padB = 40;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const maxSkor = skor[0].skor || 1;
  const barH = Math.min(32, Math.floor(innerH / skor.length) - 8);
  const gap  = Math.floor(innerH / skor.length);

  // Bars
  const bars = skor.map((s, i) => {
    const bw  = (s.skor / maxSkor) * innerW;
    const y   = padT + i * gap + (gap - barH) / 2;
    const col = COLORS[i % COLORS.length];
    const pct = (s.skor / maxSkor * 100).toFixed(1);
    return `
      <rect x="${padL}" y="${y}" width="${bw}" height="${barH}" rx="5"
        fill="${col}" opacity="0.85"/>
      <rect x="${padL}" y="${y}" width="${bw}" height="${barH}" rx="5"
        fill="url(#bar-grad-${i})"/>
      <text x="${padL - 8}" y="${y + barH/2 + 4}" text-anchor="end"
        font-size="11" fill="#94a3b8" font-family="Plus Jakarta Sans, sans-serif">${s.nama}</text>
      <text x="${padL + bw + 6}" y="${y + barH/2 + 4}"
        font-size="11" fill="${col}" font-weight="600" font-family="Plus Jakarta Sans, sans-serif">${s.skor.toFixed(4)}</text>
      ${i === 0 ? `<text x="${padL + bw + 6}" y="${y - 4}" font-size="9" fill="${col}" font-family="Plus Jakarta Sans, sans-serif">🏆 Terbaik</text>` : ''}`;
  }).join('');

  // Gridlines
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map(v => {
    const x = padL + v * innerW;
    return `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + innerH}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      <text x="${x}" y="${padT + innerH + 16}" text-anchor="middle" font-size="9" fill="#5a6b85" font-family="Plus Jakarta Sans, sans-serif">${(v * maxSkor).toFixed(2)}</text>`;
  }).join('');

  // Gradients per bar
  const defs = skor.map((_, i) => {
    const col = COLORS[i % COLORS.length];
    return `<linearGradient id="bar-grad-${i}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${col}" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${col}" stop-opacity="0"/>
    </linearGradient>`;
  }).join('');

  // Radar / spider chart per karyawan (bobot kontribusi)
  const radarSize = 160;
  const cx = radarSize / 2, cy = radarSize / 2, r = 60;
  const n = kriteria.length;
  const angles = kriteria.map((_, i) => (Math.PI * 2 * i / n) - Math.PI / 2);

  const radarGrids = [0.25, 0.5, 0.75, 1].map(scale =>
    `<polygon points="${angles.map(a => `${cx + r*scale*Math.cos(a)},${cy + r*scale*Math.sin(a)}`).join(' ')}"
      fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>`
  ).join('');

  const radarAxes = angles.map((a, i) =>
    `<line x1="${cx}" y1="${cy}" x2="${cx + r*Math.cos(a)}" y2="${cy + r*Math.sin(a)}"
      stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
    <text x="${cx + (r+14)*Math.cos(a)}" y="${cy + (r+14)*Math.sin(a) + 4}"
      text-anchor="middle" font-size="8" fill="#5a6b85" font-family="Plus Jakarta Sans, sans-serif">${kriteria[i].nama.length > 8 ? kriteria[i].nama.slice(0,8)+'…' : kriteria[i].nama}</text>`
  ).join('');

  const radarPolys = skor.slice(0, Math.min(4, skor.length)).map((s, si) => {
    const col = COLORS[si % COLORS.length];
    const pts = angles.map((a, j) => {
      const maxNorm = Math.max(...skor.map(x => x.normRow[j])) || 1;
      const v = s.normRow[j] / maxNorm;
      return `${cx + r*v*Math.cos(a)},${cy + r*v*Math.sin(a)}`;
    }).join(' ');
    return `<polygon points="${pts}" fill="${col}" fill-opacity="0.12" stroke="${col}" stroke-width="1.5" stroke-opacity="0.7"/>`;
  }).join('');

  const radarLegend = skor.slice(0, Math.min(4, skor.length)).map((s, si) => {
    const col = COLORS[si % COLORS.length];
    return `<rect x="0" y="${si * 16}" width="10" height="10" rx="2" fill="${col}" opacity="0.8"/>
      <text x="14" y="${si * 16 + 9}" font-size="9" fill="#94a3b8" font-family="Plus Jakarta Sans, sans-serif">${s.nama}</text>`;
  }).join('');

  chartContainer.innerHTML = `
    <div class="chart-grid">
      <div class="chart-box">
        <div class="chart-box-title"><i class="ti ti-chart-bar"></i> Perbandingan Skor Akhir (V)</div>
        <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:${W}px">
          <defs>${defs}</defs>
          ${gridLines}
          ${bars}
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT+innerH}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
        </svg>
      </div>
      <div class="chart-box">
        <div class="chart-box-title"><i class="ti ti-radar"></i> Radar Normalisasi (maks 4 karyawan)</div>
        <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
          <svg viewBox="0 0 ${radarSize} ${radarSize}" xmlns="http://www.w3.org/2000/svg" style="width:${radarSize}px;height:${radarSize}px;flex-shrink:0">
            ${radarGrids}${radarAxes}${radarPolys}
          </svg>
          <svg viewBox="0 0 120 ${skor.slice(0,4).length * 16 + 4}" xmlns="http://www.w3.org/2000/svg" style="width:120px">
            ${radarLegend}
          </svg>
        </div>
      </div>
    </div>`;
}

// ── DASHBOARD ────────────────────────────────────────────────────────────────
function refreshDashboard() {
  document.getElementById('s-kandidat').textContent = alternatif.length;
  document.getElementById('s-kriteria').textContent = kriteria.length;

  // Kriteria list
  const dl = document.getElementById('dash-kr-list');
  if (dl) {
    dl.innerHTML = '';
    kriteria.forEach(k => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:600">${k.nama}</td>
        <td>${k.bobot}%</td>
        <td><span class="badge badge-${k.tipe === 'benefit' ? 'benefit' : 'cost'}" style="font-size:10px;padding:2px 8px">${k.tipe}</span></td>`;
      dl.appendChild(tr);
    });
  }

  // Alternatif list
  const al = document.getElementById('dash-alt-list');
  if (al) {
    al.innerHTML = '';
    alternatif.forEach(a => {
      const avg = a.nilai.length ? (a.nilai.reduce((s, v) => s + v, 0) / a.nilai.length).toFixed(1) : '—';
      const tr  = document.createElement('tr');
      tr.innerHTML = `
        <td style="font-weight:600">${a.nama}</td>
        <td style="text-align:right;color:#94a3b8">${avg}</td>`;
      al.appendChild(tr);
    });
  }

  // Top candidate
  if (alternatif.length >= 2) {
    const s = hitung();
    if (s) {
      document.getElementById('s-terbaik').textContent = s[0].nama;
      document.getElementById('s-skor').textContent    = s[0].skor.toFixed(4);
    }
  } else {
    document.getElementById('s-terbaik').textContent = '—';
    document.getElementById('s-skor').textContent    = '—';
  }
}

// ── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderKriteria();
  refreshDashboard();
});

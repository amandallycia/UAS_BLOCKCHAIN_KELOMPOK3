// ============================================================
//  verify.js — Logika verifikasi di halaman publik (index.html)
// ============================================================

function switchTab(name, btn) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
  document.getElementById('verifResult').style.display = 'none';
}

async function verifyByNIM() {
  const nim = document.getElementById('nimInput').value.trim();
  if (!nim) { toast('Masukkan NIM terlebih dahulu', 'error'); return; }
  await doVerify({ nim });
}

async function verifyByPDF() {
  const hash = fileHashCache['pdfSingle'];
  if (!hash) { toast('Upload file PDF terlebih dahulu', 'error'); return; }
  await doVerify({ hash });
}

async function verifyGabungan() {
  const nim  = document.getElementById('bothNim').value.trim();
  const hash = fileHashCache['pdfBoth'];
  if (!nim && !hash) { toast('Masukkan NIM atau upload PDF', 'error'); return; }
  await doVerify({ nim, hash });
}

async function doVerify({ nim, hash }) {
  const resultEl = document.getElementById('verifResult');
  resultEl.style.display = 'block';
  resultEl.className = 'result-card';
  resultEl.innerHTML = '<div style="display:flex;align-items:center;gap:8px;color:var(--text-muted)"><div class="spinner"></div> Mengambil data dari blockchain…</div>';

  try {
    if (CONTRACT_ADDRESS === '0x684f00Ff9741E7949d0Fc4c422bf6773a1f25cCf') {
      throw new Error('Contract address belum diisi di config.js');
    }
    const c = getReadContract();
    if (!c) throw new Error('Tidak dapat terhubung ke blockchain.');

    if (nim) {
      const [nama, nimRet, docHash, valid, createdAt] = await c.verifyCertificate(nim);
      if (!nimRet || nimRet === '') throw new Error('Sertifikat dengan NIM "' + nim + '" tidak ditemukan.');
      let hashMatch = null;
      if (hash) hashMatch = (docHash.toLowerCase() === hash.toLowerCase());
      showResult(resultEl, { nama, nim: nimRet, docHash, valid, createdAt, hashMatch });

    } else if (hash) {
      const total = Number(await c.getTotalCertificates());
      if (total === 0) throw new Error('Belum ada sertifikat terdaftar di blockchain.');
      let found = null;
      for (let i = 0; i < total; i++) {
        const [nama, nimRet, docHash, valid, createdAt] = await c.getCertificateByIndex(i);
        if (docHash.toLowerCase() === hash.toLowerCase()) {
          found = { nama, nim: nimRet, docHash, valid, createdAt }; break;
        }
      }
      if (!found) throw new Error('Tidak ada sertifikat yang cocok dengan hash PDF ini.');
      showResult(resultEl, { ...found, hashMatch: true });
    }

  } catch (e) {
    resultEl.className = 'result-card invalid';
    resultEl.innerHTML = `
      <div class="result-header"><div class="result-badge invalid">✗ Tidak Ditemukan</div></div>
      <p style="font-size:14px;color:var(--text-muted)">${e.message}</p>`;
  }
}

function showResult(el, { nama, nim, docHash, valid, createdAt, hashMatch }) {
  const dateStr    = formatTimestamp(createdAt);
  let statusClass  = valid ? 'valid' : 'revoked';
  let statusText   = valid ? '✓ Valid & Aktif' : '⚠ Telah Direvoke';
  if (hashMatch === false) { statusClass = 'invalid'; statusText = '✗ Hash Tidak Cocok'; }

  let hashMatchHtml = '';
  if (hashMatch !== null) {
    const color = hashMatch ? 'var(--success)' : 'var(--danger)';
    const text  = hashMatch
      ? '✓ Hash cocok — dokumen asli dan tidak dimodifikasi'
      : '✗ Hash tidak cocok — dokumen kemungkinan telah dimanipulasi';
    hashMatchHtml = `<div class="result-item full"><label>Kecocokan Hash PDF</label><div class="value" style="color:${color}">${text}</div></div>`;
  }

  el.className  = 'result-card ' + statusClass;
  el.innerHTML  = `
    <div class="result-header"><div class="result-badge ${statusClass}">${statusText}</div></div>
    <div class="result-grid">
      <div class="result-item"><label>Nama</label><div class="value">${nama || '—'}</div></div>
      <div class="result-item"><label>NIM</label><div class="value">${nim || '—'}</div></div>
      <div class="result-item full"><label>Hash On-Chain</label><div class="hash-val">${docHash || '—'}</div></div>
      <div class="result-item full"><label>Waktu Pendaftaran</label><div class="value">${dateStr}</div></div>
      ${hashMatchHtml}
    </div>`;
}
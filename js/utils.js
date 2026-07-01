// ============================================================
//  utils.js — Fungsi bantu yang dipakai semua halaman
// ============================================================

// Toast notifikasi
function toast(msg, type = 'info') {
  let wrap = document.getElementById('toastWrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'toastWrap';
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';
  el.innerHTML = icon + ' ' + msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 4500);
}

// Hitung SHA-256 dari file PDF di browser (tidak upload ke server)
async function sha256File(file) {
  const buf = await file.arrayBuffer();
  const hashBuf = await crypto.subtle.digest('SHA-256', buf);
  const hex = Array.from(new Uint8Array(hashBuf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  return '0x' + hex;
}

// Cache hash per input ID
const fileHashCache = {};

// Dipanggil saat user pilih atau drop file PDF
async function onFileChange(inputId, nameId, previewId) {
  const input = document.getElementById(inputId);
  const file  = input.files[0];
  if (!file) return;

  if (nameId) document.getElementById(nameId).textContent = '📄 ' + file.name;

  const hash = await sha256File(file);
  fileHashCache[inputId] = hash;

  const preview = document.getElementById(previewId);
  if (preview) { preview.style.display = 'block'; preview.textContent = 'SHA-256: ' + hash; }

  // Auto-isi field hash di halaman admin
  const addHashEl = document.getElementById('addHash');
  if (inputId === 'pdfAdmin' && addHashEl) addHashEl.value = hash;

  const updateHashEl = document.getElementById('updateHash')
  if (inputId === 'pdfUpdate' && updateHashEl) updateHashEl.value = hash;
}

// Drag & drop handlers
function handleDragOver(event, zoneId) {
  event.preventDefault();
  document.getElementById(zoneId).classList.add('dragover');
}
function handleDragLeave(zoneId) {
  document.getElementById(zoneId).classList.remove('dragover');
}
function handleDrop(event, inputId, previewId) {
  event.preventDefault();
  const zoneId = event.currentTarget.id;
  document.getElementById(zoneId).classList.remove('dragover');
  const file = event.dataTransfer.files[0];
  if (!file || file.type !== 'application/pdf') {
    toast('Hanya file PDF yang didukung', 'error'); return;
  }
  const dt = new DataTransfer();
  dt.items.add(file);
  document.getElementById(inputId).files = dt.files;
  const nameMap = { pdfSingle: 'fileNameSingle', pdfBoth: 'fileNameBoth', pdfAdmin: 'fileNameAdmin', pdfUpdate:  'fileNameUpdate' };
  onFileChange(inputId, nameMap[inputId] || '', previewId);
}

// Update wallet badge di navbar
function updateWalletBadge(address) {
  const badge = document.getElementById('walletBadge');
  const short = document.getElementById('walletShort');
  if (!badge || !short) return;
  badge.style.display = 'flex';
  short.textContent = address.slice(0, 6) + '…' + address.slice(-4);
}

// Format timestamp Unix ke string tanggal Indonesia
function formatTimestamp(ts) {
  const n = Number(ts);
  if (!n) return '—';
  return new Date(n * 1000).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' });
}
function formatDate(ts) {
  const n = Number(ts);
  if (!n) return '—';
  return new Date(n * 1000).toLocaleDateString('id-ID');
}
// ============================================================
//  admin-gate.js — Verifikasi wallet sebelum masuk dashboard
// ============================================================

async function connectAdmin() {
  const statusEl = document.getElementById('gateStatus');
  const btn      = document.getElementById('btnConnect');

  btn.innerHTML = '<div class="spinner"></div> Menghubungkan…';
  btn.disabled  = true;
  statusEl.style.display = 'none';

  // Step 1: hubungkan MetaMask
  const { success, wallet, error } = await connectMetaMask();
  if (!success) {
    statusEl.className    = 'gate-status error';
    statusEl.style.display = 'block';
    statusEl.textContent  = error;
    btn.innerHTML = '<span>🦊</span> Hubungkan MetaMask';
    btn.disabled  = false;
    return;
  }

  // Step 2: cek apakah owner
  btn.innerHTML = '<div class="spinner"></div> Memeriksa akses…';
  const { isOwner } = await checkIsOwner(wallet);

  if (!isOwner) {
    statusEl.className    = 'gate-status error';
    statusEl.style.display = 'block';
    statusEl.textContent  = `Wallet ${wallet.slice(0,6)}...${wallet.slice(-4)} tidak memiliki hak akses admin.`;
    btn.innerHTML = '<span>🦊</span> Hubungkan MetaMask';
    btn.disabled  = false;
    return;
  }

  // Step 3: simpan sesi dan redirect
  sessionStorage.setItem('adminWallet', wallet);
  toast('Akses diterima, mengalihkan ke dashboard…', 'success');
  setTimeout(() => { window.location.href = 'admin_dashboard.html'; }, 1000);
}
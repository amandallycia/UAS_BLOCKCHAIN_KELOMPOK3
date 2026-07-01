// ============================================================
//  admin-dashboard.js — Tambah, revoke, tampil semua sertifikat
// ============================================================

window.addEventListener('DOMContentLoaded', async () => {
  const savedWallet = sessionStorage.getItem('adminWallet');
  if (!savedWallet) { window.location.href = 'admin_gate.html'; return; }

  const { success, wallet, error } = await connectMetaMask();
  if (!success) {
    toast('Gagal reconnect: ' + error, 'error');
    setTimeout(() => { window.location.href = 'admin_gate.html'; }, 2000);
    return;
  }
  if (wallet !== savedWallet) {
    toast('Wallet berubah, silakan login ulang', 'error');
    sessionStorage.removeItem('adminWallet');
    setTimeout(() => { window.location.href = 'admin_gate.html'; }, 2000);
    return;
  }

  document.getElementById('adminOwnerLabel').textContent = 'Terhubung sebagai: ' + wallet;
  loadAllCertificates();
});

async function addCertificate() {
  const nim  = document.getElementById('addNim').value.trim();
  const nama = document.getElementById('addNama').value.trim();
  const hash = document.getElementById('addHash').value.trim();

  if (!nim)  { toast('NIM tidak boleh kosong', 'error');  return; }
  if (!nama) { toast('Nama tidak boleh kosong', 'error'); return; }
  if (!hash) { toast('Hash dokumen tidak boleh kosong', 'error'); return; }
  if (!hash.startsWith('0x')) { toast('Hash harus diawali 0x', 'error'); return; }
  if (!contract) { toast('Wallet belum terhubung', 'error'); return; }

  const btn = document.getElementById('btnAdd');
  btn.innerHTML = '<div class="spinner"></div> Mengirim transaksi…';
  btn.disabled  = true;

  try {
    const tx = await contract.addCertificate(nim, nama, hash);
    toast('Transaksi dikirim: ' + tx.hash.slice(0, 12) + '…', 'info');
    await tx.wait();
    toast('✓ Sertifikat NIM ' + nim + ' berhasil didaftarkan!', 'success');

    document.getElementById('addNim').value  = '';
    document.getElementById('addNama').value = '';
    document.getElementById('addHash').value = '';
    document.getElementById('fileNameAdmin').textContent = '';
    const prev = document.getElementById('hashPreviewAdmin');
    if (prev) prev.style.display = 'none';
    delete fileHashCache['pdfAdmin'];
    loadAllCertificates();

  } catch (e) {
    let msg = e.reason || e.message || 'Transaksi gagal';
    if (msg.includes('NIM already exists')) msg = 'NIM ini sudah terdaftar di blockchain.';
    if (msg.includes('Only owner'))         msg = 'Hanya owner yang bisa menambah sertifikat.';
    toast(msg, 'error');
  }

  btn.innerHTML = 'Daftarkan ke Blockchain';
  btn.disabled  = false;
}

async function revokeCertificate() {
  const nim = document.getElementById('revokeNim').value.trim();
  if (!nim) { toast('Masukkan NIM yang akan direvoke', 'error'); return; }
  if (!contract) { toast('Wallet belum terhubung', 'error'); return; }
  if (!confirm(`Yakin ingin merevoke NIM ${nim}? Tidak bisa dibatalkan.`)) return;

  const btn = document.getElementById('btnRevoke');
  btn.innerHTML = '<div class="spinner"></div>';
  btn.disabled  = true;

  try {
    const tx = await contract.revokeCertificate(nim);
    toast('Transaksi dikirim…', 'info');
    await tx.wait();
    toast('Sertifikat NIM ' + nim + ' berhasil direvoke', 'success');
    document.getElementById('revokeNim').value = '';
    loadAllCertificates();

  } catch (e) {
    let msg = e.reason || e.message || 'Transaksi gagal';
    if (msg.includes('Certificate not found')) msg = 'NIM tidak ditemukan di blockchain.';
    if (msg.includes('Only owner'))            msg = 'Hanya owner yang bisa merevoke.';
    toast(msg, 'error');
  }

  btn.innerHTML = 'Revoke';
  btn.disabled  = false;
}

// ── UPDATE SERTIFIKAT ────────────────────────────────────────
async function updateCertificate() {
  const nim  = document.getElementById('updateNim').value.trim()
  const nama = document.getElementById('updateNama').value.trim()
  const hash = document.getElementById('updateHash').value.trim()

  // Validasi — minimal NIM harus diisi
  if (!nim) {
    toast('Masukkan NIM yang akan diupdate', 'error')
    return
  }
  // Minimal salah satu dari nama atau hash harus diisi
  if (!nama && !hash) {
    toast('Isi nama baru atau upload PDF baru', 'error')
    return
  }
  if (hash && !hash.startsWith('0x')) {
    toast('Hash harus diawali 0x', 'error')
    return
  }
  if (!contract) {
    toast('Wallet belum terhubung', 'error')
    return
  }

  // Kalau nama kosong, ambil nama lama dari blockchain dulu
  let finalNama = nama
  let finalHash = hash

  if (!finalNama || !finalHash) {
    try {
      const [existingNama, , existingHash] = await contract.verifyCertificate(nim)
      if (!existingNama) {
        toast('NIM tidak ditemukan di blockchain', 'error')
        return
      }
      // Pakai nilai lama kalau tidak diisi
      if (!finalNama) finalNama = existingNama
      if (!finalHash) finalHash = existingHash
    } catch (e) {
      toast('Gagal membaca data sertifikat: ' + e.message, 'error')
      return
    }
  }

  if (!confirm(`Update sertifikat NIM ${nim}?\nNama: ${finalNama}\nHash: ${finalHash.slice(0,16)}...`)) return

  const btn = document.getElementById('btnUpdate')
  btn.innerHTML = '<div class="spinner"></div> Mengirim transaksi…'
  btn.disabled  = true

  try {
    const tx = await contract.updateCertificate(nim, finalNama, finalHash)
    toast('Transaksi dikirim: ' + tx.hash.slice(0, 12) + '…', 'info')
    await tx.wait()
    toast(`✓ Sertifikat NIM ${nim} berhasil diupdate!`, 'success')

    // Bersihkan form
    document.getElementById('updateNim').value  = ''
    document.getElementById('updateNama').value = ''
    document.getElementById('updateHash').value = ''
    const nameEl = document.getElementById('fileNameUpdate')
    if (nameEl) nameEl.textContent = ''
    const prev = document.getElementById('hashPreviewUpdate')
    if (prev) prev.style.display = 'none'
    delete fileHashCache['pdfUpdate']

    loadAllCertificates()

  } catch (e) {
    let msg = e?.reason ?? e?.message ?? 'Transaksi gagal'
    if (msg.includes('Certificate not found'))          msg = 'NIM tidak ditemukan di blockchain.'
    if (msg.includes('Cannot update revoked'))          msg = 'Sertifikat sudah direvoke, tidak bisa diupdate.'
    if (msg.includes('Only owner'))                     msg = 'Hanya owner yang bisa mengupdate sertifikat.'
    toast(msg, 'error')
  }

  btn.innerHTML = 'Update Sertifikat'
  btn.disabled  = false
}

async function loadAllCertificates() {
  const tbody = document.getElementById('certTableBody');
  tbody.innerHTML = '<tr><td colspan="6" class="empty"><div class="spinner"></div> Memuat data…</td></tr>';

  try {
    const c = contract || getReadContract();
    if (!c) throw new Error('Tidak ada koneksi ke blockchain');

    const total = Number(await c.getTotalCertificates());
    document.getElementById('statTotal').textContent = total;

    if (total === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty">Belum ada sertifikat terdaftar.</td></tr>';
      document.getElementById('statActive').textContent  = '0';
      document.getElementById('statRevoked').textContent = '0';
      return;
    }

    let rows = '', activeCount = 0;
    for (let i = 0; i < total; i++) {
      const [nama, nim, docHash, valid, createdAt] = await c.getCertificateByIndex(i);
      if (valid) activeCount++;
      const dateStr   = formatDate(createdAt);
      const shortHash = docHash ? docHash.slice(0,10) + '…' + docHash.slice(-6) : '—';

      rows += `<tr>
        <td><strong>${nim}</strong></td>
        <td>${nama}</td>
        <td><span class="mono-small" title="${docHash}">${shortHash}</span></td>
        <td>${dateStr}</td>
        <td><span class="status-pill ${valid ? 'valid' : 'revoked'}">${valid ? 'Valid' : 'Direvoke'}</span></td>
        <td>${valid
          ? `<button class="btn-sm danger" style="padding:4px 10px;font-size:12px" onclick="quickRevoke('${nim}')">Revoke</button>`
          : '<span style="color:var(--text-dim);font-size:12px">—</span>'
        }</td>
      </tr>`;
    }

    tbody.innerHTML = rows;
    document.getElementById('statActive').textContent  = activeCount;
    document.getElementById('statRevoked').textContent = total - activeCount;

  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty" style="color:var(--danger)">${e.message}</td></tr>`;
  }
}

function quickRevoke(nim) {
  document.getElementById('revokeNim').value = nim;
  document.getElementById('revokeNim').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

window.updateCertificate = updateCertificate;
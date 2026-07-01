// ============================================================
//  wallet.js — Koneksi MetaMask, provider, signer, contract
// ============================================================

let provider     = null;
let signer       = null;
let contract     = null;       // dengan signer (untuk write)
let readContract = null;       // tanpa signer (untuk read)
let currentWallet = null;

// Contract read-only (tidak perlu MetaMask, untuk halaman publik)
function getReadContract() {
  if (readContract) return readContract;
  try {
    const rpc = new ethers.JsonRpcProvider('https://eth-sepolia.g.alchemy.com/v2/_R96IWyKyynfD25zcTNrW');
    readContract = new ethers.Contract(CONTRACT_ADDRESS, ABI, rpc);
    return readContract;
  } catch (e) {
    console.error('Gagal buat read contract:', e);
    return null;
  }
}

// Hubungkan MetaMask — kembalikan { success, wallet, error }
async function connectMetaMask() {
  if (!window.ethereum) {
    return { success: false, error: 'MetaMask tidak terdeteksi. Install MetaMask terlebih dahulu.' };
  }
  try {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    const wallet   = accounts[0].toLowerCase();

    // Cek dan switch ke Sepolia (11155111 = 0xaa36a7)
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    if (parseInt(chainId, 16) !== 11155111) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }]
        });
      } catch (e) {
        return { success: false, error: 'Pindah ke Sepolia Testnet di MetaMask lalu coba lagi.' };
      }
    }

    provider = new ethers.BrowserProvider(window.ethereum);
    signer   = await provider.getSigner();
    contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    currentWallet = wallet;
    updateWalletBadge(wallet);
    return { success: true, wallet };

  } catch (e) {
    return { success: false, error: e.message || 'Gagal menghubungkan wallet' };
  }
}

// Cek apakah wallet adalah owner kontrak
async function checkIsOwner(wallet) {
  if (CONTRACT_ADDRESS === '0xe133acd6c96Bc4f749E4C8B5742Bde3378F12c67') {
    return { isOwner: false, error: 'Contract address belum diisi di config.js' };
  }
  try {
    const c = contract || getReadContract();
    const ownerAddr = (await c.owner()).toLowerCase();
    const isOwner   = ALLOWED_ADMINS.includes(wallet) || ownerAddr === wallet;
    return { isOwner, ownerAddr };
  } catch (e) {
    return { isOwner: ALLOWED_ADMINS.includes(wallet) };
  }
}

// Listener perubahan akun / jaringan
if (window.ethereum) {
  window.ethereum.on('accountsChanged', (accounts) => {
    if (accounts.length === 0) {
      currentWallet = null; contract = null;
      const badge = document.getElementById('walletBadge');
      if (badge) badge.style.display = 'none';
    } else {
      currentWallet = accounts[0].toLowerCase();
      updateWalletBadge(currentWallet);
    }
  });
  window.ethereum.on('chainChanged', () => window.location.reload());
}
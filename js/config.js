const CONTRACT_ADDRESS = "0x27a634C8381004986853d388c0e445fD99b65d94";
const ALLOWED_ADMINS   = ["0x36D09bc3b171D40A456c13eE83a4DaaD81a1c3E4"];

const ABI = [
  "function addCertificate(string _nim, string _nama, string _hash) public",
  "function verifyCertificate(string _nim) public view returns (string, string, string, bool, uint256)",
  "function revokeCertificate(string _nim) public",
  "function updateCertificate(string _nim, string _newNama, string _newHash) public",
  "function getTotalCertificates() public view returns (uint256)",
  "function getCertificateByIndex(uint256 index) public view returns (string, string, string, bool, uint256)",
  "function isCertificateValid(string _nim) public view returns (bool)",
  "function owner() public view returns (address)",
  "event CertificateAdded(string nim, string nama, string documentHash, uint256 createdAt)",
  "event CertificateRevoked(string nim, uint256 revokedAt)",
  "event CertificateUpdated(string nim, string newNama, string newDocumentHash, uint256 updatedAt)"
];
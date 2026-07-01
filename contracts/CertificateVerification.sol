// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CertificateVerification {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can access");
        _;
    }

    event CertificateAdded(
        string nim,
        string nama,
        string documentHash,
        uint256 createdAt
    );

    event CertificateRevoked(
        string nim,
        uint256 revokedAt
    );

    event CertificateUpdated(
        string nim,
        string newNama,
        string newDocumentHash,
        uint256 updatedAt
    );

    struct Certificate {
        string nama;
        string nim;
        string documentHash;
        bool valid;
        uint256 createdAt;
    }

    mapping(string => Certificate) public certificates;
    string[] public certificateList;

    function addCertificate(
        string memory _nim,
        string memory _nama,
        string memory _hash
    ) public onlyOwner {
        require(
            bytes(certificates[_nim].nim).length == 0,
            "NIM already exists"
        );
        certificates[_nim] = Certificate(_nama, _nim, _hash, true, block.timestamp);
        certificateList.push(_nim);
        emit CertificateAdded(_nim, _nama, _hash, block.timestamp);
    }

    function verifyCertificate(string memory _nim)
        public view
        returns (string memory, string memory, string memory, bool, uint256)
    {
        Certificate memory c = certificates[_nim];
        return (c.nama, c.nim, c.documentHash, c.valid, c.createdAt);
    }

    function getCertificate(string memory _nim)
        public view
        returns (string memory, string memory, string memory, bool, uint256)
    {
        Certificate memory c = certificates[_nim];
        return (c.nama, c.nim, c.documentHash, c.valid, c.createdAt);
    }

    function revokeCertificate(string memory _nim) public onlyOwner {
        require(
            bytes(certificates[_nim].nim).length > 0,
            "Certificate not found"
        );
        certificates[_nim].valid = false;
        emit CertificateRevoked(_nim, block.timestamp);
    }

    function updateCertificate(
        string memory _nim,
        string memory _newNama,
        string memory _newHash
    ) public onlyOwner {
        require(
            bytes(certificates[_nim].nim).length > 0,
            "Certificate not found"
        );
        require(
            certificates[_nim].valid == true,
            "Cannot update revoked certificate"
        );
        certificates[_nim].nama = _newNama;
        certificates[_nim].documentHash = _newHash;
        emit CertificateUpdated(_nim, _newNama, _newHash, block.timestamp);
    }

    function getTotalCertificates() public view returns (uint256) {
        return certificateList.length;
    }

    function getCertificateByIndex(uint256 index)
        public view
        returns (string memory, string memory, string memory, bool, uint256)
    {
        require(index < certificateList.length, "Index out of bounds");
        string memory nim = certificateList[index];
        Certificate memory c = certificates[nim];
        return (c.nama, c.nim, c.documentHash, c.valid, c.createdAt);
    }

    function isCertificateValid(string memory _nim) public view returns (bool) {
        return certificates[_nim].valid;
    }
}

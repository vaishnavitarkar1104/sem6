// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract SecureContract {
    struct Evidence {
        uint id;
        string description;
        string fileHash;
        uint timestamp;
        address owner;
    }

    uint public evidenceCount = 0;
    mapping(uint => Evidence) public evidences;

    event EvidenceAdded(uint id, string description, string fileHash, uint timestamp, address owner);

    function addEvidence(string memory _description, string memory _fileHash) public returns (uint) {
        evidenceCount++;
        evidences[evidenceCount] = Evidence(evidenceCount, _description, _fileHash, block.timestamp, msg.sender);
        emit EvidenceAdded(evidenceCount, _description, _fileHash, block.timestamp, msg.sender);
        return evidenceCount;
    }

    function getEvidence(uint _id) public view returns (uint, string memory, string memory, uint, address) {
        require(_id > 0 && _id <= evidenceCount, "Invalid Evidence ID");
        Evidence memory e = evidences[_id];
        return (e.id, e.description, e.fileHash, e.timestamp, e.owner);
    }
}
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract EnergyData {

//change
 struct Record {
        string boxId;
        string packageStatus;
        uint256 timestamp;
    }

    Record[] public records;

    event DataStored(
        string boxId,
        string packageStatus,
        uint256 timestamp
    );

    function storeData(
        string memory _boxId,
        string memory _packageStatus
    ) public {

        Record memory newRecord = Record({
            boxId: _boxId,
            packageStatus: _packageStatus,
            timestamp: block.timestamp
        });

        records.push(newRecord);

        emit DataStored(_boxId, _packageStatus, block.timestamp);
    }

    function getRecord(uint256 index)
        public
        view
        returns (string memory, string memory, uint256)
    {
        Record memory r = records[index];
        return (r.boxId, r.packageStatus, r.timestamp);
    }

    function getCount() public view returns (uint256) {
        return records.length;
    }
}
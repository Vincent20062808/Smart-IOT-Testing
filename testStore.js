
const hre = require("hardhat");

async function main() {
  const CONTRACT_ADDRESS = "0x9fe46736679d2d9a65f0992f2272de9f3c7fa6e0";

  const energyData = await hre.ethers.getContractAt(
    "EnergyData",
    CONTRACT_ADDRESS
  );

  // Data Smart Delivery Box
  const boxId = "Smart-Box-01";

  // Status paket dari sensor IR Break Beam
  // PACKAGE_DETECTED = Paket terdeteksi
  // NO_PACKAGE = Tidak ada paket
  const packageStatus = "PACKAGE_DETECTED";

  console.log("📦 Smart Delivery Box");
  console.log("Box ID:", boxId);
  console.log("Package Status:", packageStatus);

  // Simpan data ke blockchain
  const tx = await energyData.storeData(boxId, packageStatus);

  console.log("⛓️ Transaction sent:", tx.hash);

  await tx.wait();

  console.log("✅ Data successfully stored on blockchain");

  // Baca jumlah record
  const count = await energyData.getCount();

  console.log("📦 Total records:", count.toString());

  // Baca record terbaru
  if (count > 0n) {
    const rec = await energyData.getRecord(count - 1n);

    console.log("📄 Latest Smart Delivery Box Record:");
    console.log("Box ID:", rec[0]);
    console.log("Package Status:", rec[1]);
    console.log("Timestamp:", rec[2].toString());
  }
}

main().catch((e) => {
  console.error("❌ Test failed:", e);
  process.exitCode = 1;
});

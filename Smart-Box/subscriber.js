
const mqtt = require("mqtt");
const hre = require("hardhat");

const BROKER_URL = "mqtt://broker.hivemq.com";
const TOPIC = "Smart-box/Smart-box/package/data";

const fs = require("fs");
const path = require("path");

const config = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "config", "contractInfo.json"),
    "utf8"
  )
);

const CONTRACT_ADDRESS = config.address;

async function main() {
  // Hubungkan ke smart contract
  const energyData = await hre.ethers.getContractAt(
    "EnergyData",
    CONTRACT_ADDRESS
  );

  console.log("✅ Connected to EnergyData");

  // Hubungkan ke MQTT
  const client = mqtt.connect(BROKER_URL, {
    connectTimeout: 10000,
    reconnectPeriod: 2000,
  });

  let lastStatus = null;
  let isSaving = false;

  client.on("connect", () => {
    console.log("✅ Connected to HiveMQ");

    client.subscribe(TOPIC, (err) => {
      if (err) {
        console.error("❌ Subscribe error:", err.message);
      } else {
        console.log("👂 Listening:", TOPIC);
      }
    });
  });

  client.on("message", async (topic, message) => {
    try {
      const data = JSON.parse(message.toString());

      // Pastikan data berasal dari sensor yang valid
      if (typeof data.packageDetected !== "boolean") {
        console.log("⚠️ Invalid sensor data");
        return;
      }

      const boxId = data.deviceId || "Smart-Box-01";

      const packageStatus = data.packageDetected
        ? "PACKAGE_DETECTED"
        : "NO_PACKAGE";

      console.log("\n📦 Sensor data received");
      console.log("Box ID:", boxId);
      console.log("Status:", packageStatus);

      // Simpan hanya jika status berubah
      if (packageStatus === lastStatus || isSaving) {
        console.log("ℹ️ Status unchanged, skipping transaction");
        return;
      }

      isSaving = true;

      try {
        // Kirim data sensor ke blockchain
        const tx = await energyData.storeData(
          boxId,
          packageStatus
        );

        console.log("⛓️ Transaction sent:", tx.hash);

        // Tunggu sampai transaksi masuk ke blockchain
        await tx.wait();

        lastStatus = packageStatus;

        console.log("✅ Data saved to blockchain!");
      } finally {
        isSaving = false;
      }
    } catch (err) {
      console.error("❌ Error:", err.message);
    }
  });

  client.on("error", (err) => {
    console.error("❌ MQTT error:", err.message);
  });
}

main().catch((err) => {
  console.error("❌ Startup error:", err);
  process.exitCode = 1;
});

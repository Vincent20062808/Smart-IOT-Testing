
const mqtt = require("mqtt");
const crypto = require("crypto");

const BROKER_URL = "mqtt://broker.hivemq.com";
const TOPIC = "Smart-box/Smart-box/package/data";

const client = mqtt.connect(BROKER_URL, {
  connectTimeout: 10000,
  reconnectPeriod: 2000,
});

client.on("connect", () => {
  console.log("✅ Smart Box connected to MQTT broker:", BROKER_URL);

  client.subscribe(TOPIC, (err) => {
    if (err) {
      console.error("❌ Subscribe error:", err.message);
    } else {
      console.log("👂 Smart Box listening on topic:", TOPIC);
    }
  });
});

client.on("message", (topic, message) => {
  try {
    const raw = message.toString();
    const data = JSON.parse(raw);

    // Data sensor infrared break beam
    const packageDetected = data.packageDetected;

    // Generate SHA256 hash
    const hash = crypto
      .createHash("sha256")
      .update(JSON.stringify(data))
      .digest("hex");

    // Prepare Smart Box data for blockchain
    const blockchainReadyPayload = {
      deviceId: data.deviceId || "Smart-Box-01",
      packageDetected: packageDetected,
      sensorType: "Infrared Break Beam",
      dataHash: hash,
      receivedAt: new Date().toISOString(),
    };

    console.log("\n📥 Smart Box Package Data:");
    console.log("Device ID:", blockchainReadyPayload.deviceId);
    console.log("Sensor:", blockchainReadyPayload.sensorType);

    if (typeof packageDetected === "boolean") {
      console.log(
        "Status Paket:",
        packageDetected ? "PAKET TERDETEKSI" : "TIDAK ADA PAKET"
      );
    } else {
      console.log("⚠️ Status paket tidak valid atau tidak ditemukan.");
    }

    console.log("Waktu diterima:", blockchainReadyPayload.receivedAt);
    console.log("\n🔐 SHA256 Hash:");
    console.log(hash);

    console.log("\n📦 Blockchain-ready payload:");
    console.log(JSON.stringify(blockchainReadyPayload, null, 2));

  } catch (err) {
    console.error("❌ Error processing Smart Box data:", err.message);
    console.error("Raw message:", message.toString());
  }
});

client.on("reconnect", () => {
  console.log("🔄 Reconnecting to MQTT broker...");
});

client.on("error", (err) => {
  console.error("❌ MQTT error:", err.message);
});

client.on("close", () => {
  console.log("🔌 MQTT connection closed");
});

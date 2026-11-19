
const mqtt = require("mqtt");

// Public broker
const BROKER_URL = "mqtt://broker.hivemq.com";

// Topic MQTT untuk Smart Box
const TOPIC = "Smart-box/Smart-box/package/data";

const client = mqtt.connect(BROKER_URL, {
  connectTimeout: 10_000,
  reconnectPeriod: 2_000,
});

client.on("connect", () => {
  console.log(
    "✅ Infrared Break Beam Sensor connected to MQTT broker:",
    BROKER_URL
  );

  setInterval(() => {
    // Simulasi kondisi infrared break beam
    // true  = sinar infrared terhalang paket
    // false = sinar infrared tidak terhalang
    const beamBroken = Math.random() < 0.3;

    // Paket terdeteksi jika sinar infrared terputus
    const isPackageDetected = beamBroken;

    const payload = {
      deviceId: "infrared-breakbeam-001",
      sensorType: "infrared_break_beam",
      beamBroken: beamBroken,
      packageDetected: isPackageDetected,
      timestamp: new Date().toISOString(),
    };

    client.publish(TOPIC, JSON.stringify(payload));

    console.log("📤 Sent payload:", payload);
  }, 2000);
});

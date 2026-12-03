const fs = require("fs");
const path = require("path");
const { ethers } = require("hardhat");

async function main() {
  const EnergyData = await ethers.getContractFactory("EnergyData");
  const contract = await EnergyData.deploy();
  await contract.deployed();

  console.log("✅ EnergyData deployed to:", contract.address);

  const cfgDir = path.join(__dirname, "config");
  const cfgPath = path.join(cfgDir, "contractInfo.json");

  fs.mkdirSync(cfgDir, { recursive: true });

  let cfg = {
    abiPath: "artifacts/contracts/EnergyData.sol/EnergyData.json",
    networkUrl: "http://127.0.0.1:8545",
  };
  if (fs.existsSync(cfgPath)) {
    cfg = { ...cfg, ...JSON.parse(fs.readFileSync(cfgPath, "utf8")) };
  }
  cfg.address = contract.address;
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
  console.log("📝 Updated config/contractInfo.json");
}

main().catch((error) => {
  console.error("❌ Deploy failed:", error);
  process.exitCode = 1;
});
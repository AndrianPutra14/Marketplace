// ========================
// MIDTRANS CONFIGURATION
// ========================

const midtransClient = require("midtrans-client");

// ⚠️ SANDBOX keys harus diawali "SB-" contoh: SB-Mid-server-xxx
// Keys tanpa "SB-" adalah PRODUCTION keys dan tidak akan muncul di sandbox dashboard
// Dapatkan di: https://dashboard.sandbox.midtrans.com → Pengaturan → Access Keys
const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || "YOUR_MIDTRANS_SERVER_KEY";
const MIDTRANS_CLIENT_KEY = process.env.MIDTRANS_CLIENT_KEY || "YOUR_MIDTRANS_CLIENT_KEY";
const IS_PRODUCTION = process.env.MIDTRANS_IS_PRODUCTION === "true";

// Create Snap API instance
const snap = new midtransClient.Snap({
  isProduction: IS_PRODUCTION,
  serverKey: MIDTRANS_SERVER_KEY,
  clientKey: MIDTRANS_CLIENT_KEY,
});

// Create Core API instance (for notification handling)
const coreApi = new midtransClient.CoreApi({
  isProduction: IS_PRODUCTION,
  serverKey: MIDTRANS_SERVER_KEY,
  clientKey: MIDTRANS_CLIENT_KEY,
});

module.exports = { snap, coreApi, MIDTRANS_CLIENT_KEY, MIDTRANS_SERVER_KEY };

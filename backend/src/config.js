const dns = require("dns");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });

const { MONGODB_URI, JWT_SECRET, PORT = "5001", DNS_SERVERS, TRUST_PROXY = "0" } = process.env;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not set. Copy backend/.env.example to backend/.env.");
}
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set to at least 32 characters. See backend/.env.example.");
}

// On some Windows PCs Node picks the wrong DNS server, and mongodb+srv:// addresses
// fail with "querySrv ECONNREFUSED". Setting DNS_SERVERS works around that.
if (DNS_SERVERS) dns.setServers(DNS_SERVERS.split(",").map((server) => server.trim()));

module.exports = { MONGODB_URI, JWT_SECRET, PORT: Number(PORT), TRUST_PROXY: Number(TRUST_PROXY) };

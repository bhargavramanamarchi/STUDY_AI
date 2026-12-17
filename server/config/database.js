const dns = require("dns");
const mongoose = require("mongoose");

async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI || "";

    // Node's c-ares resolver on Windows can default to 127.0.0.1, breaking Atlas SRV lookups
    if (uri.startsWith("mongodb+srv://")) {
      const currentDns = dns.getServers();
      const onlyLoopback = currentDns.every(
        (addr) => addr === "127.0.0.1" || addr === "::1"
      );
      if (onlyLoopback) {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
      }
    }

    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
}

module.exports = connectDB;

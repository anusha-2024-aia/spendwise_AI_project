import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5000;
let server;
let isShuttingDown = false;

// Gracefully close HTTP server and MongoDB on host restart/stop signals
async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`${signal} received. Closing HTTP server and MongoDB connection...`);

  // Force exit if connections hang longer than 10 seconds
  const forceTimer = setTimeout(() => {
    console.error("Graceful shutdown timed out. Exiting forcefully.");
    process.exit(1);
  }, 10000);
  forceTimer.unref();

  try {
    if (server) {
      // Stops accepting new requests while allowing in-flight requests to finish
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
    clearTimeout(forceTimer);
    console.log("Shutdown complete.");
    process.exit(0);
  } catch (err) {
    console.error("Error during shutdown:", err.message);
    process.exit(1);
  }
}

async function startServer() {
  try {
    await connectDB();
    server = app.listen(PORT, () => {
      console.log(`SpendWise AI API running at http://localhost:${PORT}`);
    });

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();

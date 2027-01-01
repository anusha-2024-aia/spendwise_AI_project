import dns from "dns";
import mongoose from "mongoose";

// Connects Express server to MongoDB using Mongoose
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is missing in backend/.env");
  }

  // On some Windows setups, Node's c-ares DNS resolver defaults to 127.0.0.1,
  // which causes "querySrv ECONNREFUSED" when resolving mongodb+srv:// Atlas URIs.
  if (uri.startsWith("mongodb+srv://")) {
    const currentServers = dns.getServers();
    if (
      currentServers.length === 1 &&
      (currentServers[0] === "127.0.0.1" || currentServers[0] === "::1")
    ) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
  }

  // Log runtime connection errors and disconnections
  mongoose.connection.on("error", (err) => {
    console.error("MongoDB runtime error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected. Waiting for reconnection...");
  });

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    if (error.message?.includes("querySrv")) {
      console.error("Hint: DNS SRV lookup failed for MongoDB Atlas. Check internet/DNS settings.");
    } else if (error.message?.toLowerCase().includes("authentication failed")) {
      console.error("Hint: MongoDB authentication failed. Verify username/password in backend/.env.");
    } else if (error.name === "MongooseServerSelectionError") {
      console.error("Hint: Could not reach MongoDB Atlas. Check Atlas Network Access (IP whitelist).");
    }
    throw error;
  }
}

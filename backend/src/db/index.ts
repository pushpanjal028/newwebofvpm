import dns from "node:dns/promises";
import mongoose from "mongoose";
import envConfig from "@/config/env";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // Ignore DNS config failures
}

// Check the schema rules (required, allowed values, max length, min/max) on
// update queries too. Without this, Mongoose only checks them on save() and
// create().
//
// An update query checks only the fields it sets. Mongoose still does NOT check:
//   - an `upsert` that creates a record: a missing required field goes
//     unnoticed, so set every required field in it
//   - a number changed with $inc: min/max are skipped
//   - bulkWrite: nothing is checked
//   - rules written in a pre("validate") hook
// For those, load the record, change it and save().
mongoose.set("runValidators", true);

let listenersAttached = false;

const attachConnectionListeners = (): void => {
  if (listenersAttached) {
    return;
  }

  // Reconnecting is the driver's job; these listeners surface state transitions.
  mongoose.connection.on("error", (err) => {
    console.error("❌ MongoDB connection error:", err);
  });
  mongoose.connection.on("disconnected", () => {
    console.warn("⚠️ Database connection lost");
  });
  mongoose.connection.on("reconnected", () => {
    console.info("✅ Database connection restored");
  });

  listenersAttached = true;
};

// A failed connection is not caught here on purpose: the caller stops the
// process, so the app never runs without a database.
const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  attachConnectionListeners();
  await mongoose.connect(envConfig.DB_PATH);
  // Never log DB_PATH itself, as it contains database credentials.
  console.info(`✅ Database connected (database: ${mongoose.connection.name})`);
};

const disconnectDB = async (): Promise<void> => {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.info("🔌 Database disconnected");
    }
  } catch (err) {
    console.error("❌ Mongoose disconnect error:", err);
  }
};

export { connectDB, disconnectDB };


import "dotenv/config";
import dns from "node:dns";
import mongoose from "mongoose";
import User from "../src/modules/users/user.model.js";

// Development DNS workaround
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const createAdmin = async () => {
  try {
    const email = process.argv[2]?.trim().toLowerCase();

    if (!email) {
      throw new Error("Usage: node scripts/create-admin.js <email>");
    }

    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("User not found. Register the user first.");
    }

    if (user.role === "admin") {
      console.log("User is already an admin.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log(`Admin role assigned to ${user.email}`);
  } catch (error) {
    console.error("Admin provisioning failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();

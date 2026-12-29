import dns from "node:dns/promises";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import app from "@/app";
import { envConfig } from "@/config/env";
import { APPROVAL_STATUS, PAYMENT_STATUS } from "@/enums/common.enum";
import { User } from "@/db/models/user";

try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch {
  // Ignore DNS config failures
}

const seedAdmin = async (): Promise<void> => {
  try {
    const adminEmail = envConfig.ADMIN_EMAIL || "[EMAIL_ADDRESS]";
    const adminPassword = envConfig.ADMIN_PASSWORD || "*";

    const adminExists = await User.findOne({ email: adminEmail });
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    if (!adminExists) {
      const newAdmin = new User({
        name: "Admin Assembly",
        email: adminEmail,
        password: hashedPassword,
        phone: "6393287185",
        isAdmin: true,
        paymentStatus: PAYMENT_STATUS.PAID,
        approvalStatus: APPROVAL_STATUS.APPROVED,
      });
      await newAdmin.save();
      console.log(`✅ Default admin account seeded: ${adminEmail}`);
    } else {
      adminExists.password = hashedPassword;
      adminExists.isAdmin = true;
      await adminExists.save();
      console.log(`✅ Admin account password updated/hashed: ${adminEmail}`);
    }
  } catch (err) {
    console.error("❌ Seeding admin error:", err);
  }
};

mongoose
  .connect(envConfig.DB_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected");
    await seedAdmin();
  })
  .catch((err) => console.log("❌ MongoDB Error:", err));

app.listen(envConfig.PORT, () => {
  console.log(`🚀 Server running on port ${envConfig.PORT}`);
});

import bcrypt from "bcryptjs";
import app from "@/app";
import { envConfig } from "@/config/env";
import { connectDB } from "@/db";
import { User } from "@/db/models/user";
import { APPROVAL_STATUS, PAYMENT_STATUS } from "@/enums/common.enum";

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

const bootstrap = async (): Promise<void> => {
  await connectDB();
  await seedAdmin();

  app.listen(envConfig.PORT, () => {
    console.log(`🚀 Server running on port ${envConfig.PORT}`);
  });
};

bootstrap().catch((err) => {
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});

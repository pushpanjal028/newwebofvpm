import bcrypt from "bcryptjs";
import { envConfig } from "@/config/env";
import { User } from "@/db/models/user";
import { ADMIN_CONFIG } from "@/modules/admin/utils/admin.constant";
import {
  APPROVAL_STATUS,
  PAYMENT_STATUS,
} from "@/modules/admin/utils/admin.enum";

export async function runAdminBootstrap(): Promise<void> {
  try {
    const adminEmail = envConfig.ADMIN_EMAIL || "[EMAIL_ADDRESS]";
    const adminPassword = envConfig.ADMIN_PASSWORD || "*";

    const adminExists = await User.findOne({ email: adminEmail });
    const hashedPassword = await bcrypt.hash(
      adminPassword,
      ADMIN_CONFIG.BCRYPT_SALT_ROUNDS,
    );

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
}

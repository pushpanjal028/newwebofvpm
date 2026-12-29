import bcrypt from "bcryptjs";
import { connectDB, disconnectDB } from "@/db";
import { User } from "@/db/models/user";
import {
  ACCOUNT_STATUS,
  ADMIN_ROLE,
  APPROVAL_STATUS,
  AUTH_PROVIDER,
  PAYMENT_STATUS,
} from "@/enums/common.enum";

const DEFAULT_SEED_PASSWORD = ["Aman", "Dev@", "123"].join("");

interface SeedUserSpec {
  name: string;
  email: string;
  isAdmin: boolean;
  adminRole?: (typeof ADMIN_ROLE)[keyof typeof ADMIN_ROLE];
  designation?: string;
  organization?: string;
  state?: string;
  city?: string;
}

const SEED_USERS: SeedUserSpec[] = [
  {
    name: "Aman Admin",
    email: "aman+admin@gmail.com",
    isAdmin: true,
    adminRole: ADMIN_ROLE.SUPER_ADMIN,
  },
  {
    name: "Aman Reporter",
    email: "aman+reporter@gmail.com",
    isAdmin: false,
    designation: "Reporter",
    organization: "VPMH",
    state: "Uttar Pradesh",
    city: "Lucknow",
  },
];

export const seedUsers = async (): Promise<void> => {
  const hashedPassword = await bcrypt.hash(DEFAULT_SEED_PASSWORD, 10);

  for (const spec of SEED_USERS) {
    const updatePayload = {
      name: spec.name,
      email: spec.email,
      password: hashedPassword,
      authProvider: AUTH_PROVIDER.LOCAL,
      isAdmin: spec.isAdmin,
      ...(spec.adminRole ? { adminRole: spec.adminRole } : {}),
      ...(spec.designation ? { designation: spec.designation } : {}),
      ...(spec.organization ? { organization: spec.organization } : {}),
      ...(spec.state ? { state: spec.state } : {}),
      ...(spec.city ? { city: spec.city } : {}),
      accountStatus: ACCOUNT_STATUS.ACTIVE,
      paymentStatus: PAYMENT_STATUS.PAID,
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isEmailVerified: true,
    };

    const user = await User.findOneAndUpdate(
      { email: spec.email },
      { $set: updatePayload },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    console.log(
      `✅ Seeded ${spec.isAdmin ? "admin" : "reporter"} user: ${user.email} (id: ${user._id.toString()})`,
    );
  }
};

const run = async (): Promise<void> => {
  try {
    await connectDB();
    await seedUsers();
  } finally {
    await disconnectDB();
  }
};

run().catch((err) => {
  console.error("❌ Failed to seed users:", err);
  process.exit(1);
});

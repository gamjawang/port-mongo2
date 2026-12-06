import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User, { UserRole } from "@/models/User";

export interface VerifiedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}): Promise<VerifiedUser> {
  await connectDB();

  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new Error("이미 등록된 이메일입니다.");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const created = await User.create({
    name: input.name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: input.role ?? "user",
  });

  return {
    id: created._id.toString(),
    name: created.name,
    email: created.email,
    role: created.role,
  };
}

export async function verifyUserCredentials(
  email: string,
  password: string
): Promise<VerifiedUser | null> {
  await connectDB();

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !user.passwordHash) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";
import { ConflictError, UnauthenticatedError } from "@/lib/errors";
import type { registerSchema } from "@/lib/validators";
import type { z } from "zod";

export type SafeUser = Omit<User, "passwordHash">;

export function sanitizeUser(user: User): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    plan: user.plan,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export async function getUserByEmail(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
  return user ?? null;
}

export async function getUserById(id: string) {
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return user ?? null;
}

export async function registerUser(input: z.infer<typeof registerSchema>) {
  const existingUser = await getUserByEmail(input.email);

  if (existingUser) {
    throw new ConflictError("A user with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  const [createdUser] = await db
    .insert(users)
    .values({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash,
      role: "USER",
      plan: "FREE"
    })
    .returning();

  return sanitizeUser(createdUser);
}

export async function upsertOAuthUser(input: {
  email: string;
  name?: string | null;
  image?: string | null;
}) {
  const email = input.email.toLowerCase();
  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    const [updatedUser] = await db
      .update(users)
      .set({
        name: input.name ?? existingUser.name,
        image: input.image ?? existingUser.image
      })
      .where(eq(users.id, existingUser.id))
      .returning();

    return sanitizeUser(updatedUser);
  }

  const [createdUser] = await db
    .insert(users)
    .values({
      name: input.name ?? email,
      email,
      image: input.image,
      passwordHash: null,
      role: "USER",
      plan: "FREE"
    })
    .returning();

  return sanitizeUser(createdUser);
}

export async function verifyUserPassword(email: string, password: string) {
  const user = await getUserByEmail(email);

  if (!user?.passwordHash) {
    throw new UnauthenticatedError("Invalid email or password");
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash);

  if (!isValidPassword) {
    throw new UnauthenticatedError("Invalid email or password");
  }

  return sanitizeUser(user);
}

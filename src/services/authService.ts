import { z } from 'zod';
import { PublicUser, User, UserRole, UserRoleSchema } from '@/types/domain';
import {
  ensureDatabaseInitialized,
  getSessionUserId,
  saveDatabase,
  setSessionUserId,
} from '@/services/storage';
import { generateSalt, hashPassword, verifyPassword } from '@/utils/crypto';
import { createId } from '@/utils/id';

export const LoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const RegisterSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.'),
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  role: UserRoleSchema,
  organization: z.string().trim().optional(),
});

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _p, salt: _s, ...pub } = user;
  return pub;
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const db = await ensureDatabaseInitialized();
  const userId = getSessionUserId();
  if (!userId) return null;
  const user = db.users.find((u) => u.id === userId);
  return user ? toPublicUser(user) : null;
}

export async function loginUser(email: string, password: string): Promise<PublicUser> {
  const parsed = LoginSchema.parse({ email, password });
  const db = await ensureDatabaseInitialized();
  const normalizedEmail = parsed.email.toLowerCase();
  const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    throw new Error('Invalid email or password.');
  }
  const valid = await verifyPassword(parsed.password, user.salt, user.passwordHash);
  if (!valid) {
    throw new Error('Invalid email or password.');
  }
  setSessionUserId(user.id);
  return toPublicUser(user);
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organization?: string;
}): Promise<PublicUser> {
  const parsed = RegisterSchema.parse(input);
  const db = await ensureDatabaseInitialized();
  const normalizedEmail = parsed.email.toLowerCase();

  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(parsed.password, salt);
  const now = new Date().toISOString();

  const newUser: User = {
    id: createId('usr'),
    name: parsed.name,
    email: normalizedEmail,
    role: parsed.role,
    organization: parsed.organization || undefined,
    passwordHash,
    salt,
    isDemo: false,
    createdAt: now,
  };

  db.users.push(newUser);

  // Auto-create linked profile for Farmer or Corporate Buyer
  if (parsed.role === 'farmer') {
    db.farmers.push({
      id: createId('frm'),
      userId: newUser.id,
      fullName: parsed.name,
      phone: '',
      email: normalizedEmail,
      district: 'Unassigned',
      village: 'Unassigned',
      totalAcres: 0,
      primaryCrops: [],
      status: 'pending',
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    });
  } else if (parsed.role === 'buyer') {
    db.buyers.push({
      id: createId('buy'),
      userId: newUser.id,
      companyName: parsed.organization || `${parsed.name} Enterprises`,
      contactName: parsed.name,
      email: normalizedEmail,
      phone: '',
      industry: 'Agri-Procurement',
      location: 'Unspecified',
      preferredCrops: [],
      isDemo: false,
      createdAt: now,
    });
  }

  saveDatabase(db);
  setSessionUserId(newUser.id);
  return toPublicUser(newUser);
}

export function logoutUser(): void {
  setSessionUserId(null);
}

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { prisma } from '../prisma/client';
import { AppError } from '../utils/AppError';

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface JwtPayload {
  sub: string;
  email: string;
  username: string;
}

export async function register(
  email: string,
  username: string,
  password: string,
) {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existing) {
    throw new AppError(
      existing.email === email ? 'Email already in use' : 'Username taken',
      409,
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, username, passwordHash },
    select: { id: true, email: true, username: true, createdAt: true },
  });

  return user;
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new AppError('Invalid credentials', 401);

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError('Invalid credentials', 401);

  const tokens = await generateTokenPair(user.id, user.email, user.username);
  return { user: { id: user.id, email: user.email, username: user.username }, ...tokens };
}

export async function refresh(token: string) {
  // Verify token signature first
  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as JwtPayload;
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  // Check token exists in DB and is not revoked
  const stored = await prisma.refreshToken.findUnique({ where: { token } });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw new AppError('Refresh token has been revoked or expired', 401);
  }

  // Rotate: revoke old, issue new pair
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  const user = await prisma.user.findUniqueOrThrow({ where: { id: payload.sub } });
  return generateTokenPair(user.id, user.email, user.username);
}

export async function logout(token: string) {
  await prisma.refreshToken.updateMany({
    where: { token, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function logoutAll(userId: string) {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function generateTokenPair(
  userId: string,
  email: string,
  username: string,
): Promise<TokenPair> {
  const payload: JwtPayload = { sub: userId, email, username };

  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET!, {
    expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn']) ?? '15m',
  });

  const refreshToken = uuidv4() + '.' + uuidv4(); // opaque token
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId, expiresAt },
  });

  // Cleanup old revoked tokens for this user (housekeeping)
  await prisma.refreshToken.deleteMany({
    where: { userId, revokedAt: { not: null } },
  });

  return { accessToken, refreshToken };
}

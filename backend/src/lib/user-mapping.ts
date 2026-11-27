import { prisma } from './prisma.js';

export interface EnsurePrismaUserParams {
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  organizationName?: string;
  department?: string;
  branch?: string;
  avatarUrl?: string;
}

export interface AuthUserLike {
  userId?: string;
  email?: string;
  role?: string;
  organizationId?: string | null;
  mongoUserId?: string;
  prismaUserId?: string;
  prismaOrgId?: string | null;
  firstName?: string;
  lastName?: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Normalizes email address for consistent multi-database lookups.
 */
export function normalizeEmail(email: string): string {
  return (email || '').toLowerCase().trim();
}

/**
 * Ensures a corresponding User record exists in Prisma SQLite for an authenticated user.
 * - If the user exists in SQLite (matched by email), returns the SQLite user.
 * - If the user exists only in MongoDB or is a newly registered user, safely auto-provisions
 *   a corresponding record in Prisma SQLite associated with the active Organization.
 * - Auto-initializes their GamificationProfile.
 * - Preserves existing SQLite data and relationships without overwriting.
 */
export async function ensurePrismaUser(userData: EnsurePrismaUserParams): Promise<any> {
  const email = normalizeEmail(userData.email);
  if (!email) {
    return null;
  }

  try {
    // 1. Check existing Prisma SQLite User
    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: {
        organization: true,
      },
    });

    if (existingUser) {
      return existingUser;
    }

    // 2. Resolve default or active Organization
    let organization = await prisma.organization.findFirst({
      where: { status: 'ACTIVE' },
      orderBy: { createdAt: 'asc' },
    });

    if (!organization) {
      const orgName = userData.organizationName || "SHEK's Global Platform";
      const slug = orgName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'default-org';
      organization = await prisma.organization.create({
        data: {
          name: orgName,
          slug: `${slug}-${Date.now().toString().slice(-4)}`,
          status: 'ACTIVE',
        },
      });
      console.log(`[UserMapping] Initialized default active organization in SQLite: ${organization.name} (${organization.id})`);
    }

    // 3. Resolve optional Department & Branch if provided
    let departmentId: string | undefined = undefined;
    if (userData.department && organization) {
      try {
        const dept = await prisma.department.findFirst({
          where: { organizationId: organization.id, name: userData.department },
        });
        if (dept) {
          departmentId = dept.id;
        } else {
          const newDept = await prisma.department.create({
            data: { organizationId: organization.id, name: userData.department },
          });
          departmentId = newDept.id;
        }
      } catch (e) {
        // Non-critical relation
      }
    }

    let branchId: string | undefined = undefined;
    if (userData.branch && organization) {
      try {
        const branch = await prisma.branch.findFirst({
          where: { organizationId: organization.id, name: userData.branch },
        });
        if (branch) {
          branchId = branch.id;
        } else {
          const newBranch = await prisma.branch.create({
            data: { organizationId: organization.id, name: userData.branch },
          });
          branchId = newBranch.id;
        }
      } catch (e) {
        // Non-critical relation
      }
    }

    // 4. Create new Prisma SQLite User
    const newUser = await prisma.user.create({
      data: {
        email,
        firstName: userData.firstName || 'Learner',
        lastName: userData.lastName || 'User',
        role: userData.role || 'LEARNER',
        status: 'ACTIVE',
        organizationId: organization.id,
        departmentId,
        branchId,
        avatarUrl: userData.avatarUrl || null,
        passwordHash: 'MONGODB_MANAGED_AUTH', // Passwords strictly verified by MongoDB bcrypt engine
      },
      include: {
        organization: true,
      },
    });

    // 5. Initialize Gamification Profile
    await prisma.gamificationProfile.upsert({
      where: { userId: newUser.id },
      update: {},
      create: {
        userId: newUser.id,
        points: 100,
        level: 1,
        currentStreak: 1,
      },
    }).catch(() => {});

    console.log(`[UserMapping] ✓ Auto-provisioned Prisma User for ${email} (Prisma ID: ${newUser.id}, Org: ${organization.id})`);
    return newUser;
  } catch (error: any) {
    console.error(`[UserMapping] Error ensuring Prisma user for ${email}:`, error?.message || error);
    return null;
  }
}

/**
 * Resolves the valid Prisma SQLite UUID for the caller.
 * If the JWT already carries a valid Prisma UUID, verifies and returns it.
 * Otherwise, resolves or auto-provisions the Prisma user by email.
 */
export async function resolvePrismaUserId(authUser: AuthUserLike): Promise<string> {
  if (!authUser) {
    throw new Error('Unauthenticated user context');
  }

  // 1. If authUser already has a valid prismaUserId formatted as UUID
  if (authUser.prismaUserId && UUID_REGEX.test(authUser.prismaUserId)) {
    try {
      const existing = await prisma.user.findUnique({
        where: { id: authUser.prismaUserId },
        select: { id: true },
      });
      if (existing) {
        return existing.id;
      }
    } catch (e) {
      // Fall through to email lookup
    }
  }

  // 2. Resolve or provision by email
  const userEmail = authUser.email ? authUser.email.trim() : '';
  const prismaUser = userEmail
    ? await ensurePrismaUser({
        email: userEmail,
        firstName: authUser.firstName,
        lastName: authUser.lastName,
        role: authUser.role,
      })
    : null;

  if (prismaUser) {
    authUser.prismaUserId = prismaUser.id;
    if (prismaUser.organizationId) {
      authUser.prismaOrgId = prismaUser.organizationId;
    }
    return prismaUser.id;
  }

  // 3. Last-resort fallback
  return authUser.prismaUserId || authUser.userId || '';
}

/**
 * Resolves the valid Prisma Organization ID for Prisma operations (enrollment, course association).
 */
export async function resolvePrismaOrgId(authUser: AuthUserLike): Promise<string> {
  if (authUser.prismaOrgId && UUID_REGEX.test(authUser.prismaOrgId)) {
    return authUser.prismaOrgId;
  }

  if (authUser.prismaUserId && UUID_REGEX.test(authUser.prismaUserId)) {
    try {
      const u = await prisma.user.findUnique({
        where: { id: authUser.prismaUserId },
        select: { organizationId: true },
      });
      if (u?.organizationId) {
        authUser.prismaOrgId = u.organizationId;
        return u.organizationId;
      }
    } catch (e) {}
  }

  const defaultOrg = await prisma.organization.findFirst({
    where: { status: 'ACTIVE' },
    select: { id: true },
  });

  return defaultOrg?.id || '';
}

/**
 * Resolves the MongoDB User ID (e.g., 'user-hhusenappa') for MongoDB operations.
 */
export function resolveMongoUserId(authUser: AuthUserLike): string {
  return authUser.mongoUserId || authUser.userId || '';
}

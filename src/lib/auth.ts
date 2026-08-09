import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// This replaces getServerSession from next-auth
export async function getServerSession(options?: any) {
  // Try to find the first user in the database
  const user = await prisma.user.findFirst();
  
  if (!user) {
    // If no users exist, return a completely mock object to prevent crash
    return {
      user: {
        id: "mock-user-id",
        name: "Local Developer",
        email: "local@abtalks.com"
      }
    };
  }

  // Return the first user in the database as the active session
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
}

// Export dummy authOptions so existing imports don't fail
export const authOptions = {};

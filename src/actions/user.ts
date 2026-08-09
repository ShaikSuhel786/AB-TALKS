"use server";

import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';

const prisma = new PrismaClient();

export async function disconnectAccount(provider: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");
  const userId = (session.user as any).id;
  
  await prisma.account.deleteMany({
    where: {
      userId,
      provider,
    }
  });

  revalidatePath('/profile');
}

export async function updateProfile(data: { name: string, email: string }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");
  const userId = (session.user as any).id;
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      name: data.name,
      email: data.email,
    }
  });

  revalidatePath('/profile');
}

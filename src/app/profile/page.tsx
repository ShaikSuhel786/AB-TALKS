import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { PrismaClient } from '@prisma/client';
import { Navbar } from '@/components/Navbar';
import { ProfileClient } from './ProfileClient';

const prisma = new PrismaClient();

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { accounts: true }
  });

  if (!user) {
    redirect('/login');
  }

  const hasGithub = user.accounts.some((acc: any) => acc.provider === 'github');
  const hasLinkedin = user.accounts.some((acc: any) => acc.provider === 'linkedin');

  const isGithubConfigured = !!process.env.GITHUB_ID && process.env.GITHUB_ID !== 'mock_github_id';
  const isLinkedinConfigured = !!process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_ID !== 'mock_linkedin_id';

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 py-12 px-4 md:px-8 max-w-4xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your account details and connected services.</p>
        </div>

        <ProfileClient 
          user={{ name: user.name, email: user.email }}
          hasGithub={hasGithub}
          hasLinkedin={hasLinkedin}
          isGithubConfigured={isGithubConfigured}
          isLinkedinConfigured={isLinkedinConfigured}
        />
      </main>
    </div>
  );
}

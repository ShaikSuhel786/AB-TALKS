import { PrismaClient } from '@prisma/client';
import { OnboardingClient } from '@/components/OnboardingClient';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

const prisma = new PrismaClient();

export default async function OnboardingPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email }
  });

  // If user doesn't exist, they have a stale session cookie from before the DB reset.
  if (!user) {
    redirect('/login?error=stale_session'); // Redirects to login to force new session/clear cookie in a real app
  }

  if (user.currentChallengeId) {
    redirect('/dashboard');
  }

  const challenges = await prisma.challenge.findMany();
  
  return <OnboardingClient challenges={challenges} />;
}

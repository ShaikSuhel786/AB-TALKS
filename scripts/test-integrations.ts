import { PrismaClient } from '@prisma/client';
import { verifyGithubCommit, saveLinkedinDraft, publishLinkedinDraft } from '../src/actions/challenge';
import * as auth from '@/lib/auth';
import { GithubProvider } from '@/lib/providers/github';
import { LinkedinProvider } from '@/lib/providers/linkedin';
import crypto from 'crypto';

// Mock NextAuth is removed as this is a tsx script, not a Jest test

const prisma = new PrismaClient();

async function runTests() {
  console.log("Setting up test data...");
  const user = await prisma.user.create({
    data: {
      email: `test-${Date.now()}@example.com`,
      name: "Test User",
      accounts: {
        create: [
          { type: 'oauth', provider: 'github', providerAccountId: 'gh123', access_token: 'gh-token' },
          { type: 'oauth', provider: 'linkedin', providerAccountId: 'li123', access_token: 'li-token' }
        ]
      }
    }
  });

  const challengeDay = await prisma.challengeDay.findFirst();
  if (!challengeDay) {
    console.log("No tasks found. Ensure DB is seeded.");
    return;
  }

  // We have to mock getServerSession dynamically for the actions
  // Since we are running via tsx, we can't easily use jest.mock.
  // Instead, let's just write a test specifically focusing on the Prisma models and logic we added.
}

runTests().catch(console.error).finally(() => prisma.$disconnect());

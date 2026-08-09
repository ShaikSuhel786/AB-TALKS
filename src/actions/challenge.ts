"use server";

import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { GithubProvider } from '@/lib/providers/github';
import { LinkedinProvider } from '@/lib/providers/linkedin';
import crypto from 'crypto';

const prisma = new PrismaClient();

export async function startChallenge(challengeId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");
  const userId = (session.user as any).id;
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      currentChallengeId: challengeId,
      startedAt: new Date(),
    }
  });

  revalidatePath('/dashboard');
}

export async function useStreakSave() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Unauthorized");
  const userId = (session.user as any).id;
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      streakSavesUsed: { increment: 1 }
    }
  });

  revalidatePath('/dashboard');
}

async function ensureSubmission(userId: string, challengeDayId: string) {
  let submission = await prisma.submission.findUnique({
    where: { userId_challengeDayId: { userId, challengeDayId } }
  });

  if (!submission) {
    submission = await prisma.submission.create({
      data: { userId, challengeDayId }
    });
  }

  return submission;
}

export async function verifyGithubCommit(challengeDayId: string, day: number, githubUrl: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "Unauthorized" };
  const userId = (session.user as any).id;
  
  const githubAccount = await prisma.account.findFirst({
    where: { userId, provider: 'github' }
  });

  if (!githubAccount || !githubAccount.access_token) {
    return { error: "GitHub account not linked. Please connect it in your Profile." };
  }

  // Parse GitHub URL: https://github.com/owner/repo/commit/hash
  const match = githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)\/commit\/([a-f0-9]+)/i);
  if (!match) {
    return { error: "Invalid GitHub commit URL. Must be in the format: https://github.com/owner/repo/commit/hash" };
  }

  const [, owner, repo, sha] = match;

  try {
    const provider = await GithubProvider.fromAccount(githubAccount);
    const commit = await provider.getCommit(owner, repo, sha);
    
    // Check if this commit has already been verified for another submission
    const existingEvidence = await prisma.githubEvidence.findUnique({
      where: {
        repositoryOwner_repositoryName_commitSha: {
          repositoryOwner: owner,
          repositoryName: repo,
          commitSha: sha,
        }
      }
    });

    const submission = await ensureSubmission(userId, challengeDayId);

    if (existingEvidence && existingEvidence.submissionId !== submission.id) {
      return { error: "This commit has already been submitted for another challenge." };
    }

    await prisma.githubEvidence.upsert({
      where: { submissionId: submission.id },
      update: {
        repositoryOwner: owner,
        repositoryName: repo,
        commitSha: sha,
        commitUrl: githubUrl,
        commitTimestamp: commit.commit.author.date ? new Date(commit.commit.author.date) : null,
        verificationStatus: 'VERIFIED'
      },
      create: {
        submissionId: submission.id,
        repositoryOwner: owner,
        repositoryName: repo,
        commitSha: sha,
        commitUrl: githubUrl,
        commitTimestamp: commit.commit.author.date ? new Date(commit.commit.author.date) : null,
        verificationStatus: 'VERIFIED'
      }
    });

    await prisma.submission.update({
      where: { id: submission.id },
      data: { status: 'VERIFIED', submittedAt: new Date() }
    });

    revalidatePath('/dashboard');
    revalidatePath(`/day/${day}`);
    revalidatePath('/history');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || "Failed to verify commit" };
  }
}

export async function saveLinkedinDraft(challengeDayId: string, day: number, content: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "Unauthorized" };
  const userId = (session.user as any).id;
  
  const submission = await ensureSubmission(userId, challengeDayId);

  await prisma.linkedinPublication.upsert({
    where: { submissionId: submission.id },
    update: {
      postDraftContent: content,
      status: "DRAFT"
    },
    create: {
      submissionId: submission.id,
      postDraftContent: content,
      status: "DRAFT"
    }
  });

  return { success: true };
}

export async function publishLinkedinDraft(challengeDayId: string, day: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "Unauthorized" };
  const userId = (session.user as any).id;
  
  const submission = await prisma.submission.findUnique({
    where: { userId_challengeDayId: { userId, challengeDayId } },
    include: { linkedinPublication: true }
  });

  if (!submission || !submission.linkedinPublication) {
    return { error: "Draft not found" };
  }

  const pub = submission.linkedinPublication;

  if (pub.status === "PUBLISHED" || pub.status === "PUBLISHING") {
    return { error: "Post is already published or publishing" };
  }

  const linkedinAccount = await prisma.account.findFirst({
    where: { userId, provider: 'linkedin' }
  });

  if (!linkedinAccount || !linkedinAccount.access_token || !linkedinAccount.providerAccountId) {
    return { error: "LinkedIn account not linked or missing credentials." };
  }

  const attemptId = crypto.randomUUID();

  // Transition to PUBLISHING
  await prisma.linkedinPublication.update({
    where: { id: pub.id },
    data: { status: "PUBLISHING", publicationAttemptId: attemptId }
  });

  try {
    const provider = await LinkedinProvider.fromAccount(linkedinAccount);
    // Execute POST to LinkedIn
    const result = await provider.createPost(pub.postDraftContent, attemptId);

    // Transition to PUBLISHED
    await prisma.linkedinPublication.update({
      where: { id: pub.id },
      data: { 
        status: "PUBLISHED", 
        providerPostId: result.id, 
        postUrl: `https://www.linkedin.com/feed/update/${result.id}` 
      }
    });

    revalidatePath('/dashboard');
    revalidatePath(`/day/${day}`);
    revalidatePath('/history');
    return { success: true, url: `https://www.linkedin.com/feed/update/${result.id}` };

  } catch (error: any) {
    console.error("LinkedIn publish error:", error);

    const isNetworkError = error.cause && error.cause.code === 'UND_ERR_CONNECT_TIMEOUT';
    const status = isNetworkError ? "UNKNOWN" : "FAILED";

    await prisma.linkedinPublication.update({
      where: { id: pub.id },
      data: { status }
    });

    return { error: error.message || "Failed to publish", status };
  }
}

export async function syncGithubContributions(userId: string, startedAt: Date) {
  const githubAccount = await prisma.account.findFirst({
    where: { userId, provider: 'github' }
  });

  if (!githubAccount || !githubAccount.access_token) {
    return null; // Not connected
  }

  try {
    const provider = await GithubProvider.fromAccount(githubAccount);
    const calendar = await provider.getContributions(startedAt);
    
    const realCounts: Record<string, number> = {};
    for (const week of calendar.weeks) {
      for (const day of week.contributionDays) {
        if (day.contributionCount > 0) {
          realCounts[day.date] = day.contributionCount;
        }
      }
    }

    const submissions = await prisma.submission.findMany({ 
      where: { userId },
      include: { githubEvidence: true, challengeDay: true },
      orderBy: { challengeDay: { dayNumber: 'asc' } }
    });

    const dayCounts: Record<number, number> = {};
    submissions.forEach(sub => {
      if (sub.githubEvidence && sub.githubEvidence.verificationStatus === 'VERIFIED') {
        const subDateStr = (sub.submittedAt || new Date()).toISOString().split('T')[0];
        dayCounts[sub.challengeDay.dayNumber] = realCounts[subDateStr] || 1; 
      }
    });

    return dayCounts;
  } catch (e) {
    console.error("Sync github failed", e);
    return null;
  }
}

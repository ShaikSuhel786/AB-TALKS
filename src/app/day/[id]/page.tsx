import React from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { DayChallengeClient } from '@/components/DayChallengeClient';
import { getCurrentDayNumber, getDayStatus } from '@/lib/challengeEngine';

const prisma = new PrismaClient();

export default async function DayChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const dayNum = parseInt(resolvedParams.id, 10);
  
  if (isNaN(dayNum)) {
    return <div className="p-6">Invalid day number.</div>;
  }

  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { 
      currentChallenge: {
        include: { days: true }
      },
      submissions: {
        include: {
          challengeDay: true,
          githubEvidence: true,
          linkedinPublication: true
        }
      } 
    }
  });

  if (!user || !user.currentChallengeId || !user.currentChallenge) {
    redirect('/dashboard');
  }

  const challenge = user.currentChallenge;
  const challengeDay = challenge.days.find(d => d.dayNumber === dayNum);
  
  if (!challengeDay) {
    return <div className="p-6">Day {dayNum} mission not found.</div>;
  }

  const existingSubmission = user.submissions.find(s => s.challengeDay.dayNumber === dayNum) || null;
  const currentDayNumber = getCurrentDayNumber(user);
  
  const status = getDayStatus(currentDayNumber, challengeDay, existingSubmission);
  const isLocked = status === 'LOCKED';
  const isMissed = status === 'MISSED';

  return (
    <DayChallengeClient 
      dayNum={dayNum} 
      trackName={challenge.name} 
      challengeDay={{
        id: challengeDay.id,
        dayNumber: challengeDay.dayNumber,
        title: challengeDay.title,
        shortDescription: challengeDay.shortDescription,
        estimatedMinutes: challengeDay.estimatedMinutes,
        missionType: challengeDay.missionType
      }} 
      existingSubmission={existingSubmission}
      status={status}
      isLocked={isLocked}
      isMissed={isMissed}
    />
  );
}

import React from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { DayChallengeClient } from '@/components/DayChallengeClient';
import { getCurrentDay } from '@/lib/challengeEngine';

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
      submissions: {
        include: {
          githubEvidence: true,
          linkedinPublication: true
        }
      } 
    }
  });

  if (!user) {
    redirect('/login');
  }

  if (!user.currentTrackId) {
    redirect('/dashboard');
  }

  const track = await prisma.track.findUnique({
    where: { id: user.currentTrackId },
    include: { tasks: true }
  });

  if (!track) {
    return <div className="p-6">Track not found</div>;
  }

  const task = track.tasks.find(t => t.day === dayNum);
  if (!task) {
    return <div className="p-6">Day {dayNum} task not found.</div>;
  }

  const existingSubmission = user.submissions.find(s => s.day === dayNum) || null;
  const currentDay = getCurrentDay(user, new Date());
  const isLocked = dayNum > currentDay;

  return (
    <DayChallengeClient 
      dayNum={dayNum} 
      trackName={track.name} 
      task={{
        id: task.id,
        day: task.day,
        title: task.title,
        description: task.description,
        deliverable: task.deliverable,
      }} 
      existingSubmission={existingSubmission}
      isLocked={isLocked}
    />
  );
}

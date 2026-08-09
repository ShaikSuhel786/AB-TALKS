import React from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { getStreakInfo, getCompletionPercentage, getCurrentDay } from '@/lib/challengeEngine';
import { syncGithubContributions } from '@/actions/challenge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Play, BookOpen, Flame, Trophy, AlertCircle, Medal, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { ProgressHeatmap } from '@/components/ProgressHeatmap';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { StreakVisualizer } from '@/components/3d/StreakVisualizer';
import { useStreakSave } from '@/actions/challenge';

const prisma = new PrismaClient();

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { submissions: true }
  });

  if (!user) {
    redirect('/login');
  }

  if (!user.currentTrackId) {
    return (
      <main className="flex flex-col flex-1 p-6 items-center justify-center text-center h-full min-h-[80vh]">
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 mx-auto">
          <BookOpen className="h-10 w-10 text-primary" />
        </div>
        <h2 className="text-3xl font-bold mb-4 tracking-tight">Begin Your Journey</h2>
        <p className="text-muted-foreground mb-8 text-lg max-w-md mx-auto text-balance">
          You haven&apos;t selected a challenge yet. Choose a path to start your 60-day track record.
        </p>
        <Link href="/onboarding">
          <Button size="lg" className="h-14 px-8 text-lg rounded-xl shadow-lg">
            Pick Your Track
          </Button>
        </Link>
      </main>
    );
  }

  const track = await prisma.track.findUnique({
    where: { id: user.currentTrackId },
    include: { tasks: true }
  });

  if (!track) return <div>Track not found</div>;

  const streakInfo = getStreakInfo(user, new Date());
  const completionPercent = getCompletionPercentage(user);
  const currentDayNum = getCurrentDay(user, new Date());
  
  const todayTask = track.tasks.find(t => t.day === currentDayNum) || track.tasks[0];
  const isTodaySubmitted = user.submissions.some(s => s.day === currentDayNum);
  const submissionsCount = user.submissions.length;
  const milestones = [
    { days: 7, label: "7-Day Warrior", unlocked: submissionsCount >= 7 },
    { days: 30, label: "Halfway Hero", unlocked: submissionsCount >= 30 },
    { days: 60, label: "Challenge Master", unlocked: submissionsCount >= 60 },
  ];

  const commitCounts = await syncGithubContributions(user.id, user.startedAt!);

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Track: <span className="font-medium text-foreground">{track.name}</span></p>
        </div>
      </div>

      {/* Edge State: First Day */}
      {streakInfo.isFirstDay && !isTodaySubmitted && (
        <Alert className="bg-primary/5 border-primary/20">
          <AlertTitle className="font-bold flex items-center gap-2 text-primary">
            <Trophy className="w-5 h-5" /> Your journey begins today!
          </AlertTitle>
          <AlertDescription className="text-muted-foreground mt-1">
            Complete your first task to ignite your 60-day streak.
          </AlertDescription>
        </Alert>
      )}

      {/* Edge State: Missed Day & Streak Save */}
      {streakInfo.hasMissedDay && !streakInfo.streakSaved && (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
          <AlertCircle className="h-5 w-5" />
          <AlertTitle className="font-bold text-lg">Day {streakInfo.missedDayNumber} Missed</AlertTitle>
          <AlertDescription className="mt-2 text-base">
            You missed a day, but your work isn&apos;t lost. Use your Streak Save to preserve your progress, or continue fresh.
            <div className="mt-4">
              <form action={useStreakSave}>
                <Button size="sm" variant="destructive" className="shadow-sm" type="submit">
                  Use Streak Save (1 remaining)
                </Button>
              </form>
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Streak Visualizer Card (3D) */}
        <div className="md:col-span-4 lg:col-span-3 h-[300px] md:h-auto min-h-[300px]">
          <Card className="h-full border-border/50 bg-card overflow-hidden relative group">
            <CardHeader className="pb-0 absolute top-0 z-10 w-full pointer-events-none">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Current Streak
                <Flame className={`h-4 w-4 ${streakInfo.current > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 h-full w-full relative">
              <div className="absolute inset-0 z-0">
                <StreakVisualizer streak={streakInfo.current} />
              </div>
              
              <div className="absolute bottom-6 w-full text-center pointer-events-none z-10 drop-shadow-md">
                <span className="text-6xl font-black tabular-nums tracking-tighter">
                  {streakInfo.current}
                </span>
                <span className="text-xl text-muted-foreground font-medium ml-1">Days</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Today's Task Card */}
        <div className="md:col-span-8 lg:col-span-6">
          <Card className="h-full border-primary/20 bg-card shadow-[0_0_20px_rgba(var(--primary),0.05)] flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start mb-2">
                <CardDescription className="text-primary font-bold tracking-wider uppercase text-xs">
                  {isTodaySubmitted ? "Task Completed" : `Day ${currentDayNum} of 60`}
                </CardDescription>
              </div>
              <CardTitle className="text-2xl">{todayTask.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-muted-foreground text-lg leading-relaxed line-clamp-3">
                {todayTask.description}
              </p>
            </CardContent>
            <CardFooter>
              {isTodaySubmitted ? (
                <Link href={`/day/${currentDayNum}`} className="w-full">
                  <Button variant="secondary" className="w-full h-12 font-semibold">
                    Review Submission
                  </Button>
                </Link>
              ) : (
                <Link href={`/day/${currentDayNum}`} className="w-full">
                  <Button className="w-full font-bold h-12 text-lg shadow-md shadow-primary/20 transition-all hover:scale-[1.02]">
                    Start Task <Play className="ml-2 h-4 w-4" fill="currentColor" />
                  </Button>
                </Link>
              )}
            </CardFooter>
          </Card>
        </div>

        {/* Progress & Leaderboard Mini-Card */}
        <div className="md:col-span-12 lg:col-span-3 flex flex-col gap-6">
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center mb-2">
                <CardTitle className="text-sm font-medium">Completion</CardTitle>
                <span className="text-sm font-bold text-primary">{completionPercent}%</span>
              </div>
              <Progress value={completionPercent} className="h-2" />
            </CardHeader>
            <CardContent className="pt-4">
              <ProgressHeatmap 
                totalDays={60} 
                submittedDays={new Set(user.submissions.map(s => s.day))} 
                currentDay={currentDayNum} 
                commitCounts={commitCounts || undefined}
              />
            </CardContent>
          </Card>
          
          <Card className="border-border/50 flex-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Medal className="w-4 h-4 text-yellow-500" /> Milestones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 pt-2">
                {milestones.map((m) => (
                  <div key={m.days} className="flex items-center justify-between text-sm">
                    <span className={`font-medium ${m.unlocked ? 'text-foreground' : 'text-muted-foreground/50'}`}>
                      {m.label}
                    </span>
                    {m.unlocked ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : (
                      <span className="text-xs font-bold text-muted-foreground/30">{m.days}D</span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}

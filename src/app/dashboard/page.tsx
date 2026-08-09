import React from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { 
  getCurrentDayNumber, 
  getStreakInfo, 
  getJourneyProgress, 
  getNextAction,
  getDayStatus
} from '@/lib/challengeEngine';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Play, CheckCircle2, Lock, History, ChevronRight, Trophy, AlertCircle, GitCommit } from 'lucide-react';
import Link from 'next/link';
import { ProgressHeatmap } from '@/components/ProgressHeatmap';
import { HeroSceneClient, StreakVisualizerClient } from '@/components/3d/ClientWrappers';
import { Timeline, TimelineItem, TimelineTitle, TimelineDescription } from '@/components/ui/timeline';
import { syncGithubContributions } from '@/actions/challenge';

const prisma = new PrismaClient();

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { 
      currentChallenge: {
        include: {
          days: {
            include: { phase: true, skills: true },
            orderBy: { dayNumber: 'asc' }
          }
        }
      },
      submissions: {
        include: { challengeDay: true, githubEvidence: true, linkedinPublication: true }
      }
    }
  });

  if (!user || !user.currentChallengeId || !user.currentChallenge) {
    return (
      <main className="flex flex-col flex-1 p-6 items-center justify-center text-center h-full min-h-[80vh]">
        <h2 className="text-3xl font-bold mb-4 tracking-tight">Choose your path</h2>
        <p className="text-muted-foreground mb-8 text-lg max-w-md mx-auto text-balance">
          Your daily missions will be organized around the skills required for your selected path.
        </p>
        <Link href="/onboarding">
          <Button size="lg" className="h-14 px-8 text-lg rounded-xl shadow-lg">
            Start Challenge
          </Button>
        </Link>
      </main>
    );
  }

  const challenge = user.currentChallenge;
  const currentDayNum = getCurrentDayNumber(user);
  const totalDays = challenge.days.length;
  
  // Guard for day 0 (hasn't started properly)
  const safeDayNum = Math.max(1, currentDayNum);
  
  const todayMission = challenge.days.find(d => d.dayNumber === safeDayNum) || challenge.days[0];
  const todaySubmission = user.submissions.find(s => s.challengeDay.dayNumber === safeDayNum);

  const streakInfo = getStreakInfo(safeDayNum, user.submissions, user.streakSavesUsed);
  const nextAction = getNextAction(safeDayNum, todaySubmission, streakInfo.hasMissedDay);
  
  const verifiedCount = user.submissions.filter(s => s.status === 'VERIFIED').length;
  const progressPercent = getJourneyProgress(totalDays, verifiedCount);

  // Recent Activity
  const recentSubmissions = [...user.submissions]
    .sort((a, b) => b.challengeDay.dayNumber - a.challengeDay.dayNumber)
    .slice(0, 3);

  // Upcoming Days
  const upcomingDays = challenge.days
    .filter(d => d.dayNumber > safeDayNum)
    .slice(0, 3);

  // GitHub Contributions
  const githubCounts = await syncGithubContributions(user.id, user.startedAt || new Date()) || {};
  const submittedDays = new Set(user.submissions.filter(s => s.status === 'VERIFIED').map(s => s.challengeDay.dayNumber));

  return (
    <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8 relative">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-3xl [mask-image:linear-gradient(to_bottom,white,transparent)]">
        <HeroSceneClient />
      </div>

      <header className="relative z-10">
        <h1 className="text-3xl font-bold tracking-tight">ABTalkS</h1>
        <p className="text-muted-foreground text-lg">{challenge.name}</p>
        <p className="text-primary font-medium">Day {safeDayNum} of {totalDays}</p>
      </header>

      {/* Edge State: Streak Save */}
      {nextAction.type === 'USE_STREAK_SAVE' && (
        <Card className="border-destructive/50 bg-destructive/10">
          <CardHeader className="pb-2">
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertCircle className="h-5 w-5" /> Day {nextAction.dayNumber} Missed
            </CardTitle>
            <CardDescription className="text-destructive/80">
              You missed your deadline. Use a streak save to restore your streak.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" size="sm">Use Streak Save ({user.streakSavesUsed} left)</Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* TODAY'S MISSION */}
        <Card className="md:col-span-2 border-primary/40 shadow-[0_0_30px_-5px_rgba(var(--primary),0.1)] relative overflow-hidden ring-1 ring-primary/20 transition-all group hover:ring-primary/40 bg-card/90 backdrop-blur-sm">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Trophy className="w-32 h-32" />
          </div>
          <CardHeader className="relative z-10">
            <CardDescription className="font-bold tracking-wider uppercase text-xs text-primary">
              TODAY'S MISSION
            </CardDescription>
            <CardTitle className="text-2xl pt-1">{todayMission.title}</CardTitle>
          </CardHeader>
          <CardContent className="relative z-10">
            <p className="text-muted-foreground mb-4">{todayMission.shortDescription}</p>
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-6">
              <span className="flex items-center gap-1">
                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden w-24">
                  <div className="bg-primary h-full w-0"></div>
                </div>
                {todayMission.estimatedMinutes} min
              </span>
            </div>
            
            <Link href={`/day/${todayMission.dayNumber}`} className="w-full block">
              <Button className="w-full h-12 text-lg font-semibold transition-transform hover:scale-[1.02]">
                {nextAction.type === 'START_TODAY' && <><Play className="mr-2 h-5 w-5" /> Start Mission</>}
                {nextAction.type === 'CONTINUE_TODAY' && <><Play className="mr-2 h-5 w-5" /> Continue Mission</>}
                {nextAction.type === 'SUBMIT_EVIDENCE' && 'Submit Evidence'}
                {nextAction.type === 'VIEW_NEXT_DAY' && 'Review Mission'}
                {nextAction.type === 'REVIEW_FAILED_SUBMISSION' && 'Fix Submission'}
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* PROGRESS */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardDescription className="font-bold tracking-wider uppercase text-xs">PROGRESS</CardDescription>
            <CardTitle className="text-3xl">{verifiedCount} / {totalDays}</CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Journey</span>
                  <span className="font-medium">{progressPercent}%</span>
                </div>
                <Progress value={progressPercent} className="h-2" />
              </div>
              <div className="pt-4 border-t border-border/50">
                <div className="flex items-center gap-2 text-orange-500">
                  <div className="w-10 h-10 -ml-2 -my-2 flex-shrink-0">
                    <StreakVisualizerClient streak={streakInfo.current} />
                  </div>
                  <span className="text-xl font-bold">{streakInfo.current} day streak</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* LEARNING PATH (Simplified for Dashboard) */}
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-bold tracking-wider uppercase text-xs">LEARNING PATH</CardDescription>
            <Link href="/history" className="text-xs text-primary hover:underline flex items-center">
              View full path <ChevronRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="pt-4">
            <Timeline>
              {challenge.days.filter(d => d.dayNumber >= safeDayNum - 1 && d.dayNumber <= safeDayNum + 3).map((day) => {
                const sub = user.submissions.find(s => s.challengeDay.id === day.id);
                const status = getDayStatus(safeDayNum, day, sub);
                
                return (
                  <TimelineItem 
                    key={day.id} 
                    isActive={status === 'AVAILABLE' || status === 'IN_PROGRESS'}
                    isCompleted={status === 'COMPLETED'}
                  >
                    <TimelineTitle className={status === 'COMPLETED' ? 'text-muted-foreground line-through decoration-muted-foreground/50' : status === 'AVAILABLE' ? 'text-primary' : 'text-muted-foreground'}>
                      {day.title}
                    </TimelineTitle>
                    <TimelineDescription>
                      {day.phase.name}
                    </TimelineDescription>
                  </TimelineItem>
                );
              })}
            </Timeline>
          </CardContent>
        </Card>

        {/* PROGRESS HEATMAP */}
        <Card className="md:col-span-1 overflow-hidden h-fit">
          <CardHeader className="pb-2">
            <CardDescription className="font-bold tracking-wider uppercase text-xs flex items-center gap-1">
              <GitCommit className="w-4 h-4" /> ACTIVITY
            </CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-6 overflow-x-auto overflow-y-hidden scrollbar-thin">
            <ProgressHeatmap 
              totalDays={totalDays} 
              submittedDays={submittedDays} 
              currentDay={safeDayNum} 
              commitCounts={githubCounts} 
            />
          </CardContent>
        </Card>

        {/* RECENT ACTIVITY */}
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardDescription className="font-bold tracking-wider uppercase text-xs">RECENT ACTIVITY</CardDescription>
            <Link href="/history" className="text-xs text-primary hover:underline flex items-center">
              View history <History className="h-3 w-3 ml-1" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 pt-2">
              {recentSubmissions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No recent activity yet. Complete today's mission!</p>
              ) : (
                recentSubmissions.map(sub => (
                  <div key={sub.id} className="flex justify-between items-start text-sm border-b border-border/50 pb-3 last:border-0 last:pb-0">
                    <div>
                      <span className="font-medium flex items-center gap-2">
                        Day {sub.challengeDay.dayNumber} {sub.status === 'VERIFIED' ? '✓ Submitted' : '⚠ Action Needed'}
                      </span>
                      <span className="text-muted-foreground text-xs mt-1 block">
                        GitHub {sub.githubEvidence?.verificationStatus === 'VERIFIED' ? 'verified' : 'pending'} 
                        {' · '} 
                        LinkedIn {sub.linkedinPublication?.status === 'PUBLISHED' ? 'published' : 'draft'}
                      </span>
                    </div>
                    <Link href={`/day/${sub.challengeDay.dayNumber}`}>
                      <Button variant="ghost" size="sm" className="h-8 text-xs">View</Button>
                    </Link>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* COMING NEXT */}
        <Card className="md:col-span-1">
          <CardHeader className="pb-2">
            <CardDescription className="font-bold tracking-wider uppercase text-xs">UP NEXT</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 pt-2">
              {upcomingDays.map((day, i) => (
                <div key={day.id} className="text-sm border-b border-border/50 pb-3 last:border-0 last:pb-0">
                  <span className="font-medium text-foreground block">{i === 0 ? 'Tomorrow' : `Day ${day.dayNumber}`}</span>
                  <span className="text-muted-foreground text-xs mt-1 block">{day.title}</span>
                </div>
              ))}
              {upcomingDays.length === 0 && (
                <p className="text-sm text-muted-foreground">You are at the end of the challenge!</p>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}

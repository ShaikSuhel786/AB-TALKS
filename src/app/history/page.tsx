import React from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle, ArrowLeft, ExternalLink, ShieldCheck, GitBranch, Briefcase, CalendarClock } from 'lucide-react';
import Link from 'next/link';
import { Timeline, TimelineItem, TimelineTitle, TimelineDescription } from '@/components/ui/timeline';

const prisma = new PrismaClient();

export default async function HistoryPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.email) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      submissions: {
        include: {
          challengeDay: {
            include: { phase: true, skills: true }
          },
          githubEvidence: true,
          linkedinPublication: true
        },
        orderBy: {
          challengeDay: { dayNumber: 'desc' }
        }
      }
    }
  });

  if (!user) {
    redirect('/login');
  }

  const submissions = user.submissions;

  return (
    <main className="flex-1 p-4 md:p-8 max-w-4xl mx-auto w-full space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Submission History</h1>
          <p className="text-muted-foreground">Your engineering track record.</p>
        </div>
      </div>

      {submissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 px-4 text-center rounded-2xl border border-dashed border-border/60 bg-muted/30">
          <div className="w-16 h-16 bg-background border border-border/50 rounded-full flex items-center justify-center mb-6 shadow-sm">
            <CalendarClock className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-3 tracking-tight">YOUR JOURNEY STARTS HERE</h2>
          <p className="text-muted-foreground mb-8 max-w-sm text-balance">
            Complete your first daily mission and your evidence will automatically appear here.
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="rounded-full px-8">
              Start Mission
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-card border border-border/50 rounded-2xl p-6 md:p-8 shadow-sm">
          <Timeline className="mt-4">
            {submissions.map((sub) => (
              <TimelineItem 
                key={sub.id} 
                isCompleted={sub.status === 'VERIFIED'}
                isActive={sub.status !== 'VERIFIED'}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                  <div>
                    <TimelineTitle className="text-lg flex items-center gap-2">
                      Day {sub.challengeDay.dayNumber}: {sub.challengeDay.title}
                    </TimelineTitle>
                    <TimelineDescription className="mt-1">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                    </TimelineDescription>
                  </div>
                  <div className="flex shrink-0">
                    {sub.status === 'VERIFIED' ? (
                      <span className="text-green-500 bg-green-500/10 px-3 py-1 rounded-full flex items-center text-xs font-semibold tracking-wide uppercase">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Verified
                      </span>
                    ) : (
                      <span className="text-orange-500 bg-orange-500/10 px-3 py-1 rounded-full flex items-center text-xs font-semibold tracking-wide uppercase">
                        <AlertCircle className="w-3.5 h-3.5 mr-1.5" /> Action Needed
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {/* GitHub Evidence */}
                  <div className="p-4 rounded-xl border border-border/40 bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-sm flex items-center gap-2">
                        <GitBranch className="w-4 h-4" /> Code
                      </span>
                      {sub.githubEvidence?.verificationStatus === 'VERIFIED' ? (
                        <span className="text-green-500 text-[10px] font-bold uppercase tracking-wider">Verified</span>
                      ) : (
                        <span className="text-orange-500 text-[10px] font-bold uppercase tracking-wider">Pending</span>
                      )}
                    </div>
                    {sub.githubEvidence ? (
                      <div className="bg-background border border-border/50 p-2.5 rounded-lg text-xs font-mono break-all flex items-center justify-between group">
                        <span className="opacity-80">{sub.githubEvidence.repositoryName}@{sub.githubEvidence.commitSha.substring(0,7)}</span>
                        <a href={sub.githubEvidence.commitUrl} target="_blank" rel="noreferrer" className="text-primary opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-primary/10 rounded">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No GitHub evidence submitted.</p>
                    )}
                  </div>

                  {/* LinkedIn Evidence */}
                  <div className="p-4 rounded-xl border border-border/40 bg-muted/20 hover:bg-muted/40 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-sm flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-[#0A66C2]" /> Post
                      </span>
                      {sub.linkedinPublication?.status === 'PUBLISHED' ? (
                        <span className="text-green-500 text-[10px] font-bold uppercase tracking-wider">Published</span>
                      ) : (
                        <span className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">Draft</span>
                      )}
                    </div>
                    {sub.linkedinPublication ? (
                      <div className="text-sm space-y-3">
                        <p className="text-muted-foreground italic text-xs line-clamp-2">"{sub.linkedinPublication.postDraftContent}"</p>
                        {sub.linkedinPublication.postUrl && (
                          <a href={sub.linkedinPublication.postUrl} target="_blank" rel="noreferrer" className="text-[#0A66C2] hover:underline text-xs font-medium inline-flex items-center">
                            View Post <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No LinkedIn post drafted.</p>
                    )}
                  </div>
                </div>

                {/* Skills Tags */}
                {sub.challengeDay.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {sub.challengeDay.skills.map(skill => (
                      <span key={skill.id} className="bg-primary/5 border border-primary/20 text-primary text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                )}
              </TimelineItem>
            ))}
          </Timeline>
        </div>
      )}
    </main>
  );
}

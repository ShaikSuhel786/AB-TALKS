"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, CheckCircle2, GitBranch, Briefcase, ChevronRight, Activity, Lock, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { verifyGithubCommit } from '@/actions/challenge';
import { LinkedInPostWriter } from './LinkedInPostWriter';

interface ChallengeDayProps {
  id: string;
  dayNumber: number;
  title: string;
  shortDescription: string;
  estimatedMinutes: number;
  missionType: string;
}

interface SubmissionProps {
  id: string;
  status: string;
  githubEvidence?: {
    commitUrl: string;
    verificationStatus: string;
  } | null;
  linkedinPublication?: {
    postUrl: string | null;
    postDraftContent: string;
    status: string;
  } | null;
}

interface Props {
  dayNum: number;
  trackName: string;
  challengeDay: ChallengeDayProps;
  existingSubmission: SubmissionProps | null;
  status: string;
  isLocked?: boolean;
  isMissed?: boolean;
}

export function DayChallengeClient({ dayNum, trackName, challengeDay, existingSubmission, status, isLocked, isMissed }: Props) {
  const router = useRouter();

  const initialGithubVerified = existingSubmission?.githubEvidence?.verificationStatus === 'VERIFIED';
  
  const [githubUrl, setGithubUrl] = useState(existingSubmission?.githubEvidence?.commitUrl || '');
  const [githubError, setGithubError] = useState<string | null>(null);
  const [isVerifyingGithub, setIsVerifyingGithub] = useState(false);
  const [githubVerified, setGithubVerified] = useState(initialGithubVerified);

  const handleVerifyGithub = async () => {
    setGithubError(null);
    if (!githubUrl.trim()) {
      setGithubError("GitHub commit URL is required");
      return;
    }

    setIsVerifyingGithub(true);
    
    try {
      // NOTE: verifyGithubCommit needs to be updated to accept string IDs for task/challengeDay.
      // Assuming it handles string IDs or it might need refactoring too.
      // Temporarily cast or pass string as any if needed, but passing challengeDay.id which is string.
      const res = await verifyGithubCommit(challengeDay.id as any, dayNum, githubUrl);
      if (res.error) {
        setGithubError(res.error);
      } else {
        setGithubVerified(true);
      }
    } catch (err) {
      setGithubError("Failed to verify GitHub commit. Please check your connection.");
    } finally {
      setIsVerifyingGithub(false);
    }
  };

  const container: Variants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const item: Variants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <main className="flex-1 pb-24 bg-background">
      <div className="sticky top-14 z-20 bg-background/80 backdrop-blur-xl border-b border-border/50 py-3 px-4 md:px-8 flex items-center">
        <Link href="/dashboard" className="mr-4 p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{trackName}</span>
          <ChevronRight className="h-4 w-4" />
          <span className="text-primary font-bold">Day {dayNum}</span>
        </div>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="max-w-4xl mx-auto px-4 md:px-8 mt-8 space-y-8"
      >
        {isMissed && (
          <motion.div variants={item} className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 mt-0.5" />
            <div>
              <h4 className="font-bold">Mission Missed</h4>
              <p className="text-sm opacity-90">You missed the deadline for this mission. You can use a streak save from the dashboard to restore your streak.</p>
            </div>
          </motion.div>
        )}
        
        {status === 'COMPLETED' && (
          <motion.div variants={item} className="bg-green-500/10 border border-green-500/20 text-green-600 p-4 rounded-xl flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 mt-0.5" />
            <div>
              <h4 className="font-bold">Mission Completed</h4>
              <p className="text-sm opacity-90">You have successfully verified your evidence for this mission.</p>
            </div>
          </motion.div>
        )}

        <motion.div variants={item}>
          <h2 className="text-3xl md:text-5xl font-extrabold mb-4 text-balance tracking-tight">{challengeDay.title}</h2>
          <div className="prose prose-lg dark:prose-invert prose-neutral text-muted-foreground max-w-none leading-relaxed">
            <p>{challengeDay.shortDescription}</p>
          </div>
          <div className="mt-4 flex gap-4 text-sm font-medium text-muted-foreground">
            <span className="bg-secondary px-3 py-1 rounded-full">{challengeDay.estimatedMinutes} mins</span>
            <span className="bg-secondary px-3 py-1 rounded-full uppercase tracking-wider text-xs flex items-center">{challengeDay.missionType}</span>
          </div>
        </motion.div>

        <motion.div variants={item} className="mt-12 relative">
          <div className="absolute -inset-x-4 -inset-y-4 bg-muted/30 -z-10 rounded-3xl" />
          <h3 className="text-2xl font-bold mb-6">Submit Proof of Work</h3>
          
          <AnimatePresence mode="wait">
            {isLocked ? (
              <motion.div
                key="locked"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-muted/50 border border-border/50 rounded-2xl p-8 text-center flex flex-col items-center justify-center space-y-4"
              >
                <div className="w-16 h-16 bg-background text-muted-foreground rounded-full flex items-center justify-center shadow-sm">
                  <Lock className="w-8 h-8" />
                </div>
                <h4 className="text-2xl font-bold">Locked</h4>
                <p className="text-muted-foreground text-lg">This task unlocks on Day {dayNum}. You cannot submit proof of work early.</p>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                {/* Step 1: Technical Proof */}
                <Card className={githubVerified ? "border-green-500/50" : ""}>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-3 text-sm">1</span>
                      Technical Evidence
                      {githubVerified && <CheckCircle2 className="w-6 h-6 text-green-500 ml-auto" />}
                    </CardTitle>
                    <CardDescription>Link the specific GitHub commit containing your work.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {githubVerified ? (
                      <div className="p-4 rounded-xl bg-card border border-border/50 flex items-center">
                        <GitBranch className="w-5 h-5 mr-3 text-primary" />
                        <a href={githubUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline font-medium break-all">
                          {githubUrl}
                        </a>
                      </div>
                    ) : (
                      <>
                        <div className="space-y-3">
                          <Label htmlFor="github" className="flex items-center font-semibold">
                            GitHub Commit URL
                          </Label>
                          <Input 
                            id="github" 
                            placeholder="https://github.com/your-username/repo/commit/..." 
                            value={githubUrl}
                            onChange={e => { setGithubUrl(e.target.value); setGithubError(null); }}
                            disabled={isVerifyingGithub || status === 'COMPLETED'}
                          />
                          {githubError && <p className="text-destructive text-sm font-medium">{githubError}</p>}
                        </div>
                        <Button 
                          onClick={handleVerifyGithub} 
                          disabled={isVerifyingGithub || status === 'COMPLETED'}
                        >
                          {isVerifyingGithub ? 'Verifying...' : 'Verify Commit'}
                        </Button>
                      </>
                    )}
                  </CardContent>
                </Card>

                {/* Step 2: Social Proof */}
                <Card className={!githubVerified ? "opacity-50 pointer-events-none" : ""}>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-3 text-sm">2</span>
                      Social Proof
                    </CardTitle>
                    <CardDescription>Share what you learned with your professional network.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <LinkedInPostWriter 
                      taskId={challengeDay.id} 
                      dayNum={dayNum} 
                      existingDraftContent={existingSubmission?.linkedinPublication?.postDraftContent}
                      existingStatus={existingSubmission?.linkedinPublication?.status}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </main>
  );
}

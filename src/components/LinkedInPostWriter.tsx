"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Send, FileEdit, CheckCircle } from 'lucide-react';
import { saveLinkedinDraft, publishLinkedinDraft } from '@/actions/challenge';

interface Props {
  taskId: string;
  dayNum: number;
  existingDraftContent?: string;
  existingStatus?: string;
}

export function LinkedInPostWriter({ taskId, dayNum, existingDraftContent, existingStatus }: Props) {
  const [step, setStep] = useState<'QUESTIONS' | 'PREVIEW' | 'PUBLISHING' | 'FINISHED'>(
    existingStatus === 'PUBLISHED' ? 'FINISHED' : 
    (existingDraftContent && existingStatus !== 'PUBLISHING' ? 'PREVIEW' : 
     existingStatus === 'PUBLISHING' ? 'PUBLISHING' : 'QUESTIONS')
  );

  const [answers, setAnswers] = useState({
    built: '',
    learned: '',
    difficult: '',
    tech: ''
  });

  const [draftContent, setDraftContent] = useState(existingDraftContent || '');
  const [error, setError] = useState<string | null>(null);

  const generateDraft = () => {
    const content = `Day ${dayNum} of the 60-day ABTalkS challenge! 🚀

🛠️ What I built:
${answers.built}

🧠 What I learned:
${answers.learned}

🔥 Challenges overcome:
${answers.difficult}

💻 Tech Stack: ${answers.tech}

#ABTalkS #100DaysOfCode #WebDevelopment #CodingJourney`;
    
    setDraftContent(content);
    setStep('PREVIEW');
  };

  const handleSaveDraft = async () => {
    setError(null);
    const res = await saveLinkedinDraft(taskId, dayNum, draftContent);
    if (res.error) {
      setError(res.error);
    }
  };

  const handlePublish = async () => {
    setError(null);
    setStep('PUBLISHING');
    // Save draft first in case they edited it
    await handleSaveDraft();
    
    const res = await publishLinkedinDraft(taskId, dayNum);
    if (res.error) {
      setError(res.error);
      if (res.status === 'UNKNOWN') {
        setError("We couldn't confirm if LinkedIn received your post due to a network timeout. Please check LinkedIn before retrying to avoid duplicates.");
        setStep('PREVIEW');
      } else {
        setStep('PREVIEW');
      }
    } else {
      setStep('FINISHED');
    }
  };

  if (step === 'FINISHED') {
    return (
      <Card className="border-green-500/30 bg-green-500/5">
        <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
          <CheckCircle className="w-12 h-12 text-green-500" />
          <h3 className="text-xl font-bold text-green-600">Successfully Published!</h3>
          <p className="text-muted-foreground">Your social proof is live on LinkedIn.</p>
        </CardContent>
      </Card>
    );
  }

  if (step === 'PUBLISHING') {
    return (
      <Card>
        <CardContent className="pt-6 flex flex-col items-center text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          <h3 className="text-xl font-bold">Publishing to LinkedIn...</h3>
          <p className="text-muted-foreground">Please wait while we confirm with the provider.</p>
        </CardContent>
      </Card>
    );
  }

  if (step === 'PREVIEW') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold">Preview your Post</h4>
          <Button variant="ghost" size="sm" onClick={() => setStep('QUESTIONS')} className="text-muted-foreground">
            <FileEdit className="w-4 h-4 mr-2" /> Edit Source
          </Button>
        </div>
        
        <Textarea
          value={draftContent}
          onChange={(e) => setDraftContent(e.target.value)}
          className="min-h-[250px] font-mono text-sm"
        />

        {error && <div className="text-destructive text-sm font-semibold">{error}</div>}

        <div className="flex gap-4">
          <Button variant="secondary" onClick={handleSaveDraft} className="flex-1">
            Save Draft
          </Button>
          <Button onClick={handlePublish} className="flex-1">
            <Send className="w-4 h-4 mr-2" /> Publish to LinkedIn
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h4 className="font-bold text-lg">Generate your LinkedIn Post</h4>
      <p className="text-sm text-muted-foreground">Answer these questions and we will generate a post for you.</p>
      
      <div className="space-y-4">
        <div>
          <Label>What did you build today?</Label>
          <Input 
            placeholder="e.g. A robust authentication system using NextAuth" 
            value={answers.built}
            onChange={e => setAnswers({...answers, built: e.target.value})}
          />
        </div>
        <div>
          <Label>What was the key learning?</Label>
          <Input 
            placeholder="e.g. How OAuth flow actually works under the hood" 
            value={answers.learned}
            onChange={e => setAnswers({...answers, learned: e.target.value})}
          />
        </div>
        <div>
          <Label>What was difficult / how did you overcome it?</Label>
          <Input 
            placeholder="e.g. Storing tokens securely, solved by using HTTP-only cookies" 
            value={answers.difficult}
            onChange={e => setAnswers({...answers, difficult: e.target.value})}
          />
        </div>
        <div>
          <Label>Tech Stack Used</Label>
          <Input 
            placeholder="e.g. Next.js, Prisma, Tailwind" 
            value={answers.tech}
            onChange={e => setAnswers({...answers, tech: e.target.value})}
          />
        </div>
      </div>

      <Button onClick={generateDraft} className="w-full mt-4" disabled={!answers.built || !answers.learned}>
        Generate Draft
      </Button>
    </div>
  );
}

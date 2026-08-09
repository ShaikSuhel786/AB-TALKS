"use client";

import React, { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Code2, Briefcase, Mail, User as UserIcon, Link as LinkIcon, CheckCircle2, Unlink, Edit2, Check, X } from 'lucide-react';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { disconnectAccount, updateProfile } from '@/actions/user';


interface ProfileClientProps {
  user: {
    name: string;
    email: string;
  };
  hasGithub: boolean;
  hasLinkedin: boolean;
  isGithubConfigured: boolean;
  isLinkedinConfigured: boolean;
}

export function ProfileClient({ user, hasGithub, hasLinkedin, isGithubConfigured, isLinkedinConfigured }: ProfileClientProps) {
  const [isPending, startTransition] = useTransition();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);

  const handleUpdate = () => {
    startTransition(async () => {
      await updateProfile({ name, email });
      setIsEditing(false);
    });
  };

  const mockSignIn = (provider: string) => {
    alert(`Mock ${provider} OAuth triggered! Authentication has been removed for a frictionless local experience.`);
  };

  const handleDisconnect = (provider: string) => {
    startTransition(async () => {
      await disconnectAccount(provider);
    });
  };

  return (
    <div className="space-y-8">
      {/* Personal Info */}
      <Card className="border-border/50">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">Personal Information</CardTitle>
            <CardDescription>Your basic profile details.</CardDescription>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit2 className="w-4 h-4 mr-2" /> Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {isEditing ? (
            <div className="space-y-4 p-4 bg-muted/50 rounded-xl border border-border/50">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={e => setName(e.target.value)} disabled={isPending} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} disabled={isPending} />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={isPending}>
                  <X className="w-4 h-4 mr-2" /> Cancel
                </Button>
                <Button onClick={handleUpdate} disabled={isPending}>
                  <Check className="w-4 h-4 mr-2" /> Save Changes
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-xl border border-border/50">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                <UserIcon className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold">{user.name}</h3>
                <p className="text-muted-foreground flex items-center">
                  <Mail className="w-4 h-4 mr-2" /> {user.email}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Connected Accounts */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-xl">Connected Accounts</CardTitle>
          <CardDescription>Link your GitHub and LinkedIn to enable automatic proof verification.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          
          {/* GitHub Connection */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-card border border-border/50 rounded-xl gap-4">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${hasGithub ? 'bg-[#24292e] text-white' : 'bg-muted text-muted-foreground'}`}>
                <Code2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-base">GitHub</h4>
                <p className="text-sm text-muted-foreground">Used for verifying your daily commits.</p>
                {!isGithubConfigured && !hasGithub && (
                  <p className="text-xs text-destructive font-medium mt-1">Provider currently unavailable. Missing configuration.</p>
                )}
              </div>
            </div>
            {hasGithub ? (
              <div className="flex items-center space-x-2">
                <div className="flex items-center text-green-500 font-medium px-4 py-2 bg-green-500/10 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 mr-2" /> Connected
                </div>
                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleDisconnect('github')} disabled={isPending} title="Disconnect GitHub">
                  <Unlink className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => mockSignIn('github')} disabled={isPending || !isGithubConfigured}>
                <LinkIcon className="w-4 h-4 mr-2" /> Connect GitHub
              </Button>
            )}
          </div>

          {/* LinkedIn Connection */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-card border border-border/50 rounded-xl gap-4">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${hasLinkedin ? 'bg-[#0077b5] text-white' : 'bg-muted text-muted-foreground'}`}>
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-base">LinkedIn</h4>
                <p className="text-sm text-muted-foreground">Used for publishing your daily proof of work.</p>
                {!isLinkedinConfigured && !hasLinkedin && (
                  <p className="text-xs text-destructive font-medium mt-1">Provider currently unavailable. Missing configuration.</p>
                )}
              </div>
            </div>
            {hasLinkedin ? (
              <div className="flex items-center space-x-2">
                <div className="flex items-center text-green-500 font-medium px-4 py-2 bg-green-500/10 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 mr-2" /> Connected
                </div>
                <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => handleDisconnect('linkedin')} disabled={isPending} title="Disconnect LinkedIn">
                  <Unlink className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => mockSignIn('linkedin')} disabled={isPending || !isLinkedinConfigured}>
                <LinkIcon className="w-4 h-4 mr-2" /> Connect LinkedIn
              </Button>
            )}
          </div>

        </CardContent>
      </Card>
    </div>
  );
}

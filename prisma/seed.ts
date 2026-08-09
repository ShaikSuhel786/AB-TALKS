import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database with new domain model...');

  // 1. Create Challenge
  const backendChallenge = await prisma.challenge.upsert({
    where: { id: 'backend-60-days' },
    update: {},
    create: {
      id: 'backend-60-days',
      name: 'Backend Engineering',
      description: 'Master backend engineering in 60 days.',
    }
  });

  console.log(`Created challenge: ${backendChallenge.name}`);

  // 2. Create Phases
  const phasesData = [
    { id: 'phase-1-foundations', name: 'Foundations', description: 'HTTP, REST, API design', order: 1 },
    { id: 'phase-2-core', name: 'Backend Core', description: 'Node.js, Express, DBs', order: 2 },
    { id: 'phase-3-prod', name: 'Production Backend', description: 'Auth, Validation, Testing', order: 3 },
    { id: 'phase-4-ship', name: 'Shipping', description: 'Docker, CI/CD, Deployment', order: 4 },
  ];

  for (const phase of phasesData) {
    await prisma.phase.upsert({
      where: { id: phase.id },
      update: {},
      create: {
        id: phase.id,
        challengeId: backendChallenge.id,
        name: phase.name,
        description: phase.description,
        order: phase.order,
      }
    });
  }

  // 3. Create Skills
  const skillsData = [
    { id: 'skill-http', name: 'HTTP', category: 'Networking' },
    { id: 'skill-rest', name: 'REST APIs', category: 'Architecture' },
    { id: 'skill-node', name: 'Node.js', category: 'Language' },
    { id: 'skill-express', name: 'Express', category: 'Framework' },
    { id: 'skill-auth', name: 'Authentication', category: 'Security' },
    { id: 'skill-jwt', name: 'JWT', category: 'Security' },
    { id: 'skill-testing', name: 'Testing', category: 'Quality' },
  ];

  for (const skill of skillsData) {
    await prisma.skill.upsert({
      where: { id: skill.id },
      update: {},
      create: {
        id: skill.id,
        name: skill.name,
        category: skill.category,
      }
    });
  }

  // 4. Create Challenge Days
  const challengeDaysData = [
    { dayNumber: 1, title: 'HTTP Basics', phaseId: 'phase-1-foundations', skills: ['skill-http'] },
    { dayNumber: 2, title: 'REST Principles', phaseId: 'phase-1-foundations', skills: ['skill-rest'] },
    { dayNumber: 3, title: 'API Design', phaseId: 'phase-1-foundations', skills: ['skill-rest'] },
    { dayNumber: 4, title: 'Node.js Intro', phaseId: 'phase-2-core', skills: ['skill-node'] },
    { dayNumber: 5, title: 'Event Loop', phaseId: 'phase-2-core', skills: ['skill-node'] },
    { dayNumber: 6, title: 'Express Setup', phaseId: 'phase-2-core', skills: ['skill-express'] },
    { dayNumber: 7, title: 'Routing', phaseId: 'phase-2-core', skills: ['skill-express'] },
    { dayNumber: 8, title: 'Middleware', phaseId: 'phase-2-core', skills: ['skill-express'] },
    { dayNumber: 9, title: 'Database Connectivity', phaseId: 'phase-2-core', skills: ['skill-node'] },
    { dayNumber: 10, title: 'CRUD Operations', phaseId: 'phase-2-core', skills: ['skill-rest'] },
    { dayNumber: 11, title: 'Auth Fundamentals', phaseId: 'phase-3-prod', skills: ['skill-auth'] },
    { dayNumber: 12, title: 'Implement JWT Authentication', phaseId: 'phase-3-prod', skills: ['skill-auth', 'skill-jwt'] },
    { dayNumber: 13, title: 'API Testing', phaseId: 'phase-3-prod', skills: ['skill-testing'] },
    { dayNumber: 14, title: 'Integration Tests', phaseId: 'phase-3-prod', skills: ['skill-testing'] },
    { dayNumber: 15, title: 'Error Handling', phaseId: 'phase-3-prod', skills: ['skill-node'] },
  ];

  // Fill up to 60 days
  for (let i = 16; i <= 60; i++) {
    challengeDaysData.push({
      dayNumber: i,
      title: `Advanced Backend Concepts - Day ${i}`,
      phaseId: i > 40 ? 'phase-4-ship' : 'phase-3-prod',
      skills: ['skill-node']
    });
  }

  for (const day of challengeDaysData) {
    const dayId = `day-${day.dayNumber}`;
    await prisma.challengeDay.upsert({
      where: { challengeId_dayNumber: { challengeId: backendChallenge.id, dayNumber: day.dayNumber } },
      update: {},
      create: {
        id: dayId,
        challengeId: backendChallenge.id,
        dayNumber: day.dayNumber,
        title: day.title,
        shortDescription: `Learn about ${day.title} and apply it.`,
        phaseId: day.phaseId,
        estimatedMinutes: 60,
        difficulty: 'intermediate',
        missionType: 'build',
        skills: {
          connect: day.skills.map(skillId => ({ id: skillId }))
        }
      }
    });
  }

  // 5. Create Test User
  const hashedPassword = await bcrypt.hash('password123', 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      name: 'Arjun Kumar',
      email: 'test@example.com',
      password: hashedPassword,
      currentChallengeId: backendChallenge.id,
      startedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000), // Started 11 days ago
      streakSavesUsed: 0,
      timezone: 'UTC'
    },
  });

  console.log('Created test user:', testUser.email);

  // 6. Create past Submissions for user (Days 1 to 11)
  for (let i = 1; i <= 11; i++) {
    await prisma.submission.upsert({
      where: {
        userId_challengeDayId: {
          userId: testUser.id,
          challengeDayId: `day-${i}`,
        }
      },
      update: {},
      create: {
        userId: testUser.id,
        challengeDayId: `day-${i}`,
        status: 'VERIFIED',
        submittedAt: new Date(Date.now() - (11 - i) * 24 * 60 * 60 * 1000),
        githubEvidence: {
          create: {
            repositoryOwner: 'arjun',
            repositoryName: '100daysofcode',
            commitSha: 'seed-commit-sha-' + i,
            commitUrl: 'https://github.com/arjun/100daysofcode/commit/seed-commit-sha-' + i,
            verificationStatus: 'VERIFIED',
          }
        },
        linkedinPublication: {
          create: {
            postDraftContent: 'Completed day ' + i + ' of my journey!',
            postUrl: 'https://linkedin.com/in/arjun/post/' + i,
            status: 'PUBLISHED',
          }
        },
      }
    });
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

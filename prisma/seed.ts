import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { tracksRecord } from '../src/lib/mockData';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create tracks and tasks
  for (const track of Object.values(tracksRecord)) {
    const createdTrack = await prisma.track.upsert({
      where: { id: track.id },
      update: {},
      create: {
        id: track.id,
        name: track.name,
        description: track.description,
      },
    });

    console.log(`Created track: ${createdTrack.name}`);

    // Create tasks for track
    for (const task of track.tasks) {
      await prisma.task.upsert({
        where: { id: (track.id === 'track-frontend' ? 1000 : track.id === 'track-backend' ? 2000 : 3000) + task.day },
        update: {},
        create: {
          id: (track.id === 'track-frontend' ? 1000 : track.id === 'track-backend' ? 2000 : 3000) + task.day,
          day: task.day,
          title: task.title,
          description: task.description,
          deliverable: task.deliverable,
          trackId: track.id,
        },
      });
    }
  }

  // Create a default test user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      name: 'Arjun Kumar',
      email: 'test@example.com',
      password: hashedPassword,
      currentTrackId: 'track-frontend',
      startedAt: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000), // Started 11 days ago
      streakSavesUsed: 0,
    },
  });

  console.log('Created test user:', testUser.email);

  // Create some mock submissions for the test user
  for (let i = 1; i <= 10; i++) {
    await prisma.submission.upsert({
      where: {
        userId_day: {
          userId: testUser.id,
          day: i,
        }
      },
      update: {},
      create: {
        day: i,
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
            postDraftContent: 'Completed day ' + i + ' of my 100 days of code journey!',
            postUrl: 'https://linkedin.com/in/arjun/post/' + i,
            status: 'PUBLISHED',
          }
        },
        submittedAt: new Date(Date.now() - (11 - i) * 24 * 60 * 60 * 1000),
        userId: testUser.id,
        taskId: 1000 + i, // Frontend track task ID
      }
    });
  }

  console.log('Created submissions for test user');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

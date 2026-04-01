/**
 * Seed script for VibeVerse database
 * Creates sample users, profiles, rooms, and sessions for testing
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Clear existing data (in order to respect foreign keys)
  console.log("🧹 Cleaning existing data...");
  await prisma.userAchievement.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.report.deleteMany();
  await prisma.message.deleteMany();
  await prisma.roomParticipant.deleteMany();
  await prisma.room.deleteMany();
  await prisma.moodHistory.deleteMany();
  await prisma.moodSession.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // Create test users
  console.log("👤 Creating users...");
  const user1 = await prisma.user.create({
    data: {
      email: "alex@vibeverse.app",
      name: "Alex Rivers",
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
      emailVerified: new Date(),
      profile: {
        create: {
          username: "alexrivers",
          bio: "Night owl 🦉 | Music lover | Always down for deep convos",
          personalityType: "introvert",
          musicPreferences: ["lofi", "ambient", "electronic"],
          baselineEnergy: 3,
          isAnonymous: false,
          level: 5,
          xp: 450,
          currentStreak: 7,
        },
      },
    },
    include: { profile: true },
  });

  const user2 = await prisma.user.create({
    data: {
      email: "jordan@vibeverse.app",
      name: "Jordan Lee",
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan",
      emailVerified: new Date(),
      profile: {
        create: {
          username: "jordanlee",
          bio: "Extrovert seeking connections | Hip-hop head | Motivational vibes only ✨",
          personalityType: "extrovert",
          musicPreferences: ["hiphop", "pop", "rnb"],
          baselineEnergy: 4,
          isAnonymous: false,
          level: 3,
          xp: 180,
          currentStreak: 3,
        },
      },
    },
    include: { profile: true },
  });

  const user3 = await prisma.user.create({
    data: {
      email: "sam@vibeverse.app",
      name: "Sam Chen",
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sam",
      emailVerified: new Date(),
      profile: {
        create: {
          username: "samchen",
          bio: "Storyteller | Ambivert | Classical music enthusiast 🎻",
          personalityType: "ambivert",
          musicPreferences: ["classical", "ambient", "lofi"],
          baselineEnergy: 2,
          isAnonymous: false,
          level: 8,
          xp: 820,
          currentStreak: 14,
        },
      },
    },
    include: { profile: true },
  });

  // Create follows
  console.log("🤝 Creating follows...");
  await prisma.follow.createMany({
    data: [
      { followerId: user1.id, followingId: user2.id },
      { followerId: user2.id, followingId: user1.id },
      { followerId: user1.id, followingId: user3.id },
      { followerId: user3.id, followingId: user2.id },
    ],
  });

  // Create mood sessions
  console.log("🎭 Creating mood sessions...");
  await prisma.moodSession.createMany({
    data: [
      {
        userId: user1.id,
        mood: "anxious",
        energyLevel: 2,
        title: "Calm the Storm",
        themeColor: "#6366f1",
        encouragementMessage: "You're doing better than you think. Take a deep breath.",
        aiIntro: "Let's create a peaceful space together. No rush, no pressure.",
        contentJson: {
          microInteraction: "Breathe with the waves",
          quoteCard: "Anxiety is just excitement without the breath - Fritz Perls",
        },
        completed: true,
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user2.id,
        mood: "motivated",
        energyLevel: 5,
        title: "Level Up Energy",
        themeColor: "#f59e0b",
        encouragementMessage: "You're on fire! Channel that energy into something amazing.",
        aiIntro: "Ready to crush your goals? Let's go!",
        contentJson: {
          microInteraction: "Power punch animation",
          quoteCard: "The only way to do great work is to love what you do - Steve Jobs",
        },
        completed: false,
      },
      {
        userId: user3.id,
        mood: "calm",
        energyLevel: 3,
        title: "Peaceful Reflections",
        themeColor: "#10b981",
        encouragementMessage: "This is your moment of peace. Enjoy the stillness.",
        aiIntro: "Welcome to your calm corner. What's bringing you peace today?",
        contentJson: {
          microInteraction: "Gentle ripple effect",
          quoteCard: "Peace comes from within. Do not seek it without - Buddha",
        },
        completed: true,
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  // Create mood history
  console.log("📊 Creating mood history...");
  const moods = ["calm", "anxious", "motivated", "happy", "lonely"];
  const timeOfDays = ["morning", "afternoon", "evening", "night"];
  
  for (let i = 0; i < 20; i++) {
    await prisma.moodHistory.create({
      data: {
        userId: [user1.id, user2.id, user3.id][Math.floor(Math.random() * 3)],
        mood: moods[Math.floor(Math.random() * moods.length)] as any,
        energyLevel: Math.floor(Math.random() * 5) + 1,
        timeOfDay: timeOfDays[Math.floor(Math.random() * 4)] as any,
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000),
      },
    });
  }

  // Create rooms
  console.log("🏠 Creating rooms...");
  const room1 = await prisma.room.create({
    data: {
      name: "Late Night Feels 💭",
      type: "vent",
      moodTag: "lonely",
      energyLevel: "low",
      aiTopic: "What's keeping you up tonight?",
      aiFollowUps: [
        "Have you tried talking to someone about this?",
        "What would help you feel less alone right now?",
        "What's one small step you could take tomorrow?",
      ],
      maxParticipants: 20,
      isActive: true,
      isPrivate: false,
      creatorId: user1.id,
      livekitRoomName: "vv-late-night-feels",
    },
  });

  const room2 = await prisma.room.create({
    data: {
      name: "Morning Motivation Station ⚡",
      type: "ai_dj",
      moodTag: "motivated",
      energyLevel: "high",
      aiTopic: "What's your big goal for today?",
      aiFollowUps: [
        "What's the first action step?",
        "What obstacles might get in your way?",
        "How will you celebrate when you achieve it?",
      ],
      maxParticipants: 50,
      isActive: true,
      isPrivate: false,
      creatorId: user2.id,
      livekitRoomName: "vv-morning-motivation",
    },
  });

  const room3 = await prisma.room.create({
    data: {
      name: "Calm Corner 🌊",
      type: "lofi_chill",
      moodTag: "calm",
      energyLevel: "low",
      aiTopic: "What's bringing you peace in this moment?",
      aiFollowUps: [
        "Can you describe that feeling?",
        "How can you carry this calm with you today?",
        "What helps you return to this peaceful state?",
      ],
      maxParticipants: 30,
      isActive: true,
      isPrivate: false,
      creatorId: user3.id,
      livekitRoomName: "vv-calm-corner",
    },
  });

  const room4 = await prisma.room.create({
    data: {
      name: "Story Circle 📖",
      type: "storytelling",
      moodTag: "happy",
      energyLevel: "medium",
      aiTopic: "Share a memory that still makes you smile",
      aiFollowUps: [
        "What made that moment so special?",
        "Who was there with you?",
        "How does this memory influence you today?",
      ],
      maxParticipants: 15,
      isActive: true,
      isPrivate: false,
      creatorId: user1.id,
      livekitRoomName: "vv-story-circle",
    },
  });

  // Create room participants
  console.log("👥 Adding room participants...");
  await prisma.roomParticipant.createMany({
    data: [
      {
        roomId: room1.id,
        userId: user1.id,
        displayName: "Alex Rivers",
        isAnonymous: false,
      },
      {
        roomId: room1.id,
        userId: user2.id,
        displayName: "Jordan Lee",
        isAnonymous: false,
      },
      {
        roomId: room2.id,
        userId: user2.id,
        displayName: "Jordan Lee",
        isAnonymous: false,
      },
      {
        roomId: room2.id,
        userId: user3.id,
        displayName: "Sam Chen",
        isAnonymous: false,
      },
      {
        roomId: room3.id,
        userId: user3.id,
        displayName: "Sam Chen",
        isAnonymous: false,
      },
      {
        roomId: room4.id,
        userId: user1.id,
        displayName: "Alex Rivers",
        isAnonymous: false,
      },
    ],
  });

  // Create messages
  console.log("💬 Creating messages...");
  await prisma.message.createMany({
    data: [
      {
        roomId: room1.id,
        userId: user1.id,
        displayName: "Alex Rivers",
        content: "Anyone else feel like the world is quieter at 2am?",
        isAnonymous: false,
        createdAt: new Date(Date.now() - 10 * 60 * 1000),
      },
      {
        roomId: room1.id,
        userId: user2.id,
        displayName: "Jordan Lee",
        content: "Totally. It's like everything slows down and you can finally hear yourself think.",
        isAnonymous: false,
        createdAt: new Date(Date.now() - 8 * 60 * 1000),
      },
      {
        roomId: room2.id,
        userId: user2.id,
        displayName: "Jordan Lee",
        content: "Let's gooo! Today I'm finishing that project I've been putting off 💪",
        isAnonymous: false,
        createdAt: new Date(Date.now() - 15 * 60 * 1000),
      },
      {
        roomId: room2.id,
        userId: user3.id,
        displayName: "Sam Chen",
        content: "Love the energy! I'm working on my creative writing today",
        isAnonymous: false,
        createdAt: new Date(Date.now() - 12 * 60 * 1000),
      },
    ],
  });

  // Create achievements
  console.log("🏆 Creating achievements...");
  await prisma.achievement.createMany({
    data: [
      {
        type: "first_session",
        name: "First Steps",
        description: "Completed your first mood session",
        iconEmoji: "🌟",
        xpReward: 50,
      },
      {
        type: "session_streak_3",
        name: "Getting Consistent",
        description: "Completed 3 sessions in a row",
        iconEmoji: "🔥",
        xpReward: 100,
      },
      {
        type: "session_streak_7",
        name: "Week Warrior",
        description: "Completed 7 sessions in a row",
        iconEmoji: "⚡",
        xpReward: 250,
      },
      {
        type: "first_room",
        name: "Room Pioneer",
        description: "Created your first room",
        iconEmoji: "🏠",
        xpReward: 75,
      },
      {
        type: "community_pillar",
        name: "Community Pillar",
        description: "Active community member",
        iconEmoji: "❤️",
        xpReward: 150,
      },
    ],
  });

  // Award achievements to users
  console.log("🎖️ Awarding achievements...");
  const achievementRecords = await prisma.achievement.findMany();
  await prisma.userAchievement.createMany({
    data: [
      {
        userId: user1.id,
        achievementId: achievementRecords[0].id,
        unlockedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user1.id,
        achievementId: achievementRecords[1].id,
        unlockedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user1.id,
        achievementId: achievementRecords[2].id,
        unlockedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user2.id,
        achievementId: achievementRecords[0].id,
        unlockedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user3.id,
        achievementId: achievementRecords[0].id,
        unlockedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
      {
        userId: user3.id,
        achievementId: achievementRecords[3].id,
        unlockedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  console.log("✅ Seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log("  - 3 users created");
  console.log("  - 3 profiles created");
  console.log("  - 3 mood sessions created");
  console.log("  - 20 mood history entries created");
  console.log("  - 4 rooms created");
  console.log("  - 6 room participants added");
  console.log("  - 4 messages created");
  console.log("  - 5 achievements created");
  console.log("  - 6 user achievements awarded");
  console.log("\n🔑 Test credentials:");
  console.log("  - alex@vibeverse.app (Alex Rivers)");
  console.log("  - jordan@vibeverse.app (Jordan Lee)");
  console.log("  - sam@vibeverse.app (Sam Chen)");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

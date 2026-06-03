import { PrismaClient, PostCategory, GroupMemberRole } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  await prisma.notification.deleteMany()
  await prisma.like.deleteMany()
  await prisma.share.deleteMany()
  await prisma.comment.deleteMany()
  await prisma.groupMember.deleteMany()
  await prisma.group.deleteMany()
  await prisma.post.deleteMany()
  await prisma.user.deleteMany()

  const passwordHash = await bcrypt.hash('password123', 10)

  const [alice, bob, carol] = await Promise.all([
    prisma.user.create({
      data: {
        email: 'alice@example.com',
        passwordHash,
        name: 'Alice Silva',
        username: 'alice',
        bio: 'Entrepreneur and software developer',
        skills: ['TypeScript', 'React', 'Node.js'],
        interests: ['startups', 'fintech', 'AI'],
      },
    }),
    prisma.user.create({
      data: {
        email: 'bob@example.com',
        passwordHash,
        name: 'Bob Santos',
        username: 'bob',
        bio: 'Product designer with 5 years of experience',
        skills: ['Figma', 'UX', 'Design Systems'],
        interests: ['design', 'healthcare', 'education'],
      },
    }),
    prisma.user.create({
      data: {
        email: 'carol@example.com',
        passwordHash,
        name: 'Carol Oliveira',
        username: 'carol',
        bio: 'Full-stack developer passionate about sustainable tech',
        skills: ['Python', 'Django', 'AWS'],
        interests: ['sustainability', 'climate', 'greentech'],
      },
    }),
  ])

  console.log('Created users:', alice.username, bob.username, carol.username)

  const post1 = await prisma.post.create({
    data: {
      userId: alice.id,
      title: 'AI-powered financial advisor for young adults',
      description:
        'A mobile app that uses AI to help young people manage their finances, create budgets, and invest wisely.',
      problem: 'Young adults lack accessible, personalized financial advice and often make poor financial decisions.',
      targetAudience: 'Millennials and Gen Z, ages 18-35',
      category: PostCategory.FINANCAS,
      profilesNeeded: ['Mobile Developer', 'AI Engineer', 'Financial Advisor'],
    },
  })

  const post2 = await prisma.post.create({
    data: {
      userId: bob.id,
      title: 'Sustainable marketplace for local farmers',
      description:
        'Connecting local organic farmers directly with urban consumers, reducing food waste and carbon footprint.',
      problem:
        'Local farmers struggle to reach urban markets while consumers want fresher, more sustainable food options.',
      targetAudience: 'Urban consumers aged 25-50 who care about sustainability',
      category: PostCategory.SUSTENTABILIDADE,
      profilesNeeded: ['Backend Developer', 'Marketing Specialist', 'Logistics Expert'],
    },
  })

  const post3 = await prisma.post.create({
    data: {
      userId: carol.id,
      title: 'Adaptive learning platform for STEM education',
      description:
        'An adaptive e-learning platform that personalizes STEM education for K-12 students using ML algorithms.',
      problem:
        'One-size-fits-all education fails many students, especially in STEM subjects where learning pace varies greatly.',
      targetAudience: 'K-12 students and their teachers across Brazil',
      category: PostCategory.EDUCACAO,
      profilesNeeded: ['EdTech Developer', 'UX Designer', 'Pedagogy Expert'],
    },
  })

  console.log('Created posts:', post1.title, post2.title, post3.title)

  const [group1, group2, group3] = await Promise.all([
    prisma.group.create({
      data: {
        postId: post1.id,
        name: post1.title,
        description: post1.description,
        createdBy: alice.id,
      },
    }),
    prisma.group.create({
      data: {
        postId: post2.id,
        name: post2.title,
        description: post2.description,
        createdBy: bob.id,
      },
    }),
    prisma.group.create({
      data: {
        postId: post3.id,
        name: post3.title,
        description: post3.description,
        createdBy: carol.id,
      },
    }),
  ])

  await Promise.all([
    prisma.groupMember.create({
      data: { groupId: group1.id, userId: alice.id, role: GroupMemberRole.OWNER },
    }),
    prisma.groupMember.create({
      data: { groupId: group1.id, userId: bob.id, role: GroupMemberRole.MEMBER },
    }),
    prisma.groupMember.create({
      data: { groupId: group2.id, userId: bob.id, role: GroupMemberRole.OWNER },
    }),
    prisma.groupMember.create({
      data: { groupId: group2.id, userId: carol.id, role: GroupMemberRole.MEMBER },
    }),
    prisma.groupMember.create({
      data: { groupId: group3.id, userId: carol.id, role: GroupMemberRole.OWNER },
    }),
    prisma.groupMember.create({
      data: { groupId: group3.id, userId: alice.id, role: GroupMemberRole.MEMBER },
    }),
  ])

  console.log('Created groups and members')

  await Promise.all([
    prisma.comment.create({
      data: {
        postId: post1.id,
        userId: bob.id,
        content: 'This is a great idea! I would love to contribute as a designer.',
      },
    }),
    prisma.comment.create({
      data: {
        postId: post2.id,
        userId: alice.id,
        content: 'I know some great local farmers who would be interested in this platform.',
      },
    }),
    prisma.comment.create({
      data: {
        groupId: group3.id,
        userId: alice.id,
        content: 'Welcome to the group! Let us discuss how we can build this together.',
      },
    }),
  ])

  await Promise.all([
    prisma.post.update({ where: { id: post1.id }, data: { commentsCount: 1 } }),
    prisma.post.update({ where: { id: post2.id }, data: { commentsCount: 1 } }),
  ])

  await Promise.all([
    prisma.like.create({ data: { postId: post1.id, userId: bob.id } }),
    prisma.like.create({ data: { postId: post1.id, userId: carol.id } }),
    prisma.like.create({ data: { postId: post2.id, userId: alice.id } }),
  ])

  await Promise.all([
    prisma.post.update({ where: { id: post1.id }, data: { likesCount: 2 } }),
    prisma.post.update({ where: { id: post2.id }, data: { likesCount: 1 } }),
  ])

  console.log('Seed completed successfully!')
}

main()
  .catch((err) => {
    console.error('Seed failed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

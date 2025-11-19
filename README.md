# DevQuest - Gamified Project Management Platform

A full-stack gamified project management platform built with Next.js 14, featuring Kanban boards, XP system, badges, leaderboards, and real-time collaboration.

## Features

- **Role-Based Access**: Client, Project Manager, and Developer roles with specific permissions
- **Kanban Boards**: Drag-and-drop task management with customizable columns
- **Gamification System**:
  - XP points for completing tasks
  - Level progression
  - Achievement badges
  - Global leaderboard
  - Daily/weekly quests
  - Streak bonuses
- **Real-time Updates**: Socket.IO for live notifications
- **AI Task Generator**: Heuristic-based task suggestions (no LLM required)
- **Team Collaboration**: Project members, task assignments, comments

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **State**: Zustand
- **Drag & Drop**: @dnd-kit
- **Backend**: Next.js API Routes
- **Auth**: NextAuth.js (Credentials Provider)
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **ORM**: Prisma
- **Validation**: Zod
- **Real-time**: Socket.IO

## Prerequisites

- Node.js 18+
- npm or yarn

## Quick Start

### 1. Clone and Install

```bash
cd DevQuest
npm install
```

### 2. Environment Setup

The project includes a pre-configured `.env.local` for local development:

```bash
# Already configured in .env.local:
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="devquest-local-secret-key-32chars!"
JWT_SECRET="devquest-jwt-secret-key-32chars!!"
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database (creates SQLite file)
npm run db:push

# Seed with demo data
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Accounts

After seeding, use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Client | client@devquest.local | Password123 |
| Project Manager | pm@devquest.local | Password123 |
| Developer | dev1@devquest.local | Password123 |
| Developer | dev2@devquest.local | Password123 |

## Project Structure

```
DevQuest/
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed data
├── src/
│   ├── app/             # Next.js App Router
│   │   ├── (auth)/      # Auth pages (login, register)
│   │   ├── (dashboard)/ # Protected dashboard routes
│   │   └── api/         # API routes
│   ├── components/      # React components
│   ├── lib/             # Utilities, constants, validations
│   ├── services/        # Business logic (XP, badges, quests)
│   ├── types/           # TypeScript types
│   └── middleware.ts    # Auth middleware
└── public/              # Static assets
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/[...nextauth]` - NextAuth handlers

### Users
- `GET /api/users` - List users
- `GET /api/users/[id]` - Get user profile

### Projects
- `GET /api/projects` - List user's projects
- `POST /api/projects` - Create project
- `GET /api/projects/[id]` - Get project details
- `PUT /api/projects/[id]` - Update project
- `DELETE /api/projects/[id]` - Delete project
- `POST /api/projects/[id]/members` - Add member

### Tasks
- `GET /api/tasks` - List tasks
- `POST /api/tasks` - Create task
- `GET /api/tasks/[id]` - Get task
- `PUT /api/tasks/[id]` - Update task
- `PATCH /api/tasks/[id]/status` - Update status (with XP)
- `DELETE /api/tasks/[id]` - Delete task

### Gamification
- `GET /api/leaderboard` - Get leaderboard
- `GET /api/badges` - Get all badges
- `GET /api/quests` - Get active quests

### AI
- `POST /api/ai/generate-tasks` - Generate task suggestions

## Gamification System

### XP Values
- Task completion: 10 XP (base)
- High priority: 15 XP
- Urgent priority: 25 XP
- Early completion bonus: +5 XP
- Streak bonus: +10 XP/day

### Level Thresholds
- Level 1: 0 XP
- Level 5: 1,000 XP
- Level 10: 7,500 XP
- Level 15: 25,000 XP
- Level 20: 60,000 XP

### Badge Categories
- **Tasks**: First Blood, Task Master, Centurion
- **Streaks**: On Fire, Unstoppable, Legendary
- **Speed**: Speed Demon, Early Bird
- **Collaboration**: Team Player, Mentor

## Task Workflow

Valid status transitions:
- `TODO` → `IN_PROGRESS`
- `IN_PROGRESS` → `TODO`, `REVIEW`
- `REVIEW` → `IN_PROGRESS`, `DONE`
- `DONE` → `REVIEW`

## Role Permissions

| Permission | Client | PM | Developer |
|------------|--------|-----|-----------|
| Create Projects | Yes | Yes | No |
| Delete Projects | Yes | No | No |
| Manage Members | Yes | Yes | No |
| Create Tasks | Yes | Yes | No |
| Assign Tasks | Yes | Yes | No |

## Development Commands

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema to database
npm run db:migrate   # Run migrations
npm run db:seed      # Seed demo data
npm run db:studio    # Open Prisma Studio
npm run db:reset     # Reset database
```

## Optional: PostgreSQL for Production

1. Install PostgreSQL locally or use Docker:
```bash
docker run --name devquest-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=devquest -p 5432:5432 -d postgres
```

2. Update `.env.local`:
```bash
DATABASE_URL="postgresql://postgres:password@localhost:5432/devquest"
```

3. Update `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"  // Change from "sqlite"
  url      = env("DATABASE_URL")
}
```

4. Run migrations:
```bash
npm run db:migrate
```

## Optional: Local AI with Ollama

For AI-powered task generation (instead of heuristics):

1. Install [Ollama](https://ollama.ai)
2. Pull a model: `ollama pull llama2` or `ollama pull mistral`
3. Uncomment the `generateWithOllama` method in `src/services/ai-generator.service.ts`

## Troubleshooting

### Database Issues
```bash
# Reset everything
rm prisma/dev.db
npm run db:push
npm run db:seed
```

### Prisma Client Issues
```bash
npm run db:generate
```

### Auth Issues
- Ensure `NEXTAUTH_SECRET` is set
- Clear browser cookies
- Check `NEXTAUTH_URL` matches your dev server

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

Built with Next.js, Prisma, and Tailwind CSS. 100% local, no paid services required.

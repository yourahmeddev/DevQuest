import Link from 'next/link';
import { Trophy, Target, Users, Zap, ChevronRight, Star } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">DevQuest</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Star className="w-4 h-4" />
            Level up your productivity
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            Project Management
            <br />
            <span className="text-primary">Reimagined</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Turn your tasks into quests. Earn XP, unlock badges, and climb the leaderboard.
            DevQuest makes project management engaging and fun.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/register"
              className="bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              Start Your Quest
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="bg-secondary text-secondary-foreground px-6 py-3 rounded-lg font-medium hover:bg-secondary/80 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-24">
          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Kanban Boards</h3>
            <p className="text-muted-foreground">
              Drag and drop tasks across customizable columns. Visualize your workflow
              and track progress in real-time.
            </p>
          </div>

          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Trophy className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Gamification</h3>
            <p className="text-muted-foreground">
              Earn XP for completing tasks, unlock achievement badges, and compete
              on the global leaderboard.
            </p>
          </div>

          <div className="bg-card p-6 rounded-xl border shadow-sm">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Team Collaboration</h3>
            <p className="text-muted-foreground">
              Invite team members, assign tasks, and collaborate with real-time
              updates and in-app messaging.
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-24 text-center">
          <h2 className="text-2xl font-bold mb-8">Why Teams Love DevQuest</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="text-4xl font-bold text-primary">50%</div>
              <div className="text-sm text-muted-foreground mt-1">
                Increase in task completion
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary">3x</div>
              <div className="text-sm text-muted-foreground mt-1">
                More team engagement
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary">100+</div>
              <div className="text-sm text-muted-foreground mt-1">
                Badges to unlock
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary">Free</div>
              <div className="text-sm text-muted-foreground mt-1">
                Self-hosted forever
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-20 border-t">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            <span>DevQuest</span>
          </div>
          <div>Open source • Self-hosted • Free forever</div>
        </div>
      </footer>
    </div>
  );
}

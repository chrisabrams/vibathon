import { createFileRoute } from '@tanstack/react-router';
import { Rocket, Zap, Code2, Users } from 'lucide-react';

export const Route = createFileRoute('/')({
  component: HomePage,
});

function HomePage() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="text-center space-y-4 py-12">
        <h1 className="text-5xl font-bold tracking-tight">
          Welcome to <span className="text-primary">Vibathon</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your hackathon starter kit for the Science + Civ hackathon.
          Built for AI-assisted "vibe coding" with Claude Code, Codex, and more.
        </p>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <FeatureCard
          icon={<Rocket className="h-8 w-8" />}
          title="Ready to Build"
          description="Full stack TypeScript with tRPC, React, and more. Just start coding."
        />
        <FeatureCard
          icon={<Zap className="h-8 w-8" />}
          title="AI-Optimized"
          description="Pre-configured AI assistant prompts for planning and building."
        />
        <FeatureCard
          icon={<Code2 className="h-8 w-8" />}
          title="Modern Stack"
          description="TanStack Router, Form, Query + Zustand + ShadCN + Tailwind."
        />
        <FeatureCard
          icon={<Users className="h-8 w-8" />}
          title="Team Ready"
          description="Clear patterns and structure for collaborative development."
        />
      </section>

      {/* Quick Start */}
      <section className="bg-card rounded-lg border p-8 space-y-4">
        <h2 className="text-2xl font-bold">Quick Start</h2>
        <div className="space-y-2 font-mono text-sm bg-muted p-4 rounded-md">
          <p className="text-muted-foreground"># Start building with AI agents</p>
          <p><span className="text-primary">vibe-plan</span> - Help me plan my hackathon project</p>
          <p><span className="text-primary">vibe-build</span> - Add a new feature to my app</p>
        </div>
        <p className="text-muted-foreground">
          Check out the <code className="bg-muted px-1 rounded">/example</code> page for 11 interactive examples including:
          Todo CRUD, Forms, Search, Data Tables, Theme Toggle, Notifications, and more.
        </p>
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-card rounded-lg border p-6 space-y-3">
      <div className="text-primary">{icon}</div>
      <h3 className="font-semibold text-lg">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}

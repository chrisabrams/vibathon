import { createFileRoute } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { ChevronRight, Copy, Check, ExternalLink } from 'lucide-react';
import { Button } from '@/client/components/ui/button';

export const Route = createFileRoute('/docs/')({
  component: DocsPage,
});

interface TocItem {
  id: string;
  title: string;
  level: number;
}

const tableOfContents: TocItem[] = [
  { id: 'getting-started', title: 'Getting Started', level: 1 },
  { id: 'prerequisites', title: 'Prerequisites', level: 2 },
  { id: 'installation', title: 'Installation', level: 2 },
  { id: 'running-locally', title: 'Running Locally', level: 2 },
  { id: 'project-structure', title: 'Project Structure', level: 1 },
  { id: 'key-directories', title: 'Key Directories', level: 2 },
  { id: 'tech-stack', title: 'Tech Stack', level: 2 },
  { id: 'configuration', title: 'Configuration', level: 1 },
  { id: 'environment-variables', title: 'Environment Variables', level: 2 },
  { id: 'openrouter-setup', title: 'OpenRouter (AI)', level: 2 },
  { id: 'supabase-setup', title: 'Supabase (Database)', level: 2 },
  { id: 'examples-overview', title: 'Examples Overview', level: 1 },
  { id: 'ai-chat', title: 'AI & Chat', level: 2 },
  { id: 'data-supabase', title: 'Data (Supabase)', level: 2 },
  { id: 'ui-patterns', title: 'UI Patterns', level: 2 },
  { id: 'customization', title: 'Customization', level: 1 },
  { id: 'adding-routes', title: 'Adding Routes', level: 2 },
  { id: 'styling', title: 'Styling', level: 2 },
  { id: 'adding-examples', title: 'Adding Examples', level: 2 },
  { id: 'deployment', title: 'Deployment', level: 1 },
  { id: 'build', title: 'Building for Production', level: 2 },
  { id: 'deploy-vercel', title: 'Deploy to Vercel', level: 2 },
  { id: 'deploy-other', title: 'Other Platforms', level: 2 },
];

function CodeBlock({ code, language = 'bash' }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <pre className={`bg-muted p-4 rounded-lg overflow-x-auto text-sm language-${language}`}>
        <code>{code}</code>
      </pre>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={copyCode}
      >
        {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
      </Button>
    </div>
  );
}

function DocsPage() {
  const [activeSection, setActiveSection] = useState('getting-started');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-100px 0px -80% 0px' }
    );

    tableOfContents.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex gap-8">
      {/* Sidebar Table of Contents */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-8">
          <h3 className="font-semibold mb-4">On This Page</h3>
          <nav className="space-y-1">
            {tableOfContents.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`
                  block w-full text-left text-sm py-1 transition-colors
                  ${item.level === 2 ? 'pl-4' : ''}
                  ${activeSection === item.id
                    ? 'text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground'}
                `}
              >
                {item.level === 2 && <ChevronRight className="inline h-3 w-3 mr-1" />}
                {item.title}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 max-w-3xl">
        <div className="space-y-12">
          {/* Header */}
          <div>
            <h1 className="text-4xl font-bold mb-4">Documentation</h1>
            <p className="text-lg text-muted-foreground">
              Everything you need to build your hackathon project with Vibathon.
            </p>
          </div>

          {/* Getting Started */}
          <section id="getting-started" className="scroll-mt-8">
            <h2 className="text-2xl font-bold mb-4 pb-2 border-b">Getting Started</h2>
            <p className="text-muted-foreground mb-6">
              Vibathon is a full-stack starter kit designed for rapid prototyping at hackathons.
              It comes pre-configured with AI integrations, database connectivity, and dozens of
              example patterns you can copy and customize.
            </p>

            <div id="prerequisites" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Prerequisites</h3>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>Node.js 18+ installed</li>
                <li>npm or yarn package manager</li>
                <li>Git for version control</li>
                <li>(Optional) OpenRouter API key for AI features</li>
                <li>(Optional) Supabase project for database features</li>
              </ul>
            </div>

            <div id="installation" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Installation</h3>
              <p className="text-muted-foreground mb-4">
                Clone the repository and install dependencies:
              </p>
              <CodeBlock code={`git clone https://github.com/your-username/vibathon.git
cd vibathon
npm install`} />
            </div>

            <div id="running-locally" className="scroll-mt-8">
              <h3 className="text-lg font-semibold mb-3">Running Locally</h3>
              <p className="text-muted-foreground mb-4">
                Start the development server:
              </p>
              <CodeBlock code="npm run dev" />
              <p className="text-muted-foreground mt-4">
                Open <code className="bg-muted px-1.5 py-0.5 rounded">http://localhost:5173</code> in your browser.
              </p>
            </div>
          </section>

          {/* Project Structure */}
          <section id="project-structure" className="scroll-mt-8">
            <h2 className="text-2xl font-bold mb-4 pb-2 border-b">Project Structure</h2>

            <div id="key-directories" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Key Directories</h3>
              <CodeBlock language="text" code={`vibathon/
├── src/
│   ├── client/              # Frontend React app
│   │   ├── components/      # UI components
│   │   │   ├── ui/          # shadcn/ui components
│   │   │   └── features/    # Feature-specific components
│   │   ├── routes/          # TanStack Router pages
│   │   ├── lib/             # Utilities (Supabase, etc.)
│   │   └── stores/          # Zustand state stores
│   │
│   └── server/              # Backend Hono server
│       ├── routers/         # tRPC routers
│       └── index.ts         # Server entry point
│
├── public/                  # Static assets
└── .env                     # Environment variables`} />
            </div>

            <div id="tech-stack" className="scroll-mt-8">
              <h3 className="text-lg font-semibold mb-3">Tech Stack</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Frontend</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>React 18 with TypeScript</li>
                    <li>TanStack Router (file-based routing)</li>
                    <li>TanStack Query (data fetching)</li>
                    <li>Tailwind CSS + shadcn/ui</li>
                    <li>Zustand (state management)</li>
                  </ul>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Backend</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Hono (fast web framework)</li>
                    <li>tRPC (type-safe APIs)</li>
                    <li>Supabase (database & auth)</li>
                    <li>OpenRouter (AI models)</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Configuration */}
          <section id="configuration" className="scroll-mt-8">
            <h2 className="text-2xl font-bold mb-4 pb-2 border-b">Configuration</h2>

            <div id="environment-variables" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Environment Variables</h3>
              <p className="text-muted-foreground mb-4">
                Copy the example environment file and fill in your values:
              </p>
              <CodeBlock code={`cp .env.example .env`} />
              <p className="text-muted-foreground mt-4 mb-4">
                Required variables:
              </p>
              <CodeBlock language="env" code={`# AI (OpenRouter)
OPENROUTER_API_KEY=sk-or-...

# Database (Supabase)
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...`} />
            </div>

            <div id="openrouter-setup" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">OpenRouter (AI)</h3>
              <p className="text-muted-foreground mb-4">
                OpenRouter provides access to many AI models through a single API:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-muted-foreground mb-4">
                <li>Sign up at <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">openrouter.ai <ExternalLink className="h-3 w-3" /></a></li>
                <li>Create an API key in your dashboard</li>
                <li>Add it to your <code className="bg-muted px-1.5 py-0.5 rounded">.env</code> file</li>
              </ol>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm">
                  <strong>Tip:</strong> OpenRouter offers free credits for new users and has many free models
                  available for testing.
                </p>
              </div>
            </div>

            <div id="supabase-setup" className="scroll-mt-8">
              <h3 className="text-lg font-semibold mb-3">Supabase (Database)</h3>
              <p className="text-muted-foreground mb-4">
                Supabase provides a PostgreSQL database with real-time subscriptions and authentication:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-muted-foreground mb-4">
                <li>Create a project at <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">supabase.com <ExternalLink className="h-3 w-3" /></a></li>
                <li>Go to Settings → API to find your URL and anon key</li>
                <li>Add them to your <code className="bg-muted px-1.5 py-0.5 rounded">.env</code> file</li>
              </ol>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm">
                  <strong>Note:</strong> Many examples work in "demo mode" without Supabase configured,
                  using local state instead.
                </p>
              </div>
            </div>
          </section>

          {/* Examples Overview */}
          <section id="examples-overview" className="scroll-mt-8">
            <h2 className="text-2xl font-bold mb-4 pb-2 border-b">Examples Overview</h2>
            <p className="text-muted-foreground mb-6">
              Vibathon includes 50+ example patterns organized into categories. Each example shows
              both a working demo and the code pattern you can copy.
            </p>

            <div id="ai-chat" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">AI & Chat</h3>
              <p className="text-muted-foreground mb-4">
                Build conversational AI features with OpenRouter:
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li><strong>Chat</strong> - Basic chat interface with any LLM</li>
                <li><strong>Streaming</strong> - Real-time token streaming</li>
                <li><strong>Summarizer</strong> - Condense long text</li>
                <li><strong>Translator</strong> - Multi-language translation</li>
                <li><strong>Vision</strong> - Analyze images with AI</li>
              </ul>
            </div>

            <div id="data-supabase" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Data (Supabase)</h3>
              <p className="text-muted-foreground mb-4">
                Persist and sync data with Supabase:
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li><strong>CRUD</strong> - Create, read, update, delete operations</li>
                <li><strong>Realtime</strong> - Live data subscriptions</li>
                <li><strong>Auth</strong> - User authentication flows</li>
                <li><strong>Storage</strong> - File uploads and management</li>
                <li><strong>Search</strong> - Full-text search with Postgres</li>
              </ul>
            </div>

            <div id="ui-patterns" className="scroll-mt-8">
              <h3 className="text-lg font-semibold mb-3">UI Patterns</h3>
              <p className="text-muted-foreground mb-4">
                Common interface patterns ready to use:
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li><strong>Forms</strong> - Multi-step wizards, validation, autosave</li>
                <li><strong>Tables</strong> - Sorting, filtering, pagination</li>
                <li><strong>Charts</strong> - Line, bar, pie, area charts with Recharts</li>
                <li><strong>Maps</strong> - Interactive maps with Leaflet</li>
                <li><strong>Social</strong> - Sharing, reactions, comments</li>
              </ul>
            </div>
          </section>

          {/* Customization */}
          <section id="customization" className="scroll-mt-8">
            <h2 className="text-2xl font-bold mb-4 pb-2 border-b">Customization</h2>

            <div id="adding-routes" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Adding Routes</h3>
              <p className="text-muted-foreground mb-4">
                TanStack Router uses file-based routing. Create a new file in <code className="bg-muted px-1.5 py-0.5 rounded">src/client/routes/</code>:
              </p>
              <CodeBlock language="typescript" code={`// src/client/routes/my-page.tsx
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/my-page')({
  component: MyPage,
});

function MyPage() {
  return (
    <div>
      <h1>My New Page</h1>
    </div>
  );
}`} />
            </div>

            <div id="styling" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Styling</h3>
              <p className="text-muted-foreground mb-4">
                The project uses Tailwind CSS with CSS variables for theming. Modify colors in <code className="bg-muted px-1.5 py-0.5 rounded">src/client/index.css</code>:
              </p>
              <CodeBlock language="css" code={`:root {
  --primary: 222.2 47.4% 11.2%;
  --primary-foreground: 210 40% 98%;
  /* ... other variables */
}

.dark {
  --primary: 210 40% 98%;
  --primary-foreground: 222.2 47.4% 11.2%;
}`} />
            </div>

            <div id="adding-examples" className="scroll-mt-8">
              <h3 className="text-lg font-semibold mb-3">Adding Examples</h3>
              <p className="text-muted-foreground mb-4">
                To add a new example to the examples page:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                <li>Create your component in <code className="bg-muted px-1.5 py-0.5 rounded">src/client/components/features/examples/</code></li>
                <li>Import it in <code className="bg-muted px-1.5 py-0.5 rounded">src/client/routes/example.$exampleId.tsx</code></li>
                <li>Add it to the <code className="bg-muted px-1.5 py-0.5 rounded">exampleComponents</code> map</li>
                <li>Add the listing in <code className="bg-muted px-1.5 py-0.5 rounded">src/client/routes/example.index.tsx</code></li>
              </ol>
            </div>
          </section>

          {/* Deployment */}
          <section id="deployment" className="scroll-mt-8">
            <h2 className="text-2xl font-bold mb-4 pb-2 border-b">Deployment</h2>

            <div id="build" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Building for Production</h3>
              <p className="text-muted-foreground mb-4">
                Create an optimized production build:
              </p>
              <CodeBlock code={`npm run build`} />
              <p className="text-muted-foreground mt-4">
                This outputs to the <code className="bg-muted px-1.5 py-0.5 rounded">dist/</code> folder.
              </p>
            </div>

            <div id="deploy-vercel" className="scroll-mt-8 mb-8">
              <h3 className="text-lg font-semibold mb-3">Deploy to Vercel</h3>
              <p className="text-muted-foreground mb-4">
                The easiest way to deploy:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-muted-foreground mb-4">
                <li>Push your code to GitHub</li>
                <li>Import the repo at <a href="https://vercel.com/new" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">vercel.com/new <ExternalLink className="h-3 w-3" /></a></li>
                <li>Add your environment variables</li>
                <li>Deploy!</li>
              </ol>
              <div className="p-4 bg-muted/50 rounded-lg">
                <p className="text-sm">
                  <strong>Framework Preset:</strong> Vite should be auto-detected. If not, select it manually.
                </p>
              </div>
            </div>

            <div id="deploy-other" className="scroll-mt-8">
              <h3 className="text-lg font-semibold mb-3">Other Platforms</h3>
              <p className="text-muted-foreground mb-4">
                You can deploy to any platform that supports Node.js:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li><strong>Netlify</strong> - Similar to Vercel, auto-detects Vite</li>
                <li><strong>Railway</strong> - Great for full-stack apps</li>
                <li><strong>Render</strong> - Free tier available</li>
                <li><strong>Fly.io</strong> - Edge deployment</li>
              </ul>
            </div>
          </section>

          {/* Footer */}
          <div className="pt-8 border-t">
            <p className="text-muted-foreground text-sm">
              Need help? Check out the{' '}
              <a href="/example" className="text-primary hover:underline">
                examples
              </a>{' '}
              or open an issue on GitHub.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile TOC */}
      <div className="lg:hidden fixed bottom-4 right-4">
        <details className="bg-background border rounded-lg shadow-lg">
          <summary className="p-3 cursor-pointer font-medium">Table of Contents</summary>
          <nav className="p-3 pt-0 max-h-64 overflow-y-auto">
            {tableOfContents.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  scrollToSection(item.id);
                  (document.activeElement as HTMLElement)?.blur();
                }}
                className={`
                  block w-full text-left text-sm py-1
                  ${item.level === 2 ? 'pl-4' : ''}
                  ${activeSection === item.id
                    ? 'text-primary font-medium'
                    : 'text-muted-foreground'}
                `}
              >
                {item.title}
              </button>
            ))}
          </nav>
        </details>
      </div>
    </div>
  );
}

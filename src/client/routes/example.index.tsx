import { createFileRoute, Link } from '@tanstack/react-router';
import {
  MessageSquare,
  Image,
  Upload,
  Eye,
  Users,
  Wand2,
  BookOpen,
  ListTodo,
  Table,
  Search,
  FormInput,
  Moon,
  Bell,
  Zap,
  Calculator,
  Timer,
  Keyboard,
  Radio,
  FileText,
  PenLine,
  Languages,
  Heart,
  Database,
  RefreshCw,
  Shield,
  HardDrive,
  Filter,
  Mic,
  Volume2,
  SlidersHorizontal,
  Gamepad2,
  Trophy,
  Dices,
  Backpack,
  TextCursorInput,
  GripVertical,
  FileSpreadsheet,
  Tags,
  Save,
  MessageCircle,
  Loader,
  PartyPopper,
  Layers,
  Clipboard,
  QrCode,
  Shuffle,
  Braces,
  LineChart,
  PieChart,
  AreaChart,
  Activity,
  MapPin,
  Navigation,
  Ruler,
  Share2,
  ThumbsUp,
  Calendar,
  CalendarDays,
  Clock,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/client/components/ui/card';

export const Route = createFileRoute('/example/')({
  component: ExamplesPage,
});

interface Example {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  pattern: string;
}

interface Section {
  title: string;
  description: string;
  examples: Example[];
}

const sections: Section[] = [
  {
    title: 'AI & Chat',
    description: 'Language models and conversational AI',
    examples: [
      {
        id: 'chat',
        title: 'AI Chat',
        description: 'Chat with LLMs via OpenRouter API',
        icon: MessageSquare,
        pattern: 'OpenRouter',
      },
      {
        id: 'streaming',
        title: 'Streaming Chat',
        description: 'Real-time token-by-token streaming responses',
        icon: Radio,
        pattern: 'SSE Streaming',
      },
      {
        id: 'summarizer',
        title: 'AI Summarizer',
        description: 'Condense articles into concise summaries',
        icon: FileText,
        pattern: 'Text Processing',
      },
      {
        id: 'writing',
        title: 'Writing Assistant',
        description: 'Generate emails and posts with tone selection',
        icon: PenLine,
        pattern: 'Content Generation',
      },
      {
        id: 'translator',
        title: 'Translator',
        description: 'Multi-language translation with auto-detect',
        icon: Languages,
        pattern: 'Translation',
      },
      {
        id: 'sentiment',
        title: 'Sentiment Analyzer',
        description: 'Analyze text emotion and tone',
        icon: Heart,
        pattern: 'Text Analysis',
      },
    ],
  },
  {
    title: 'Media',
    description: 'Images, audio, and file handling',
    examples: [
      {
        id: 'imagegen',
        title: 'Image Generation',
        description: 'Generate images with Gemini 3 Pro (Nano Banana)',
        icon: Image,
        pattern: 'OpenRouter',
      },
      {
        id: 'vision',
        title: 'Vision Analysis',
        description: 'Analyze images with AI vision models',
        icon: Eye,
        pattern: 'OpenRouter',
      },
      {
        id: 'image-filters',
        title: 'Image Filters',
        description: 'Apply filters with presets and custom controls',
        icon: SlidersHorizontal,
        pattern: 'CSS Filters',
      },
      {
        id: 'audio-transcription',
        title: 'Audio Transcription',
        description: 'Record or upload audio, transcribe with AI',
        icon: Mic,
        pattern: 'OpenRouter Audio',
      },
      {
        id: 'text-to-speech',
        title: 'Text to Speech',
        description: 'Convert text to spoken audio',
        icon: Volume2,
        pattern: 'Web Speech API',
      },
      {
        id: 'upload',
        title: 'File Upload',
        description: 'File selection with preview before upload',
        icon: Upload,
        pattern: 'File Handling',
      },
    ],
  },
  {
    title: 'Data (Supabase)',
    description: 'Persist data with Supabase backend',
    examples: [
      {
        id: 'supabase-crud',
        title: 'CRUD Operations',
        description: 'Create, read, update, delete with Supabase',
        icon: Database,
        pattern: 'Supabase',
      },
      {
        id: 'supabase-realtime',
        title: 'Realtime Subscriptions',
        description: 'Live data updates across clients',
        icon: RefreshCw,
        pattern: 'Supabase Realtime',
      },
      {
        id: 'supabase-auth',
        title: 'Authentication',
        description: 'Sign up, login, OAuth with Supabase Auth',
        icon: Shield,
        pattern: 'Supabase Auth',
      },
      {
        id: 'supabase-storage',
        title: 'File Storage',
        description: 'Upload and manage files in the cloud',
        icon: HardDrive,
        pattern: 'Supabase Storage',
      },
      {
        id: 'supabase-search',
        title: 'Full-text Search',
        description: 'Search data with Postgres text search',
        icon: Search,
        pattern: 'Postgres FTS',
      },
      {
        id: 'supabase-pagination',
        title: 'Pagination & Filtering',
        description: 'Paginate, sort, and filter large datasets',
        icon: Filter,
        pattern: 'Query Building',
      },
    ],
  },
  {
    title: 'Gaming',
    description: 'Multiplayer, NPCs, and game mechanics',
    examples: [
      {
        id: 'lobby',
        title: 'Multiplayer Lobby',
        description: 'See players online and join games in real-time',
        icon: Gamepad2,
        pattern: 'Realtime Presence',
      },
      {
        id: 'leaderboard',
        title: 'Leaderboard',
        description: 'Track and display high scores',
        icon: Trophy,
        pattern: 'Supabase',
      },
      {
        id: 'dice',
        title: 'Dice Roller',
        description: 'Animated dice for tabletop and RPG games',
        icon: Dices,
        pattern: 'Animation',
      },
      {
        id: 'inventory',
        title: 'Inventory System',
        description: 'Persistent item storage for characters',
        icon: Backpack,
        pattern: 'Persistence',
      },
      {
        id: 'npc',
        title: 'NPC Dialogue',
        description: 'Create interactive NPCs with roleplay models',
        icon: Users,
        pattern: 'Roleplay AI',
      },
      {
        id: 'character',
        title: 'Character Creator',
        description: 'Generate character stats and backstories',
        icon: Wand2,
        pattern: 'Structured Output',
      },
      {
        id: 'story',
        title: 'Story Generator',
        description: 'Interactive fiction with branching narratives',
        icon: BookOpen,
        pattern: 'Interactive AI',
      },
    ],
  },
  {
    title: 'Data & Forms',
    description: 'Tables, search, and form patterns',
    examples: [
      {
        id: 'todo',
        title: 'Todo List',
        description: 'Full CRUD with tRPC, TanStack Form, and optimistic UI',
        icon: ListTodo,
        pattern: 'tRPC + Forms',
      },
      {
        id: 'table',
        title: 'Data Table',
        description: 'Sortable, filterable table with pagination',
        icon: Table,
        pattern: 'Data Display',
      },
      {
        id: 'search',
        title: 'Search with URL',
        description: 'Type-safe URL search params with TanStack Router',
        icon: Search,
        pattern: 'Router Search',
      },
      {
        id: 'wizard',
        title: 'Multi-step Form',
        description: 'Form wizard with validation and step navigation',
        icon: FormInput,
        pattern: 'Complex Forms',
      },
      {
        id: 'autocomplete',
        title: 'Autocomplete',
        description: 'Search input with debounced suggestions',
        icon: TextCursorInput,
        pattern: 'Debounced Search',
      },
      {
        id: 'dragdrop',
        title: 'Drag & Drop List',
        description: 'Reorderable items with drag handles',
        icon: GripVertical,
        pattern: 'dnd-kit',
      },
      {
        id: 'csv',
        title: 'CSV Import/Export',
        description: 'Import data from CSV, export to CSV/JSON',
        icon: FileSpreadsheet,
        pattern: 'File Handling',
      },
      {
        id: 'tags',
        title: 'Tags Input',
        description: 'Multi-value input with chips and suggestions',
        icon: Tags,
        pattern: 'Token Input',
      },
      {
        id: 'autosave',
        title: 'Form Autosave',
        description: 'Auto-save drafts with debounce to localStorage',
        icon: Save,
        pattern: 'Local Storage',
      },
    ],
  },
  {
    title: 'UI Patterns',
    description: 'Common UI/UX patterns',
    examples: [
      {
        id: 'theme',
        title: 'Theme Toggle',
        description: 'Dark mode with Zustand persistence',
        icon: Moon,
        pattern: 'Theming',
      },
      {
        id: 'notifications',
        title: 'Notifications',
        description: 'Toast notifications and alert patterns',
        icon: Bell,
        pattern: 'Feedback',
      },
      {
        id: 'optimistic',
        title: 'Optimistic Updates',
        description: 'Instant UI feedback before server confirms',
        icon: Zap,
        pattern: 'UX Pattern',
      },
      {
        id: 'modal',
        title: 'Modal & Dialog',
        description: 'Confirmation dialogs and form modals',
        icon: Layers,
        pattern: 'Dialog',
      },
      {
        id: 'tooltips',
        title: 'Tooltips & Popovers',
        description: 'Hover tooltips and click menus',
        icon: MessageCircle,
        pattern: 'Overlays',
      },
      {
        id: 'progress',
        title: 'Progress Indicators',
        description: 'Progress bars, steps, and spinners',
        icon: Loader,
        pattern: 'Feedback',
      },
      {
        id: 'confetti',
        title: 'Confetti',
        description: 'Celebration animations for achievements',
        icon: PartyPopper,
        pattern: 'Animation',
      },
    ],
  },
  {
    title: 'Utilities',
    description: 'Helpful utility patterns',
    examples: [
      {
        id: 'counter',
        title: 'Counter',
        description: 'Client-only state management with Zustand',
        icon: Calculator,
        pattern: 'Zustand',
      },
      {
        id: 'timer',
        title: 'Timer',
        description: 'Stopwatch with intervals and cleanup',
        icon: Timer,
        pattern: 'useEffect',
      },
      {
        id: 'shortcuts',
        title: 'Keyboard Shortcuts',
        description: 'Global keyboard event handling',
        icon: Keyboard,
        pattern: 'Events',
      },
      {
        id: 'clipboard',
        title: 'Copy to Clipboard',
        description: 'One-click copy with visual feedback',
        icon: Clipboard,
        pattern: 'Clipboard API',
      },
      {
        id: 'qrcode',
        title: 'QR Code Generator',
        description: 'Generate QR codes for URLs, text, WiFi',
        icon: QrCode,
        pattern: 'Canvas',
      },
      {
        id: 'random',
        title: 'Random Generator',
        description: 'Generate names, UUIDs, colors, passwords',
        icon: Shuffle,
        pattern: 'Randomization',
      },
      {
        id: 'json',
        title: 'JSON Formatter',
        description: 'Pretty print, minify, and validate JSON',
        icon: Braces,
        pattern: 'Text Processing',
      },
    ],
  },
  {
    title: 'Charts & Visualization',
    description: 'Data visualization with Recharts',
    examples: [
      {
        id: 'linebar',
        title: 'Line & Bar Charts',
        description: 'Interactive line and bar charts with tooltips',
        icon: LineChart,
        pattern: 'Recharts',
      },
      {
        id: 'piedonut',
        title: 'Pie & Donut Charts',
        description: 'Pie charts with interactive segments',
        icon: PieChart,
        pattern: 'Recharts',
      },
      {
        id: 'areachart',
        title: 'Area Charts',
        description: 'Stacked and gradient area charts',
        icon: AreaChart,
        pattern: 'Recharts',
      },
      {
        id: 'stats',
        title: 'Stats Dashboard',
        description: 'KPI cards with sparklines and trends',
        icon: Activity,
        pattern: 'Sparklines',
      },
    ],
  },
  {
    title: 'Maps & Location',
    description: 'Interactive maps and geolocation',
    examples: [
      {
        id: 'map',
        title: 'Interactive Map',
        description: 'Leaflet map with markers and popups',
        icon: MapPin,
        pattern: 'React-Leaflet',
      },
      {
        id: 'geolocation',
        title: 'Geolocation',
        description: 'Get user location with browser API',
        icon: Navigation,
        pattern: 'Geolocation API',
      },
      {
        id: 'distance',
        title: 'Distance Calculator',
        description: 'Calculate distance between coordinates',
        icon: Ruler,
        pattern: 'Haversine',
      },
    ],
  },
  {
    title: 'Social',
    description: 'Social features and interactions',
    examples: [
      {
        id: 'share',
        title: 'Share Buttons',
        description: 'Social sharing with native Web Share API',
        icon: Share2,
        pattern: 'Social Share',
      },
      {
        id: 'reactions',
        title: 'Reactions',
        description: 'Likes, emoji reactions, upvotes',
        icon: ThumbsUp,
        pattern: 'Engagement',
      },
      {
        id: 'comments',
        title: 'Comments',
        description: 'Threaded comments with replies',
        icon: MessageCircle,
        pattern: 'Discussion',
      },
    ],
  },
  {
    title: 'Calendar & Scheduling',
    description: 'Date and time selection patterns',
    examples: [
      {
        id: 'datepicker',
        title: 'Date Picker',
        description: 'Calendar date selection with ranges',
        icon: Calendar,
        pattern: 'date-fns',
      },
      {
        id: 'calendar',
        title: 'Calendar View',
        description: 'Monthly/weekly calendar with events',
        icon: CalendarDays,
        pattern: 'Calendar Grid',
      },
      {
        id: 'timeslots',
        title: 'Time Slot Picker',
        description: 'Booking time slots for scheduling',
        icon: Clock,
        pattern: 'Scheduling',
      },
    ],
  },
];

function ExamplesPage() {
  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold">Examples</h1>
        <p className="text-muted-foreground mt-2">
          Common patterns for hackathon projects. Click any example to see it in action.
        </p>
      </div>

      {sections.map((section) => (
        <div key={section.title} className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">{section.title}</h2>
            <p className="text-sm text-muted-foreground">{section.description}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {section.examples.map((example) => (
              <Link key={example.id} to="/example/$exampleId" params={{ exampleId: example.id }}>
                <Card className="h-full hover:border-primary/50 hover:shadow-md transition-all cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-md bg-primary/10 text-primary">
                        <example.icon className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <CardTitle className="text-lg">{example.title}</CardTitle>
                        <CardDescription>{example.description}</CardDescription>
                        <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {example.pattern}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

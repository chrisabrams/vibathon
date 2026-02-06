import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Suspense, lazy } from 'react';
import { Button } from '@/client/components/ui/button';

// Import all example components
import { TodoExample } from '@/client/components/features/examples/TodoExample';
import { CounterExample } from '@/client/components/features/examples/CounterExample';
import { SearchExample } from '@/client/components/features/examples/SearchExample';
import { WizardExample } from '@/client/components/features/examples/WizardExample';
import { TableExample } from '@/client/components/features/examples/TableExample';
import { ThemeExample } from '@/client/components/features/examples/ThemeExample';
import { NotificationsExample } from '@/client/components/features/examples/NotificationsExample';
import { OptimisticExample } from '@/client/components/features/examples/OptimisticExample';
import { UploadExample } from '@/client/components/features/examples/UploadExample';
import { TimerExample } from '@/client/components/features/examples/TimerExample';
import { ShortcutsExample } from '@/client/components/features/examples/ShortcutsExample';
import { AIChatExample } from '@/client/components/features/examples/AIChatExample';
import { ImageGenExample } from '@/client/components/features/examples/ImageGenExample';
import { NPCDialogueExample } from '@/client/components/features/examples/NPCDialogueExample';
import { CharacterCreatorExample } from '@/client/components/features/examples/CharacterCreatorExample';
import { StoryGeneratorExample } from '@/client/components/features/examples/StoryGeneratorExample';
import { VisionExample } from '@/client/components/features/examples/VisionExample';
import { StreamingChatExample } from '@/client/components/features/examples/StreamingChatExample';
import { SummarizerExample } from '@/client/components/features/examples/SummarizerExample';
import { WritingAssistantExample } from '@/client/components/features/examples/WritingAssistantExample';
import { TranslatorExample } from '@/client/components/features/examples/TranslatorExample';
import { SentimentExample } from '@/client/components/features/examples/SentimentExample';
import { SupabaseCrudExample } from '@/client/components/features/examples/SupabaseCrudExample';
import { SupabaseRealtimeExample } from '@/client/components/features/examples/SupabaseRealtimeExample';
import { SupabaseAuthExample } from '@/client/components/features/examples/SupabaseAuthExample';
import { SupabaseStorageExample } from '@/client/components/features/examples/SupabaseStorageExample';
import { SupabaseSearchExample } from '@/client/components/features/examples/SupabaseSearchExample';
import { SupabasePaginationExample } from '@/client/components/features/examples/SupabasePaginationExample';
import { AudioTranscriptionExample } from '@/client/components/features/examples/AudioTranscriptionExample';
import { TextToSpeechExample } from '@/client/components/features/examples/TextToSpeechExample';
import { ImageFiltersExample } from '@/client/components/features/examples/ImageFiltersExample';
import { MultiplayerLobbyExample } from '@/client/components/features/examples/MultiplayerLobbyExample';
import { LeaderboardExample } from '@/client/components/features/examples/LeaderboardExample';
import { DiceRollerExample } from '@/client/components/features/examples/DiceRollerExample';
import { InventoryExample } from '@/client/components/features/examples/InventoryExample';
import { AutocompleteExample } from '@/client/components/features/examples/AutocompleteExample';
import { DragDropListExample } from '@/client/components/features/examples/DragDropListExample';
import { CsvImportExportExample } from '@/client/components/features/examples/CsvImportExportExample';
import { TagsInputExample } from '@/client/components/features/examples/TagsInputExample';
import { FormAutosaveExample } from '@/client/components/features/examples/FormAutosaveExample';
import { TooltipsPopoversExample } from '@/client/components/features/examples/TooltipsPopoversExample';
import { ProgressIndicatorsExample } from '@/client/components/features/examples/ProgressIndicatorsExample';
import { ConfettiExample } from '@/client/components/features/examples/ConfettiExample';
import { ModalDialogExample } from '@/client/components/features/examples/ModalDialogExample';
import { CopyToClipboardExample } from '@/client/components/features/examples/CopyToClipboardExample';
import { QRCodeGeneratorExample } from '@/client/components/features/examples/QRCodeGeneratorExample';
import { RandomGeneratorExample } from '@/client/components/features/examples/RandomGeneratorExample';
import { JsonFormatterExample } from '@/client/components/features/examples/JsonFormatterExample';
// Charts & Visualization
import { LineBarChartExample } from '@/client/components/features/examples/LineBarChartExample';
import { PieDonutChartExample } from '@/client/components/features/examples/PieDonutChartExample';
import { AreaChartExample } from '@/client/components/features/examples/AreaChartExample';
import { StatsDashboardExample } from '@/client/components/features/examples/StatsDashboardExample';
// Maps & Location - Lazy load to avoid react-leaflet + React 19 issues
const InteractiveMapExample = lazy(() =>
  import('@/client/components/features/examples/InteractiveMapExample').then((m) => ({
    default: m.InteractiveMapExample,
  }))
);
import { GeolocationExample } from '@/client/components/features/examples/GeolocationExample';
import { DistanceCalculatorExample } from '@/client/components/features/examples/DistanceCalculatorExample';
// Social
import { ShareButtonsExample } from '@/client/components/features/examples/ShareButtonsExample';
import { ReactionsExample } from '@/client/components/features/examples/ReactionsExample';
import { CommentsExample } from '@/client/components/features/examples/CommentsExample';
// Calendar & Scheduling
import { DatePickerExample } from '@/client/components/features/examples/DatePickerExample';
import { CalendarViewExample } from '@/client/components/features/examples/CalendarViewExample';
import { TimeSlotPickerExample } from '@/client/components/features/examples/TimeSlotPickerExample';

export const Route = createFileRoute('/example/$exampleId')({
  component: ExampleDetailPage,
});

const exampleComponents: Record<string, { title: string; component: React.ComponentType }> = {
  todo: { title: 'Todo List', component: TodoExample },
  counter: { title: 'Counter', component: CounterExample },
  search: { title: 'Search with URL', component: SearchExample },
  wizard: { title: 'Multi-step Form', component: WizardExample },
  table: { title: 'Data Table', component: TableExample },
  theme: { title: 'Theme Toggle', component: ThemeExample },
  notifications: { title: 'Notifications', component: NotificationsExample },
  optimistic: { title: 'Optimistic Updates', component: OptimisticExample },
  upload: { title: 'File Upload', component: UploadExample },
  timer: { title: 'Timer', component: TimerExample },
  shortcuts: { title: 'Keyboard Shortcuts', component: ShortcutsExample },
  chat: { title: 'AI Chat', component: AIChatExample },
  imagegen: { title: 'Image Generation', component: ImageGenExample },
  npc: { title: 'NPC Dialogue', component: NPCDialogueExample },
  character: { title: 'Character Creator', component: CharacterCreatorExample },
  story: { title: 'Story Generator', component: StoryGeneratorExample },
  vision: { title: 'Vision Analysis', component: VisionExample },
  streaming: { title: 'Streaming Chat', component: StreamingChatExample },
  summarizer: { title: 'AI Summarizer', component: SummarizerExample },
  writing: { title: 'Writing Assistant', component: WritingAssistantExample },
  translator: { title: 'Translator', component: TranslatorExample },
  sentiment: { title: 'Sentiment Analyzer', component: SentimentExample },
  'supabase-crud': { title: 'CRUD Operations', component: SupabaseCrudExample },
  'supabase-realtime': { title: 'Realtime Subscriptions', component: SupabaseRealtimeExample },
  'supabase-auth': { title: 'Authentication', component: SupabaseAuthExample },
  'supabase-storage': { title: 'File Storage', component: SupabaseStorageExample },
  'supabase-search': { title: 'Full-text Search', component: SupabaseSearchExample },
  'supabase-pagination': { title: 'Pagination & Filtering', component: SupabasePaginationExample },
  'audio-transcription': { title: 'Audio Transcription', component: AudioTranscriptionExample },
  'text-to-speech': { title: 'Text to Speech', component: TextToSpeechExample },
  'image-filters': { title: 'Image Filters', component: ImageFiltersExample },
  lobby: { title: 'Multiplayer Lobby', component: MultiplayerLobbyExample },
  leaderboard: { title: 'Leaderboard', component: LeaderboardExample },
  dice: { title: 'Dice Roller', component: DiceRollerExample },
  inventory: { title: 'Inventory System', component: InventoryExample },
  autocomplete: { title: 'Autocomplete', component: AutocompleteExample },
  dragdrop: { title: 'Drag & Drop List', component: DragDropListExample },
  csv: { title: 'CSV Import/Export', component: CsvImportExportExample },
  tags: { title: 'Tags Input', component: TagsInputExample },
  autosave: { title: 'Form Autosave', component: FormAutosaveExample },
  tooltips: { title: 'Tooltips & Popovers', component: TooltipsPopoversExample },
  progress: { title: 'Progress Indicators', component: ProgressIndicatorsExample },
  confetti: { title: 'Confetti', component: ConfettiExample },
  modal: { title: 'Modal & Dialog', component: ModalDialogExample },
  clipboard: { title: 'Copy to Clipboard', component: CopyToClipboardExample },
  qrcode: { title: 'QR Code Generator', component: QRCodeGeneratorExample },
  random: { title: 'Random Generator', component: RandomGeneratorExample },
  json: { title: 'JSON Formatter', component: JsonFormatterExample },
  // Charts & Visualization
  linebar: { title: 'Line & Bar Charts', component: LineBarChartExample },
  piedonut: { title: 'Pie & Donut Charts', component: PieDonutChartExample },
  areachart: { title: 'Area Charts', component: AreaChartExample },
  stats: { title: 'Stats Dashboard', component: StatsDashboardExample },
  // Maps & Location
  map: { title: 'Interactive Map', component: InteractiveMapExample },
  geolocation: { title: 'Geolocation', component: GeolocationExample },
  distance: { title: 'Distance Calculator', component: DistanceCalculatorExample },
  // Social
  share: { title: 'Share Buttons', component: ShareButtonsExample },
  reactions: { title: 'Reactions', component: ReactionsExample },
  comments: { title: 'Comments', component: CommentsExample },
  // Calendar & Scheduling
  datepicker: { title: 'Date Picker', component: DatePickerExample },
  calendar: { title: 'Calendar View', component: CalendarViewExample },
  timeslots: { title: 'Time Slot Picker', component: TimeSlotPickerExample },
};

function ExampleDetailPage() {
  const { exampleId } = Route.useParams();
  const example = exampleComponents[exampleId];

  if (!example) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Example not found</h1>
        <Link to="/example">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Examples
          </Button>
        </Link>
      </div>
    );
  }

  const ExampleComponent = example.component;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/example">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">{example.title}</h1>
      </div>

      <Suspense fallback={<div className="animate-pulse bg-muted h-96 rounded-lg" />}>
        <ExampleComponent />
      </Suspense>
    </div>
  );
}

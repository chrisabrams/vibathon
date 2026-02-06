import { useState, useRef } from 'react';
import { Mic, Square, Upload, Loader2, FileAudio, Copy, Check } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

export function AudioTranscriptionExample() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const transcribeMutation = trpc.ai.transcribeAudio.useMutation({
    onSuccess: (data) => {
      setTranscript(data.transcript);
      setError(null);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setTranscript(null);
      setError(null);
    } catch (err) {
      setError('Could not access microphone. Please allow microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('audio/')) {
      setError('Please select an audio file.');
      return;
    }

    setAudioBlob(file);
    setAudioUrl(URL.createObjectURL(file));
    setTranscript(null);
    setError(null);
  };

  const handleTranscribe = async () => {
    if (!audioBlob) return;

    setError(null);

    // Convert blob to base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      transcribeMutation.mutate({ audioData: base64 });
    };
    reader.readAsDataURL(audioBlob);
  };

  const handleCopy = () => {
    if (!transcript) return;
    navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setTranscript(null);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Audio Transcription</CardTitle>
          <CardDescription>
            Record or upload audio and transcribe it to text using AI
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Recording Controls */}
          <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed rounded-md">
            {isRecording ? (
              <>
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-red-500/40 flex items-center justify-center animate-pulse">
                      <Mic className="h-6 w-6 text-red-500" />
                    </div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">Recording...</p>
                <Button onClick={stopRecording} variant="destructive">
                  <Square className="h-4 w-4 mr-2" />
                  Stop Recording
                </Button>
              </>
            ) : (
              <>
                <div className="flex gap-3">
                  <Button onClick={startRecording}>
                    <Mic className="h-4 w-4 mr-2" />
                    Record Audio
                  </Button>
                  <label>
                    <Button variant="outline" asChild>
                      <span>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload File
                      </span>
                    </Button>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Record from microphone or upload an audio file
                </p>
              </>
            )}
          </div>

          {/* Audio Preview */}
          {audioUrl && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileAudio className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Audio Preview</span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleClear}>
                  Clear
                </Button>
              </div>
              <audio src={audioUrl} controls className="w-full" />
              <Button
                onClick={handleTranscribe}
                disabled={transcribeMutation.isPending}
                className="w-full"
              >
                {transcribeMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Transcribing...
                  </>
                ) : (
                  'Transcribe Audio'
                )}
              </Button>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Transcript */}
          {transcript && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Transcript</span>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="p-4 bg-muted/30 rounded-md">
                <p className="text-sm whitespace-pre-wrap">{transcript}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Audio Transcription</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Record audio using MediaRecorder API
const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
const mediaRecorder = new MediaRecorder(stream);
const chunks = [];

mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
mediaRecorder.onstop = () => {
  const blob = new Blob(chunks, { type: 'audio/webm' });
  // Convert to base64 and send to API
};

mediaRecorder.start();

// Send to multimodal AI for transcription
const response = await openrouter.chat({
  model: 'openai/gpt-4o-audio-preview',
  messages: [{
    role: 'user',
    content: [
      { type: 'text', text: 'Transcribe this audio:' },
      { type: 'input_audio', input_audio: { data: base64Audio, format: 'wav' } }
    ]
  }]
});`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

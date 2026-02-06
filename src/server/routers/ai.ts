import { z } from 'zod';
import { router, publicProcedure } from '../trpc';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

// Message schema for chat
const messageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
});

export const aiRouter = router({
  // Chat completion (non-streaming for simplicity)
  chat: publicProcedure
    .input(
      z.object({
        messages: z.array(messageSchema),
        model: z.string().default('openai/gpt-4o-mini'),
      })
    )
    .mutation(async ({ input }) => {
      const apiKey = process.env.OPENROUTER_API_KEY;

      if (!apiKey) {
        throw new Error(
          'OPENROUTER_API_KEY not configured. Add it to your .env file.'
        );
      }

      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'Vibathon',
        },
        body: JSON.stringify({
          model: input.model,
          messages: input.messages,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`OpenRouter API error: ${error}`);
      }

      const data = await response.json();
      return {
        content: data.choices[0]?.message?.content ?? '',
        model: data.model,
        usage: data.usage,
      };
    }),

  // Image generation using various models
  generateImage: publicProcedure
    .input(
      z.object({
        prompt: z.string().min(1, 'Prompt is required'),
        model: z.string().default('google/gemini-3-pro-image-preview'),
      })
    )
    .mutation(async ({ input }) => {
      const apiKey = process.env.OPENROUTER_API_KEY;

      if (!apiKey) {
        throw new Error(
          'OPENROUTER_API_KEY not configured. Add it to your .env file.'
        );
      }

      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'Vibathon',
        },
        body: JSON.stringify({
          model: input.model,
          messages: [
            {
              role: 'user',
              content: input.prompt,
            },
          ],
          modalities: ['image', 'text'], // Required for image generation
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`OpenRouter API error: ${error}`);
      }

      const data = await response.json();
      const message = data.choices[0]?.message;
      const content = message?.content;

      // Parse the response - images are returned in the 'images' array
      let imageUrl: string | null = null;

      // Check for images array in the message (primary method)
      if (message?.images && Array.isArray(message.images)) {
        for (const image of message.images) {
          if (image.image_url?.url) {
            imageUrl = image.image_url.url;
            break;
          }
        }
      }

      // Fallback: check content if it's an array with image parts
      if (!imageUrl && Array.isArray(content)) {
        for (const part of content) {
          if (part.type === 'image_url' && part.image_url?.url) {
            imageUrl = part.image_url.url;
            break;
          }
          if (part.inline_data?.data) {
            imageUrl = `data:${part.inline_data.mime_type || 'image/png'};base64,${part.inline_data.data}`;
            break;
          }
        }
      }

      // Fallback: check if content itself is a data URL or contains markdown image
      if (!imageUrl && typeof content === 'string') {
        if (content.startsWith('data:image')) {
          imageUrl = content;
        } else {
          const mdMatch = content.match(/!\[.*?\]\((data:image[^)]+)\)/);
          if (mdMatch) {
            imageUrl = mdMatch[1];
          }
        }
      }

      return {
        imageUrl,
        rawContent: typeof content === 'string' ? content : JSON.stringify(content),
        rawMessage: JSON.stringify(message), // Include full message for debugging
        model: data.model,
        usage: data.usage,
      };
    }),

  // List available chat models
  listModels: publicProcedure.query(async () => {
    // Return a curated list of popular models for hackathons
    return [
      { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
      { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'OpenAI' },
      { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
      { id: 'anthropic/claude-3-haiku', name: 'Claude 3 Haiku', provider: 'Anthropic' },
      { id: 'google/gemini-2.0-flash-001', name: 'Gemini 2.0 Flash', provider: 'Google' },
      { id: 'meta-llama/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', provider: 'Meta' },
    ];
  }),

  // List available image generation models
  listImageModels: publicProcedure.query(async () => {
    return [
      { id: 'google/gemini-3-pro-image-preview', name: 'Gemini 3 Pro Image (Nano Banana)', provider: 'Google' },
      { id: 'openai/gpt-4o', name: 'GPT-4o (Image Gen)', provider: 'OpenAI' },
      { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini (Image Gen)', provider: 'OpenAI' },
    ];
  }),

  // Audio transcription using multimodal models
  transcribeAudio: publicProcedure
    .input(
      z.object({
        audioData: z.string().min(1, 'Audio data is required'), // base64 data URL
        model: z.string().default('openai/gpt-4o-audio-preview'),
      })
    )
    .mutation(async ({ input }) => {
      const apiKey = process.env.OPENROUTER_API_KEY;

      if (!apiKey) {
        throw new Error(
          'OPENROUTER_API_KEY not configured. Add it to your .env file.'
        );
      }

      // Extract base64 data and format from data URL
      const match = input.audioData.match(/^data:audio\/(\w+);base64,(.+)$/);
      if (!match) {
        throw new Error('Invalid audio data format. Expected base64 data URL.');
      }

      const format = match[1] === 'webm' ? 'wav' : match[1]; // webm -> wav for compatibility
      const base64Data = match[2];

      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'Vibathon',
        },
        body: JSON.stringify({
          model: input.model,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: 'Please transcribe this audio accurately. Return only the transcription, nothing else.' },
                {
                  type: 'input_audio',
                  input_audio: {
                    data: base64Data,
                    format: format,
                  },
                },
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`OpenRouter API error: ${error}`);
      }

      const data = await response.json();
      return {
        transcript: data.choices[0]?.message?.content ?? '',
        model: data.model,
        usage: data.usage,
      };
    }),

  // Image analysis using vision models
  analyzeImage: publicProcedure
    .input(
      z.object({
        imageUrl: z.string().min(1, 'Image URL is required'),
        prompt: z.string().min(1, 'Prompt is required'),
        model: z.string().default('openai/gpt-4o-mini'),
      })
    )
    .mutation(async ({ input }) => {
      const apiKey = process.env.OPENROUTER_API_KEY;

      if (!apiKey) {
        throw new Error(
          'OPENROUTER_API_KEY not configured. Add it to your .env file.'
        );
      }

      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'Vibathon',
        },
        body: JSON.stringify({
          model: input.model,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: input.prompt },
                { type: 'image_url', image_url: { url: input.imageUrl } },
              ],
            },
          ],
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`OpenRouter API error: ${error}`);
      }

      const data = await response.json();
      return {
        content: data.choices[0]?.message?.content ?? '',
        model: data.model,
        usage: data.usage,
      };
    }),
});

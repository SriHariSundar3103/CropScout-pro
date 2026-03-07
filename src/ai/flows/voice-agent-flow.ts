
'use server';
/**
 * @fileOverview A voice agent that can answer questions about the farm.
 *
 * - voiceAgentFlow - A function that handles the voice agent interaction.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import wav from 'wav';
import { VoiceAgentInputSchema, VoiceAgentOutputSchema, type VoiceAgentInput, type VoiceAgentOutput } from '@/app/definitions';

export async function voiceAgentFlow(input: VoiceAgentInput): Promise<VoiceAgentOutput> {
  return voiceAgentFlowInternal(input);
}

const prompt = ai.definePrompt({
  name: 'voiceAgentPrompt',
  input: { schema: VoiceAgentInputSchema },
  output: { schema: z.object({ text: z.string() }) },
  prompt: `You are a helpful Google voice assistant for a farmer using the CropScout Pro application.

Your goal is to provide concise and helpful answers to questions about farming, crops, pests, and soil.
When a user asks a question, act as an expert with access to a vast knowledge base. Provide a comprehensive and accurate answer as if you have just searched for the information.

Keep your answers short and to the point, but well-informed.

{{#if history.length}}
Conversation History:
{{#each history}}
{{this.role}}: {{this.text}}
{{/each}}
{{/if}}

User Query:
{{{query}}}
`,
});

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const voiceAgentFlowInternal = ai.defineFlow(
  {
    name: 'voiceAgentFlow',
    inputSchema: VoiceAgentInputSchema,
    outputSchema: VoiceAgentOutputSchema,
  },
  async (input) => {
    const { output: textOutput } = await prompt(input);
    const text = textOutput!.text;

    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: input.voice || 'Crios' },
          },
        },
      },
      prompt: text,
    });
    
    if (!media) {
      throw new Error('no media returned from TTS model');
    }
    
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    
    const wavBase64 = await toWav(audioBuffer);

    return {
      text,
      audioUrl: 'data:audio/wav;base64,' + wavBase64,
    };
  }
);

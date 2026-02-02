'use server';

import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

const VOICE_ID = 'j05EIz3iI3JmBTWC3CsA';
// Using multilingual_v2 for better vocal performance cue handling (sighs, laughs, whispers)
// Falls back to turbo_v2_5 if needed, but multilingual_v2 handles brackets better
const MODEL_ID = 'eleven_multilingual_v2';

/**
 * Strips environmental sound effect tags from text that the Turbo model can't handle.
 * Keeps emotional/voice cues like [sighs], [laughs], [whispers] as they might still work.
 * Removes environmental sounds like [water running], [door closes], [rain sound], etc.
 */
function stripEnvironmentalSoundTags(text: string): string {
  // Remove all bracketed environmental sound effects
  // This regex matches [anything] and removes it, but we'll be more selective
  let cleanedText = text;

  // List of environmental sound patterns to remove (partial matches)
  const environmentalPatterns = [
    /\[rustling[^\]]*\]/gi,
    /\[rain[^\]]*\]/gi,
    /\[sound of[^\]]*\]/gi,
    /\[keys[^\]]*\]/gi,
    /\[door[^\]]*\]/gi,
    /\[water[^\]]*\]/gi,
    /\[ice[^\]]*\]/gi,
    /\[zipper[^\]]*\]/gi,
    /\[fabric[^\]]*\]/gi,
    /\[towel[^\]]*\]/gi,
    /\[fingers[^\]]*\]/gi,
    /\[stretch[^\]]*\]/gi,
    /\[clap[^\]]*\]/gi,
    /\[smoke[^\]]*\]/gi,
    /\[chewing[^\]]*\]/gi,
    /\[club music[^\]]*\]/gi,
    /\[hangers[^\]]*\]/gi,
    /\[panicked[^\]]*\]/gi,
    /\[aggressive[^\]]*\]/gi,
    /\[coughing[^\]]*\]/gi,
    /\[cough[^\]]*\]/gi,
    /\[gulp[^\]]*\]/gi,
    /\[slurring[^\]]*\]/gi,
    /\[hiccup[^\]]*\]/gi,
    /\[humming[^\]]*\]/gi,
    /\[echoey[^\]]*\]/gi,
  ];

  // Remove environmental sound tags
  environmentalPatterns.forEach(pattern => {
    cleanedText = cleanedText.replace(pattern, '');
  });

  // Clean up extra spaces and normalize whitespace
  cleanedText = cleanedText
    .replace(/\s+/g, ' ') // Multiple spaces to single space
    .replace(/\s+\[/g, ' [') // Space before brackets
    .replace(/\]\s+/g, '] ') // Space after brackets
    .replace(/\s+\./g, '.') // Space before periods
    .replace(/\.\s+\./g, '.') // Multiple periods
    .trim();

  return cleanedText;
}

export async function generateVoiceMessage(text: string): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    // Validate input
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return {
        success: false,
        error: 'Text is required and must be a non-empty string',
      };
    }

    // Get ElevenLabs API key from environment
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      console.error('=== ELEVENLABS_API_KEY MISSING ===');
      return {
        success: false,
        error: 'ELEVENLABS_API_KEY is not configured. Please add ELEVENLABS_API_KEY to your .env.local file and restart the server.',
      };
    }

    // Initialize ElevenLabs client
    const client = new ElevenLabsClient({ apiKey });

    // Strip environmental sound tags that Turbo model can't handle
    const cleanedText = stripEnvironmentalSoundTags(text);

    console.log('=== GENERATING VOICE MESSAGE ===');
    console.log('Original text length:', text.length);
    console.log('Cleaned text length:', cleanedText.length);
    console.log('Voice ID:', VOICE_ID);
    console.log('Model:', MODEL_ID);
    console.log('Cleaned text preview:', cleanedText.substring(0, 200));

    // Generate speech using ElevenLabs with specific settings
    const audioStream = await client.textToSpeech.convert(VOICE_ID, {
      text: cleanedText,
      modelId: MODEL_ID,
      voiceSettings: {
        stability: 0.3, // 30% - Low stability (< 35%) for vocal performance cues to work (sighs, laughs, whispers)
        similarityBoost: 0.75, // 75% - High similarity
        style: 0.0,
        useSpeakerBoost: true,
      },
    });

    // Convert ReadableStream to Buffer
    const chunks: Uint8Array[] = [];
    const reader = audioStream.getReader();
    
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
      }
    }
    
    // Combine all chunks into a single buffer
    const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
    const audioBuffer = Buffer.concat(chunks, totalLength);

    console.log('=== VOICE GENERATION SUCCESS ===');
    console.log('Audio data length:', audioBuffer.length);

    // Create voice_messages directory if it doesn't exist
    const voiceMessagesDir = path.join(process.cwd(), 'public', 'voice_messages');
    if (!fs.existsSync(voiceMessagesDir)) {
      fs.mkdirSync(voiceMessagesDir, { recursive: true });
    }

    // Generate unique filename
    const uniqueId = randomUUID();
    const filename = `${uniqueId}.mp3`;
    const filePath = path.join(voiceMessagesDir, filename);

    // Save audio file
    fs.writeFileSync(filePath, audioBuffer);

    console.log('=== VOICE FILE SAVED ===');
    console.log('File path:', filePath);
    console.log('Public URL:', `/voice_messages/${filename}`);

    // Return the public URL path
    return {
      success: true,
      url: `/voice_messages/${filename}`,
    };

  } catch (error: any) {
    console.error('=== VOICE GENERATION ERROR ===');
    console.error('Error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);

    return {
      success: false,
      error: error.message || 'Failed to generate voice message',
    };
  }
}

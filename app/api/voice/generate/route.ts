import { NextRequest, NextResponse } from 'next/server';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, voiceId, characterId } = body;

    // Validate input
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required and must be a string' },
        { status: 400 }
      );
    }

    // Get ElevenLabs API key from environment
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) {
      console.error('=== ELEVENLABS_API_KEY MISSING ===');
      return NextResponse.json(
        { 
          error: 'ELEVENLABS_API_KEY is not configured. Please add ELEVENLABS_API_KEY to your .env.local file and restart the server.',
          details: 'The ELEVENLABS_API_KEY environment variable is required for voice generation.'
        },
        { status: 500 }
      );
    }

    // Initialize ElevenLabs client
    const client = new ElevenLabsClient({ apiKey });

    // Default voice ID if not provided (you can customize this per character)
    // You can get voice IDs from: https://elevenlabs.io/app/voices
    const defaultVoiceId = voiceId || '21m00Tcm4TlvDq8ikWAM'; // Default: Rachel (neutral female)
    
    console.log('=== GENERATING VOICE WITH ELEVENLABS ===');
    console.log('Text length:', text.length);
    console.log('Voice ID:', defaultVoiceId);
    console.log('Character ID:', characterId);

    // Generate speech using ElevenLabs
    // Using withRawResponse to access headers for cost tracking
    const { data: audioData, rawResponse } = await client.textToSpeech
      .convert(defaultVoiceId, {
        text: text,
        modelId: 'eleven_multilingual_v2', // Use multilingual model for better language support
        voiceSettings: {
          stability: 0.5,
          similarityBoost: 0.75,
          style: 0.0,
          useSpeakerBoost: true,
        },
      })
      .withRawResponse();

    // Extract metadata from headers (character cost tracking)
    const charCost = rawResponse.headers.get('x-character-count');
    const requestId = rawResponse.headers.get('request-id');

    console.log('=== VOICE GENERATION SUCCESS ===');
    console.log('Character cost:', charCost);
    console.log('Request ID:', requestId);
    console.log('Audio data length:', audioData ? audioData.length : 0);

    // Convert audio data to base64 for easy transmission
    // The audioData is already a Buffer/ArrayBuffer
    const audioBuffer = Buffer.from(audioData);
    const audioBase64 = audioBuffer.toString('base64');

    // Return audio data with metadata
    return NextResponse.json({
      success: true,
      audio: audioBase64,
      format: 'mp3', // ElevenLabs returns MP3 by default
      characterCount: charCost ? parseInt(charCost) : null,
      requestId: requestId,
    });

  } catch (error: any) {
    console.error('=== VOICE GENERATION ERROR ===');
    console.error('Error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);

    return NextResponse.json(
      {
        error: 'Failed to generate voice',
        details: error.message || 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}

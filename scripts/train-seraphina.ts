#!/usr/bin/env node

/**
 * Seraphina LoRA Training Script
 * 
 * This script trains a custom LoRA model for Seraphina using Fal.ai's training endpoint.
 * 
 * Usage:
 *   npx tsx scripts/train-seraphina.ts <ZIP_URL>
 * 
 * Example:
 *   npx tsx scripts/train-seraphina.ts https://example.com/seraphina-images.zip
 * 
 * Note: Make sure FAL_KEY is set in your environment or .env file
 */

const FAL_KEY = process.env.FAL_KEY;
const ZIP_URL = process.argv[2];

if (!FAL_KEY) {
  console.error('❌ Error: FAL_KEY environment variable is not set.');
  console.error('   Please set it in your .env file or environment.');
  process.exit(1);
}

if (!ZIP_URL) {
  console.error('❌ Error: ZIP URL is required.');
  console.error('');
  console.error('Usage:');
  console.error('  npx tsx scripts/train-seraphina.ts <ZIP_URL>');
  console.error('');
  console.error('Example:');
  console.error('  npx tsx scripts/train-seraphina.ts https://example.com/seraphina-images.zip');
  process.exit(1);
}

const TRIGGER_WORD = 'S3RAPHINA';
const TRAINING_MODEL = 'fal-ai/flux-lora-fast-training';

interface TrainingRequest {
  images_data_url: string;
  trigger_word: string;
  iter_multiplier: number;
  is_style: boolean;
}

interface TrainingResponse {
  request_id?: string;
  status?: string;
  diffusers_lora_file?: {
    url: string;
  };
  [key: string]: any;
}

async function trainLoRA() {
  console.log('🚀 Starting Seraphina LoRA Training...');
  console.log('');
  console.log('Configuration:');
  console.log(`  Model: ${TRAINING_MODEL}`);
  console.log(`  Trigger Word: ${TRIGGER_WORD}`);
  console.log(`  Images URL: ${ZIP_URL}`);
  console.log('');

  const requestBody: TrainingRequest = {
    images_data_url: ZIP_URL,
    trigger_word: TRIGGER_WORD,
    iter_multiplier: 1.0,
    is_style: false,
  };

  console.log('📤 Sending training request to Fal.ai...');
  console.log('Request payload:', JSON.stringify(requestBody, null, 2));
  console.log('');

  try {
    const response = await fetch(`https://fal.run/${TRAINING_MODEL}`, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${FAL_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Training request failed!');
      console.error(`Status: ${response.status} ${response.statusText}`);
      console.error('Error:', errorText);
      process.exit(1);
    }

    const data: TrainingResponse = await response.json();
    console.log('✅ Training request accepted!');
    console.log('');
    console.log('Response:', JSON.stringify(data, null, 2));
    console.log('');

    // Check if we have a request_id for polling
    if (data.request_id) {
      console.log(`📋 Request ID: ${data.request_id}`);
      console.log('⏳ Training in progress... This may take 5-10 minutes.');
      console.log('');
      console.log('Polling for completion...');
      console.log('');

      // Poll for completion
      await pollTrainingStatus(data.request_id);
    } else if (data.diffusers_lora_file?.url) {
      // If we got the result directly
      console.log('✅ Training completed!');
      console.log('');
      console.log('🎉 LoRA Model URL:');
      console.log(`   ${data.diffusers_lora_file.url}`);
      console.log('');
      console.log('📝 Save this URL and update your CHARACTERS object in app/api/chat/route.ts:');
      console.log(`   lora: "${data.diffusers_lora_file.url}",`);
      console.log(`   trigger: "${TRIGGER_WORD}",`);
    } else {
      console.log('⚠️  Unexpected response format. Full response:');
      console.log(JSON.stringify(data, null, 2));
    }
  } catch (error: any) {
    console.error('❌ Error during training:');
    console.error(error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

async function pollTrainingStatus(requestId: string, maxAttempts: number = 60, intervalMs: number = 10000) {
  let attempts = 0;

  while (attempts < maxAttempts) {
    attempts++;
    
    try {
      // Wait before polling (except first attempt)
      if (attempts > 1) {
        await new Promise(resolve => setTimeout(resolve, intervalMs));
      }

      console.log(`[${attempts}/${maxAttempts}] Checking status...`);

      const statusResponse = await fetch(`https://fal.run/${TRAINING_MODEL}/requests/${requestId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Key ${FAL_KEY}`,
        },
      });

      if (!statusResponse.ok) {
        console.error(`❌ Status check failed: ${statusResponse.status} ${statusResponse.statusText}`);
        continue;
      }

      const statusData: TrainingResponse = await statusResponse.json();
      
      console.log(`Status: ${statusData.status || 'unknown'}`);

      // Check if training is complete
      if (statusData.diffusers_lora_file?.url) {
        console.log('');
        console.log('✅ Training completed!');
        console.log('');
        console.log('🎉 LoRA Model URL:');
        console.log(`   ${statusData.diffusers_lora_file.url}`);
        console.log('');
        console.log('📝 Save this URL and update your CHARACTERS object in app/api/chat/route.ts:');
        console.log(`   lora: "${statusData.diffusers_lora_file.url}",`);
        console.log(`   trigger: "${TRIGGER_WORD}",`);
        return;
      }

      // Check if training failed
      if (statusData.status === 'failed' || statusData.status === 'error') {
        console.error('❌ Training failed!');
        console.error('Response:', JSON.stringify(statusData, null, 2));
        process.exit(1);
      }

    } catch (error: any) {
      console.error(`⚠️  Error checking status: ${error.message}`);
      // Continue polling even if one check fails
    }
  }

  console.error('');
  console.error('❌ Training did not complete within the expected time.');
  console.error('   Please check the status manually using the request ID:', requestId);
  process.exit(1);
}

// Run the training
trainLoRA().catch((error) => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});

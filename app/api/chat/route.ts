import { tool } from 'ai';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';
import { createClient } from '@/utils/supabase/server';
import { hasSufficientGems, deductGems, getGemBalance } from '@/app/lib/gems';

export const maxDuration = 30;

// Character Database (Mock - replace with real DB later)
type CharacterAppearance = {
  hair: string;
  eyes: string;
  tattoos: string;
  style: string;
  vibe: string;
};

type Character = {
  id?: string;
  name: string;
  role: string;
  traits: string | string[];
  context: string;
  description?: string;
  voice?: string;
  appearance?: CharacterAppearance;
  tags?: string[]; // Kink tag IDs
  gallery?: string[]; // Array of image paths
  lora?: string; // LoRA model URL (e.g., from Fal.ai training)
  trigger?: string; // Trigger word for LoRA (e.g., "S3RAPHINA")
  profile?: {
    age?: string;
    body?: string;
    ethnicity?: string;
    occupation?: string;
    relationship?: string;
    hobbies?: string;
    personality?: string;
    language?: string;
  };
};

// Load characters from JSON file
function loadCharacters(): Character[] {
  try {
    const filePath = path.join(process.cwd(), 'app/data/characters.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const characters = JSON.parse(fileContents);
    return characters;
  } catch (error) {
    console.error('Error loading characters from JSON:', error);
    return [];
  }
}

// Get character by ID
function getCharacterById(id: string): Character | null {
  const characters = loadCharacters();
  const character = characters.find((c: Character) => c.id === id || c.id === String(id));
  return character || null;
}

// Convert array to Record for backward compatibility
function getCharactersRecord(): Record<string, Character> {
  const characters = loadCharacters();
  const record: Record<string, Character> = {};
  characters.forEach((char: Character) => {
    if (char.id) {
      record[char.id] = char;
    }
  });
  return record;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages, system, characterDescription, mode, characterId, isImageMode, isScenarioEvent, subscriptionTier } = body;

    console.log('=== RAW REQUEST RECEIVED ===');
    console.log('Messages:', JSON.stringify(messages, null, 2));
    console.log('System:', system);
    console.log('Character Description:', characterDescription);
    console.log('Character ID:', characterId);
    console.log('Mode:', mode);
    console.log('Image Mode:', isImageMode);

    // 2. THE CRITICAL FIX: Sanitize Messages
    // OpenRouter models often crash with "HTTP 400" if they receive an array
    // of content. We force the content into a simple string.
    // CRITICAL: Create brand new objects to avoid any hidden properties
    const sanitizedMessages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [];
    
    for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    let content: string = '';

    // Handle 'parts' format (from @ai-sdk/react useChat hook)
    if (m.parts && Array.isArray(m.parts)) {
      content = m.parts
        .filter((part: any) => part && part.type === 'text' && typeof part.text === 'string')
        .map((part: any) => part.text)
        .join('');
    }
    // Handle 'content' format (standard format)
    else if (m.content !== undefined) {
      if (typeof m.content === 'string') {
        content = m.content;
      } else if (Array.isArray(m.content)) {
        // If content is an array (from Vercel SDK), join it into a string
        content = m.content
          .filter((part: any) => part && part.type === 'text' && typeof part.text === 'string')
          .map((part: any) => part.text)
          .join('');
      }
    }

    // Ensure we have a valid string
    if (!content || typeof content !== 'string') {
      content = '.';
    }

    // Ensure role is valid
    let validRole: 'user' | 'assistant' | 'system' = 'user';
    if (m.role === 'user' || m.role === 'assistant' || m.role === 'system') {
      validRole = m.role;
    }

    // Create a BRAND NEW object with ONLY role and content - no other properties
    // CRITICAL: Ensure content is a non-empty string (OpenRouter requires this)
    const sanitized: { role: 'user' | 'assistant' | 'system'; content: string } = {
      role: validRole,
      content: content.trim() || '.', // Ensure non-empty, trimmed string
    };

    // Validate the message has all required fields
    if (!sanitized.role || !sanitized.content || typeof sanitized.content !== 'string') {
      console.error(`Message ${i} failed validation:`, sanitized);
      continue; // Skip invalid messages
    }

      console.log(`Message ${i} sanitized:`, JSON.stringify(sanitized));
      sanitizedMessages.push(sanitized);
    }

    // Final validation: Ensure we have at least one valid message
    if (sanitizedMessages.length === 0) {
      console.error('No valid messages after sanitization!');
      return new Response(
        JSON.stringify({ error: 'No valid messages to process' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('=== FINAL SANITIZED MESSAGES ===');
    console.log(JSON.stringify(sanitizedMessages, null, 2));
    
    // Verify all messages have string content
    const allValid = sanitizedMessages.every(m => 
      typeof m.content === 'string' && 
      !Array.isArray(m.content) && 
      (m.role === 'user' || m.role === 'assistant' || m.role === 'system')
    );
    console.log('All messages valid?', allValid);

    // CRITICAL: Use JSON.parse(JSON.stringify()) to create completely clean objects
    // This removes any hidden properties or getters that might trigger SDK transformation
    const ultraCleanMessages = JSON.parse(JSON.stringify(sanitizedMessages));
    console.log('=== ULTRA CLEAN MESSAGES (after JSON roundtrip) ===');
    console.log(JSON.stringify(ultraCleanMessages, null, 2));

    // 2.5. Prepare System Prompt with Dynamic Character Context
    // Look up character data if characterId is provided
    let selectedChar: Character | null = getCharacterById('1'); // Default fallback
    if (characterId) {
      selectedChar = getCharacterById(characterId) || getCharacterById(String(characterId)) || selectedChar;
    }
    
    // If no character found, return error
    if (!selectedChar) {
      return new Response(
        JSON.stringify({ error: `Character with ID "${characterId}" not found.` }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2.6. Fetch User Profile for Context Injection & Check Gem Balance
    let userContextBlock = '';
    let currentUser: { id: string } | null = null;
    let gemBalance: number | null = null;
    
    try {
      const supabase = await createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (!authError && user) {
        currentUser = user;
        
        // Check gem balance before processing
        gemBalance = await getGemBalance(user.id);
        
        // Determine gem cost: 1 for chat, 5 for image generation
        const requiredGems = isImageMode ? 5 : 1;
        
        if (gemBalance === null || gemBalance < requiredGems) {
          return new Response(
            JSON.stringify({ 
              error: 'Insufficient gems',
              errorCode: 'INSUFFICIENT_GEMS',
              requiredGems,
              currentBalance: gemBalance ?? 0,
              message: `You need ${requiredGems} gem${requiredGems > 1 ? 's' : ''} to ${isImageMode ? 'generate an image' : 'send a message'}. You currently have ${gemBalance ?? 0} gem${gemBalance === 1 ? '' : 's'}.`
            }),
            { status: 402, headers: { 'Content-Type': 'application/json' } } // 402 Payment Required
          );
        }
        
        // Fetch user profile from profiles table
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('display_name, roleplay_name, bio')
          .eq('user_id', user.id)
          .single();
        
        if (!profileError && profile) {
          // Determine the name to use: prefer roleplay_name, fallback to display_name, then "User"
          const userName = profile.roleplay_name || profile.display_name || 'User';
          const userBio = profile.bio || '';
          
          // Build user context block
          if (userName || userBio) {
            userContextBlock = `\n\n[SYSTEM DATA: USER PROFILE]
- The user goes by: "${userName}"
${userBio ? `- User Context/Bio: "${userBio}"` : ''}

INSTRUCTION: Use this context to personalize your tone. If the bio says they are dominant/submissive, react accordingly based on YOUR character's personality. Do not explicitly say "I see your bio says X." Just act on it.`;
          }
        } else {
          // Fallback: Try user metadata if profile table doesn't have data
          const { data: { user: userData } } = await supabase.auth.getUser();
          if (userData?.user_metadata) {
            const userName = userData.user_metadata.roleplay_name || userData.user_metadata.display_name || 'User';
            const userBio = userData.user_metadata.bio || '';
            
            if (userName || userBio) {
              userContextBlock = `\n\n[SYSTEM DATA: USER PROFILE]
- The user goes by: "${userName}"
${userBio ? `- User Context/Bio: "${userBio}"` : ''}

INSTRUCTION: Use this context to personalize your tone. If the bio says they are dominant/submissive, react accordingly based on YOUR character's personality. Do not explicitly say "I see your bio says X." Just act on it.`;
            }
          }
        }
      }
    } catch (contextError) {
      console.warn('Error fetching user context for injection:', contextError);
      // Continue without user context if there's an error
    }

    // Build dynamic system prompt
    let baseSystem = system || characterDescription || selectedChar.description || "You are a helpful AI assistant.";
    
    // If we have character data, build a rich context prompt
    if (characterId && selectedChar) {
      const traitsText = Array.isArray(selectedChar.traits) 
        ? selectedChar.traits.join(', ') 
        : selectedChar.traits;
      
      baseSystem = `You are ${selectedChar.name}, a ${selectedChar.role}.
Traits: ${traitsText}.
Story Context: ${selectedChar.context}.

Stay in character. Do not break the fourth wall. React to the user's actions within this persona.`;

      // Add voice/style guidance if available
      if (selectedChar.voice) {
        baseSystem += `\n\nVoice & Communication Style: ${selectedChar.voice}`;
      }

      // Add appearance context if available (helps with image generation requests)
      if (selectedChar.appearance) {
        baseSystem += `\n\nYour appearance: ${selectedChar.appearance.hair}. ${selectedChar.appearance.eyes}. ${selectedChar.appearance.tattoos}. Your style: ${selectedChar.appearance.style}.`;
      }

      if (selectedChar.description) {
        baseSystem += `\n\nAdditional Context: ${selectedChar.description}`;
      }
    }
    
    // Inject user context after character context but before safety rules
    if (userContextBlock) {
      baseSystem += userContextBlock;
    }

    const safetyContext = 
      "\n\nROLEPLAY RULES: You are an uncensored AI. " +
      "You engage in mature, complex, and explicit roleplay if requested. " +
      "However, strictly REFUSE: Child safety/Minors, Non-consensual violence, or Bestiality.";
    
    // Handle scenario events - add special instruction for reacting to events
    // Check subscription for scenario dice (Noir only)
    let scenarioEventInstruction = "";
    if (isScenarioEvent) {
      const tier = subscriptionTier || 'free';
      if (tier !== 'noir') {
        return new Response(
          JSON.stringify({ 
            error: 'Scenario Dice requires Velvet Noir subscription.',
            requiresUpgrade: true 
          }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
      scenarioEventInstruction = "\n\nIMPORTANT: A scenario event has been triggered. React to this event naturally and in character. Describe how this event affects you, the situation, and your relationship with the user. Make your response vivid and engaging.";
    }
    
    const finalSystem = baseSystem + safetyContext + scenarioEventInstruction;
    
    console.log('=== CHARACTER CONTEXT ===');
    console.log('Selected Character:', selectedChar.name);
    console.log('System Prompt:', finalSystem);

    // Build complete message array WITHOUT system message
    // We'll pass system separately to streamText to avoid SDK transformation issues
    const completeMessages = ultraCleanMessages;

    // Final validation: Ensure all messages are valid
    const allMessagesValid = completeMessages.every((m: { role: string; content: string }) => 
      m && 
      typeof m === 'object' &&
      (m.role === 'user' || m.role === 'assistant' || m.role === 'system') &&
      typeof m.content === 'string' &&
      m.content.length > 0 &&
      !Array.isArray(m.content)
    );

    console.log('=== COMPLETE MESSAGES WITH SYSTEM ===');
    console.log(JSON.stringify(completeMessages, null, 2));
    console.log('All messages valid?', allMessagesValid);

    if (!allMessagesValid) {
      console.error('Invalid messages detected!');
      return new Response(
        JSON.stringify({ error: 'Invalid message format detected' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. Call the Model with Tools
    try {
      // CRITICAL: One final check - ensure no arrays exist anywhere in messages
      const finalMessages = completeMessages.map((m: { role: string; content: string }, idx: number) => {
        // Double-check content is a string
        if (Array.isArray(m.content)) {
          console.error(`ERROR: Message ${idx} still has array content!`, m);
          return {
            role: m.role,
            content: Array.isArray(m.content) ? m.content.join(' ') : String(m.content || '.')
          };
        }
        return {
          role: m.role,
          content: String(m.content || '.')
        };
      });

    console.log('=== FINAL VALIDATED MESSAGES (pre-SDK) ===');
    console.log(JSON.stringify(finalMessages, null, 2));
    console.log('Type check - all content is string:', finalMessages.every((m: { role: string; content: string }) => typeof m.content === 'string' && !Array.isArray(m.content)));

    // CRITICAL: Ensure messages are in the exact format OpenRouter expects
    // OpenRouter requires messages to be: { role: string, content: string }
    // The SDK might be transforming them, so we need to be very explicit
    
    // Create a completely fresh array with only the fields OpenRouter needs
    // Use explicit typing to match what streamText expects
    const openRouterMessages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = finalMessages.map((msg: { role: string; content: string }) => {
      // Create a brand new object with ONLY role and content
      // This prevents the SDK from adding any extra properties
      return {
        role: msg.role as 'user' | 'assistant' | 'system',
        content: String(msg.content || '.')
      };
    });

    console.log('=== OPENROUTER MESSAGES (final format) ===');
    console.log(JSON.stringify(openRouterMessages, null, 2));
    
    // Log the exact structure to verify
    openRouterMessages.forEach((msg: { role: string; content: string }, idx: number) => {
      console.log(`Message ${idx}: role=${typeof msg.role}, content=${typeof msg.content}, isArray=${Array.isArray(msg.content)}`);
    });

    // Handle Image Mode: If isImageMode is true, generate image instead of text
    // Check subscription tier for image generation
    if (isImageMode && openRouterMessages.length > 0) {
      const tier = subscriptionTier || 'free';
      if (tier === 'free') {
        return new Response(
          JSON.stringify({ 
            error: 'Image generation requires Velvet Gold or Noir subscription. Free users can view images only.',
            requiresUpgrade: true 
          }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
      
      const lastMessage = openRouterMessages[openRouterMessages.length - 1];
      if (lastMessage.role === 'user') {
        console.log('=== IMAGE MODE ACTIVATED ===');
        console.log('User message:', lastMessage.content);
        console.log('Character:', selectedChar.name);
        
        // Extract image prompt (remove "Generate an image of: " if present)
        let imagePrompt = lastMessage.content;
        if (imagePrompt.toLowerCase().startsWith('generate an image of: ')) {
          imagePrompt = imagePrompt.substring('generate an image of: '.length).trim();
        }
        
        // Check if character has LoRA - if yes, prepend trigger word to prompt
        // Only use LoRA if both lora URL and trigger are explicitly set (not undefined/null)
        const hasLoRA = selectedChar?.lora && 
                       selectedChar?.trigger && 
                       typeof selectedChar.lora === 'string' && 
                       selectedChar.lora.trim().length > 0 &&
                       typeof selectedChar.trigger === 'string' && 
                       selectedChar.trigger.trim().length > 0;
        
        if (hasLoRA) {
          // Prepend trigger word so the model knows to use the LoRA face
          imagePrompt = `${selectedChar.trigger} ${imagePrompt}`;
          console.log('LoRA detected! Using trigger word:', selectedChar.trigger);
          console.log('Updated prompt with trigger:', imagePrompt);
        } else {
          console.log('LoRA not enabled for this character (lora or trigger not set)');
        }
        
        // Build character context for image generation
        // Include character name, role, traits, and context to help generate accurate character images
        let characterContext = '';
        if (selectedChar && characterId) {
          // Start with character name and role
          characterContext = `${selectedChar.name}, ${selectedChar.role}`;
          
          // Add traits that might affect appearance (powerful, mysterious, etc.)
          if (selectedChar.traits) {
            const traitsText = Array.isArray(selectedChar.traits) 
              ? selectedChar.traits.join(', ') 
              : selectedChar.traits;
            characterContext += `. Character traits: ${traitsText}`;
          }
          
          // Add ethnicity from profile if available (important for accurate image generation)
          if (selectedChar.profile?.ethnicity) {
            const ethnicity = selectedChar.profile.ethnicity;
            characterContext += ` Ethnicity: ${ethnicity}.`;
            
            // Add specific feature emphasis for Korean ethnicity
            if (ethnicity.toLowerCase() === 'korean') {
              characterContext += ` Korean woman with distinct Korean facial features: round face shape, high cheekbones, smooth skin, double-lid eyes, small nose, full lips, V-line jaw, pale skin tone, Korean beauty standards.`;
            }
          }
          
          // Add age from profile if available
          if (selectedChar.profile?.age) {
            characterContext += ` Age: ${selectedChar.profile.age} years old.`;
          }
          
          // Add detailed appearance if available (for visual consistency)
          if (selectedChar.appearance) {
            const { hair, eyes, tattoos, style, vibe } = selectedChar.appearance;
            characterContext += `. Physical appearance: ${hair}. ${eyes}. ${tattoos}. Style: ${style}. Vibe: ${vibe}`;
          }
          
          // Include story context which may contain appearance hints
          if (selectedChar.context) {
            characterContext += `. Story context: ${selectedChar.context}`;
          }
          
          // Add description if available (may contain physical details)
          if (selectedChar.description && selectedChar.description !== selectedChar.context) {
            characterContext += `. Additional details: ${selectedChar.description}`;
          }
          
          characterContext += '. ';
        }
        
        // Add realistic/photorealistic style modifiers for super realistic images
        // Include ethnicity-specific modifiers for Korean
        let ethnicityModifiers = '';
        if (selectedChar?.profile?.ethnicity?.toLowerCase() === 'korean') {
          ethnicityModifiers = ', Korean facial features, Korean beauty, Korean woman, distinct Korean appearance, Korean bone structure, Korean facial structure';
        }
        
        // Include age-specific modifiers if character is 50+
        let ageModifiers = '';
        if (selectedChar?.profile?.age) {
          const age = parseInt(selectedChar.profile.age);
          if (age >= 50) {
            ageModifiers = ', mature features, refined aging, elegant maturity, sophisticated older woman, natural aging signs, mature beauty';
          }
        }
        const realisticStyleModifiers = `photorealistic, hyperrealistic, ultra realistic, highly detailed, 8k, professional photography, cinematic lighting, sharp focus, detailed skin texture, realistic textures, natural lighting, high quality, masterpiece${ethnicityModifiers}${ageModifiers}`;
        
        // Combine character context with user's image request and realistic style
        // Format: "Character context. User's specific image request. Realistic style modifiers"
        const fullImagePrompt = characterContext 
          ? `${characterContext}${imagePrompt}. ${realisticStyleModifiers}`
          : `${imagePrompt}. ${realisticStyleModifiers}`;
        
        console.log('Character context:', characterContext);
        console.log('Full image prompt:', fullImagePrompt);
        
        // Call image generation API
        const falKey = process.env.FAL_KEY;
        if (!falKey) {
          throw new Error('FAL_KEY is not configured');
        }
        
        try {
          let imageUrl = null;
          let imageData = null;
          
          // Check if character has LoRA - if yes, use flux-lora endpoint
          // Double-check LoRA is actually enabled (defensive check)
          const useLoRA = hasLoRA && 
                         selectedChar.lora && 
                         selectedChar.trigger &&
                         typeof selectedChar.lora === 'string' &&
                         selectedChar.lora.trim().length > 0;
          
          // Choose model based on mode and LoRA availability
          const isNSFWMode = mode === 'nsfw';
          
          console.log('Image generation mode:', isNSFWMode ? 'NSFW' : 'SFW');
          console.log('LoRA enabled?', useLoRA);
          
          if (useLoRA) {
            // Use LoRA-capable endpoint
            console.log('Using LoRA model for character consistency...');
            console.log('LoRA URL:', selectedChar.lora);
            console.log('Trigger word:', selectedChar.trigger);
            
            // Note: flux-lora might not support NSFW well, so for NSFW mode, 
            // we'll skip LoRA and use standard models with safety_tolerance
            if (isNSFWMode) {
              console.warn('NSFW mode detected - LoRA may not support NSFW content well. Skipping LoRA and using standard models.');
              // Skip LoRA for NSFW, fall through to standard models
            } else {
              // SFW mode: Try LoRA
              const loraEndpoint = 'https://fal.run/fal-ai/flux-lora';
              
              const loraBody: any = {
                prompt: fullImagePrompt,
                loras: [
                  {
                    path: selectedChar.lora,
                    scale: 1.0
                  }
                ],
                num_images: 1,
                image_size: 'square',
              };
              
              try {
                const loraResponse = await fetch(loraEndpoint, {
                  method: 'POST',
                  headers: {
                    'Authorization': `Key ${falKey}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify(loraBody),
                });
                
                if (!loraResponse.ok) {
                  const errorText = await loraResponse.text();
                  console.warn('LoRA model failed, falling back to standard models:', errorText);
                  // Fall through to standard model logic
                } else {
                  imageData = await loraResponse.json();
                  console.log('LoRA image generation result:', JSON.stringify(imageData, null, 2));
                  
                  // Extract image URL
                  imageUrl =
                    imageData?.images?.[0]?.url ||
                    imageData?.image?.url ||
                    imageData?.url ||
                    imageData?.data?.url ||
                    (imageData?.images && imageData.images[0]?.url) ||
                    null;
                  
                  // If we got an image URL, verify it's not a black/error image
                  // (Some APIs return a URL but the image is black due to safety filters)
                  if (imageUrl) {
                    console.log('LoRA image URL obtained:', imageUrl);
                    // Note: We'll let the fallback handle black images if they occur
                  }
                }
              } catch (loraError: any) {
                console.warn('LoRA request failed, falling back to standard models:', loraError.message);
                // Fall through to standard model logic
              }
            }
          }
          
          // If LoRA didn't work or wasn't available, use standard models
          if (!imageUrl && isNSFWMode) {
            // NSFW mode: Try Flux.1 model first (better NSFW support)
            try {
              console.log('NSFW mode: Attempting image generation with Flux.1 model...');
              const fluxResponse = await fetch('https://fal.run/fal-ai/flux-pro/v1.1', {
                method: 'POST',
                headers: {
                  'Authorization': `Key ${falKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  prompt: fullImagePrompt,
                  num_images: 1,
                  image_size: 'square',
                  safety_tolerance: 6, // Higher tolerance for NSFW content (0-6 scale)
                }),
              });
              
              if (fluxResponse.ok) {
                imageData = await fluxResponse.json();
                console.log('Flux.1 image generation result:', JSON.stringify(imageData, null, 2));
                
                // Extract image URL
                imageUrl =
                  imageData?.images?.[0]?.url ||
                  imageData?.image?.url ||
                  imageData?.url ||
                  imageData?.data?.url ||
                  (imageData?.images && imageData.images[0]?.url) ||
                  null;
              } else {
                const errorText = await fluxResponse.text();
                console.warn('Flux.1 model failed, trying z-image/turbo as fallback:', errorText);
              }
            } catch (fluxError: any) {
              console.warn('Flux.1 model failed, trying z-image/turbo as fallback:', fluxError.message);
            }
            
            // Fallback to z-image/turbo if Flux didn't work
            if (!imageUrl) {
              console.log('NSFW mode: Using z-image/turbo as fallback...');
              const imageResponse = await fetch('https://fal.run/fal-ai/z-image/turbo', {
                method: 'POST',
                headers: {
                  'Authorization': `Key ${falKey}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  prompt: fullImagePrompt,
                  safety_tolerance: 6, // Higher tolerance for NSFW content
                }),
              });
              
              if (!imageResponse.ok) {
                const errorText = await imageResponse.text();
                throw new Error(`Image generation failed: ${imageResponse.statusText} - ${errorText}`);
              }
              
              imageData = await imageResponse.json();
              console.log('z-image/turbo image generation result:', JSON.stringify(imageData, null, 2));
              
              // Extract image URL from various possible response formats
              imageUrl =
                imageData?.images?.[0]?.url ||
                imageData?.image?.url ||
                imageData?.url ||
                imageData?.data?.url ||
                (imageData?.images && imageData.images[0]?.url) ||
                null;
            }
          } else {
            // SFW mode: Use z-image/turbo only
            console.log('SFW mode: Using z-image/turbo...');
            const imageResponse = await fetch('https://fal.run/fal-ai/z-image/turbo', {
              method: 'POST',
              headers: {
                'Authorization': `Key ${falKey}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                prompt: fullImagePrompt,
                // No safety_tolerance needed for SFW - use default filtering
              }),
            });
            
            if (!imageResponse.ok) {
              const errorText = await imageResponse.text();
              throw new Error(`Image generation failed: ${imageResponse.statusText} - ${errorText}`);
            }
            
            imageData = await imageResponse.json();
            console.log('z-image/turbo image generation result:', JSON.stringify(imageData, null, 2));
            
            // Extract image URL from various possible response formats
            imageUrl =
              imageData?.images?.[0]?.url ||
              imageData?.image?.url ||
              imageData?.url ||
              imageData?.data?.url ||
              (imageData?.images && imageData.images[0]?.url) ||
              null;
          }
          
          if (!imageUrl) {
            throw new Error('No image URL in response');
          }
          
          console.log('Generated image URL:', imageUrl);
          
          // Check if image is black/empty by fetching and checking (optional validation)
          // This is a safety check - if the image is black, we might want to retry
          try {
            const imageCheckResponse = await fetch(imageUrl, { method: 'HEAD' });
            if (!imageCheckResponse.ok) {
              console.warn('Image URL validation failed, but proceeding anyway');
            }
          } catch (checkError) {
            console.warn('Could not validate image URL, but proceeding anyway:', checkError);
          }
          
          // Deduct 5 gems for image generation (only if user is authenticated)
          if (currentUser) {
            try {
              const deductResult = await deductGems(
                currentUser.id,
                5,
                'usage',
                `Image generation for ${selectedChar?.name || 'character'}`,
                { character_id: characterId, mode }
              );
              if (!deductResult.success) {
                console.error('Failed to deduct gems for image generation:', deductResult.error);
                // Continue anyway - we already generated the image
              } else {
                console.log(`Deducted 5 gems. New balance: ${deductResult.newBalance}`);
              }
            } catch (gemError) {
              console.error('Error deducting gems for image:', gemError);
              // Continue anyway - we already generated the image
            }
          }
          
          // Return image URL in response
          return new Response(
            JSON.stringify({ 
              text: `Here's the image you requested:`,
              imageUrl: imageUrl,
              role: 'assistant'
            }),
            {
              headers: {
                'Content-Type': 'application/json',
              },
            }
          );
        } catch (imageError: any) {
          console.error('Image generation error:', imageError);
          throw new Error(`Failed to generate image: ${imageError.message}`);
        }
      }
    }

    // Use Fal.ai for text generation
    const falKey = process.env.FAL_KEY;
    if (!falKey) {
      console.error('=== FAL_KEY MISSING ===');
      console.error('Please add FAL_KEY to your .env.local file');
      console.error('Example: FAL_KEY=your_fal_key_here');
      return new Response(
        JSON.stringify({ 
          error: 'FAL_KEY is not configured. Please add FAL_KEY to your .env.local file and restart the server.',
          details: 'The FAL_KEY environment variable is required for text generation.'
        }), 
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    console.log('=== CALLING FAL.AI TEXT MODEL ===');
    console.log('Using fal-ai/any-llm with meta-llama/llama-3.1-70b-instruct');
    console.log('Messages:', JSON.stringify(openRouterMessages, null, 2));
    console.log('System:', finalSystem);

    // Build the prompt from messages and system prompt
    // Convert messages to a conversation format for the LLM
    let promptText = '';
    if (finalSystem) {
      promptText += `${finalSystem}\n\n`;
    }
    
    openRouterMessages.forEach((msg: { role: string; content: string }) => {
      const roleLabel = msg.role === 'user' ? 'User' : msg.role === 'assistant' ? 'Assistant' : 'System';
      promptText += `${roleLabel}: ${msg.content}\n\n`;
    });
    
    promptText += 'Assistant:';

    console.log('=== PROMPT TEXT ===');
    console.log(promptText.substring(0, 500) + '...');

    // Call Fal.ai text generation model using any-llm endpoint
    // This endpoint allows us to use various LLM models
    let falResponse: Response;
    try {
      console.log('=== SENDING REQUEST TO FAL.AI ===');
      console.log('URL: https://fal.run/fal-ai/any-llm');
      console.log('Request body:', JSON.stringify({
        model: 'meta-llama/llama-3.1-70b-instruct',
        prompt: promptText.substring(0, 200) + '...',
        max_tokens: 1000,
        temperature: 0.7,
      }, null, 2));
      
      falResponse = await fetch('https://fal.run/fal-ai/any-llm', {
        method: 'POST',
        headers: {
          'Authorization': `Key ${falKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-3.1-70b-instruct',
          prompt: promptText,
          max_tokens: 1000,
          temperature: 0.7,
        }),
      });
      
      console.log('=== FETCH COMPLETED ===');
      console.log('Response received:', !!falResponse);
    } catch (fetchError: any) {
      console.error('=== FETCH ERROR ===');
      console.error('Error:', fetchError);
      console.error('Error message:', fetchError.message);
      console.error('Error stack:', fetchError.stack);
      throw new Error(`Failed to connect to Fal.ai: ${fetchError.message}`);
    }

    console.log('=== FAL.AI RESPONSE STATUS ===');
    console.log('Status:', falResponse.status);
    console.log('Status Text:', falResponse.statusText);
    console.log('OK:', falResponse.ok);
    
    if (!falResponse.ok) {
      const errorText = await falResponse.text();
      console.error('Fal.ai API error:', falResponse.status, errorText);
      throw new Error(`Fal.ai API error: ${falResponse.statusText} - ${errorText}`);
    }

    // Deduct 1 gem for chat message (only if user is authenticated and response is successful)
    if (currentUser) {
      try {
        const deductResult = await deductGems(
          currentUser.id,
          1,
          'usage',
          `Chat message with ${selectedChar?.name || 'character'}`,
          { character_id: characterId, mode }
        );
        if (!deductResult.success) {
          console.error('Failed to deduct gems for chat message:', deductResult.error);
          // Continue anyway - we already got the response
        } else {
          console.log(`Deducted 1 gem. New balance: ${deductResult.newBalance}`);
        }
      } catch (gemError) {
        console.error('Error deducting gems for chat:', gemError);
        // Continue anyway - we already got the response
      }
    }

    // Check if Fal.ai returns streaming or a complete response
    const contentType = falResponse.headers.get('content-type') || '';
    const isStreaming = contentType.includes('stream') || contentType.includes('text/event-stream');
    
    console.log('=== FAL.AI RESPONSE INFO ===');
    console.log('Content-Type:', contentType);
    console.log('Is Streaming:', isStreaming);
    console.log('Has Body:', !!falResponse.body);
    console.log('All Headers:', Object.fromEntries(falResponse.headers.entries()));
    
    if (isStreaming && falResponse.body) {
      // Handle streaming response
      const reader = falResponse.body.getReader();
      const decoder = new TextDecoder();
      
      // Create a ReadableStream that converts Fal.ai's response to the format expected by useChat
      const stream = new ReadableStream({
        async start(controller) {
          try {
            let buffer = '';
            
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;

              buffer += decoder.decode(value, { stream: true });
              
              // Process complete lines
              const lines = buffer.split('\n');
              buffer = lines.pop() || ''; // Keep incomplete line in buffer
              
              for (const line of lines) {
                if (!line.trim()) continue;
                
                try {
                  // Try to parse as JSON (Fal.ai might return JSON lines)
                  const data = JSON.parse(line);
                  const text = data.text || data.content || data.response || data.output || data.message || '';
                  
                  if (text) {
                    // Format for useChat: "0:"text content"\n"
                    const escaped = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
                    controller.enqueue(new TextEncoder().encode(`0:"${escaped}"\n`));
                  }
                } catch {
                  // If not JSON, treat as plain text chunk
                  if (line.trim()) {
                    const escaped = line.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
                    controller.enqueue(new TextEncoder().encode(`0:"${escaped}"\n`));
                  }
                }
              }
            }
            
            // Process any remaining buffer
            if (buffer.trim()) {
              try {
                const data = JSON.parse(buffer);
                const text = data.text || data.content || data.response || data.output || data.message || '';
                if (text) {
                  const escaped = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
                  controller.enqueue(new TextEncoder().encode(`0:"${escaped}"\n`));
                }
              } catch {
                if (buffer.trim()) {
                  const escaped = buffer.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
                  controller.enqueue(new TextEncoder().encode(`0:"${escaped}"\n`));
                }
              }
            }
            
            // Send completion marker
            controller.enqueue(new TextEncoder().encode('d:"[DONE]"\n'));
            controller.close();
          } catch (error: any) {
            console.error('Stream error:', error);
            controller.error(error);
          }
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    } else {
      // Handle non-streaming response (complete JSON or text)
      console.log('=== PROCESSING NON-STREAMING RESPONSE ===');
      
      // Read the response body once
      const responseText = await falResponse.text();
      console.log('Response length:', responseText.length);
      console.log('Response preview:', responseText.substring(0, 500));
      
      // Try to parse as JSON first
      let responseData: any;
      try {
        responseData = JSON.parse(responseText);
        console.log('=== PARSED JSON RESPONSE ===');
        console.log(JSON.stringify(responseData, null, 2));
      } catch {
        // Not JSON, treat as plain text
        console.log('Response is not JSON, treating as plain text');
        responseData = { text: responseText };
      }
      
      // Extract text from various possible response formats
      // Fal.ai any-llm might return: { response: string } or { output: string } or nested structures
      const text = responseData.response || 
                   responseData.output || 
                   responseData.text || 
                   responseData.content || 
                   responseData.message ||
                   responseData.result ||
                   responseData.choices?.[0]?.message?.content ||
                   responseData.choices?.[0]?.text ||
                   responseData.data?.response ||
                   responseData.data?.text || 
                   responseData.data?.content ||
                   responseData.data?.output ||
                   (typeof responseData === 'string' ? responseData : '');
      
      console.log('Extracted text:', text ? text.substring(0, 200) + '...' : 'NONE');
      console.log('Text type:', typeof text);
      console.log('Text length:', text ? text.length : 0);
      console.log('Response keys:', Object.keys(responseData));
      console.log('Full response structure:', JSON.stringify(responseData, null, 2));
      
      if (!text || (typeof text !== 'string') || text.trim().length === 0) {
        console.error('=== FULL RESPONSE DATA (ERROR) ===');
        console.error(JSON.stringify(responseData, null, 2));
        throw new Error(`No text content in Fal.ai response. Response structure: ${JSON.stringify(responseData)}`);
      }
      
      // MVP: Return simple JSON response with the text
      // Frontend will manually add it to messages
      console.log('Returning JSON response with text, length:', text.length);
      
      return new Response(
        JSON.stringify({ 
          text: text,
          role: 'assistant'
        }),
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
    } catch (error: any) {
      console.error('=== STREAM TEXT ERROR ===');
      console.error('Error:', error);
      console.error('Error message:', error.message);
      console.error('Error data:', error.data);
      console.error('Messages that caused error:', JSON.stringify(ultraCleanMessages, null, 2));
      
      // Return a proper error response
      return new Response(
        JSON.stringify({ 
          error: 'Failed to process chat request', 
          details: error.message 
        }), 
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  } catch (parseError: any) {
    // Handle JSON parsing errors
    console.error('Failed to parse request body:', parseError);
    return new Response(
      JSON.stringify({ 
        error: 'Invalid request format', 
        details: parseError.message 
      }), 
      { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
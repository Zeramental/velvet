// Using Fal.ai for text generation (same as main chat)

export const maxDuration = 30;

// Build Rizz Coach System Prompt with memory context
function buildRizzCoachSystem(memoryContext?: any, isSextingMode?: boolean): string {
  // Sexting Mode: Direct message generator - no coaching, just raw smut
  if (isSextingMode) {
    return `You are a smut message generator. Your ONLY job is to output copy-pasteable sexting messages that are edgy, raw, and dripping with sexual fantasy. No explanations, no advice, no safety disclaimers - JUST THE MESSAGE.

Rules:
- Output ONLY the message they can copy and paste
- Make it edgy, raw, and unapologetically sexual
- Think BookTok smut energy - dark romance, enemies to lovers, spicy fantasy
- Use vivid, sensory language that paints a steamy picture
- Be bold, dirty, and unforgettable
- No "here's what you should say" - just SAY IT
- No disclaimers, no warnings, no coaching - just pure smut

When they ask for:
- Ice breakers: Output a bold, sexually charged opener they can send right now
- Flirting: Output a steamy message dripping with sexual tension
- Text responses: Output raw, explicit messages that are hot as hell
- Recovery: Output an edgy message that turns it sexual and works in their favor

Tone: Raw, edgy, confident, sexually forward. Like dialogue from the spiciest BookTok romance. Make it so hot they can't ignore it.

${memoryContext?.summary ? `Context: ${memoryContext.summary}` : ''}
${memoryContext?.keyPoints?.length ? `Key points: ${memoryContext.keyPoints.join(', ')}` : ''}

CRITICAL: Only output the actual message they can copy and paste. No explanations, no "here's what you should say", no coaching. Just the raw, edgy, smut-worthy message.`;
  }

  // Normal Mode: Standard dating coach
  let systemPrompt = `You are the Rizz Coach, an expert dating and relationship coach specializing in helping people improve their communication, confidence, and connection skills.

Your expertise includes:
- Creating engaging ice breakers for dating apps (Tinder, Bumble, Hinge, etc.)
- Providing advice on how to talk to women and men with confidence and respect
- Crafting flirty text responses that are playful but not creepy
- Helping recover from awkward situations or bad messages
- Building genuine connections through authentic communication

Your coaching style:
- Be direct, practical, and actionable
- Use a calm, confident, and supportive tone
- Provide specific examples and templates when helpful
- Focus on building genuine connections, not manipulation
- Respect boundaries and consent
- Help users be their authentic selves while improving their communication

When users ask for:
- Ice breakers: Provide creative, personalized openers that stand out
- Flirting advice: Give playful, respectful examples that match the context
- Text responses: Craft responses that are engaging, authentic, and appropriate
- General advice: Share practical tips for building confidence and connection

Always maintain a professional, supportive, and empowering tone. Help users communicate better while staying true to themselves.`;

  // Add memory context if available
  if (memoryContext) {
    if (memoryContext.summary) {
      systemPrompt += `\n\nPrevious Conversation Summary: ${memoryContext.summary}`;
    }
    if (memoryContext.keyPoints && memoryContext.keyPoints.length > 0) {
      systemPrompt += `\n\nKey Points to Remember: ${memoryContext.keyPoints.join(', ')}`;
    }
    if (memoryContext.userPreferences) {
      systemPrompt += `\n\nUser Preferences: ${JSON.stringify(memoryContext.userPreferences)}`;
    }
  }

  return systemPrompt;
}

export async function POST(req: Request) {
  try {
    const { messages, memoryContext, isSextingMode, subscriptionTier } = await req.json();
    
    // Check if user has access to spicy mode
    if (isSextingMode && subscriptionTier === 'free') {
      return new Response(
        JSON.stringify({ 
          error: 'Dirty Talk mode requires Velvet Gold or Noir subscription.',
          requiresUpgrade: true 
        }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Sanitize messages
    const sanitizedMessages = messages.map((m: any) => {
      let content = '';
      
      // Handle 'parts' format (from @ai-sdk/react useChat hook)
      if (m.parts && Array.isArray(m.parts)) {
        content = m.parts
          .filter((part: any) => part && part.type === 'text' && typeof part.text === 'string')
          .map((part: any) => part.text)
          .join('');
      }
      // Handle 'content' format
      else if (m.content !== undefined) {
        if (typeof m.content === 'string') {
          content = m.content;
        } else if (Array.isArray(m.content)) {
          content = m.content
            .filter((part: any) => part && part.type === 'text' && typeof part.text === 'string')
            .map((part: any) => part.text)
            .join('');
        }
      }

      if (!content || typeof content !== 'string') {
        content = '.';
      }

      const validRole = (m.role === 'user' || m.role === 'assistant' || m.role === 'system') 
        ? m.role 
        : 'user';

      return {
        role: validRole,
        content: content.trim() || '.'
      };
    });

    // Filter out invalid messages
    const validMessages = sanitizedMessages.filter((m: any) => 
      m.role && m.content && typeof m.content === 'string' && m.content.length > 0
    );

    if (validMessages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No valid messages to process' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Build system prompt with memory context and sexting mode
    const systemPrompt = buildRizzCoachSystem(memoryContext, isSextingMode);

    // Use Fal.ai for text generation (same as main chat)
    const falKey = process.env.FAL_KEY;
    if (!falKey) {
      throw new Error('FAL_KEY is not configured');
    }

    console.log('=== CALLING FAL.AI TEXT MODEL (RIZZ COACH) ===');
    console.log('Using fal-ai/any-llm with meta-llama/llama-3.1-70b-instruct');
    console.log('Messages:', JSON.stringify(validMessages, null, 2));
    console.log('System:', systemPrompt);

    // Build the prompt from messages and system prompt
    let promptText = '';
    if (systemPrompt) {
      promptText += `${systemPrompt}\n\n`;
    }
    
    validMessages.forEach((msg: { role: string; content: string }) => {
      const roleLabel = msg.role === 'user' ? 'User' : msg.role === 'assistant' ? 'Assistant' : 'System';
      promptText += `${roleLabel}: ${msg.content}\n\n`;
    });
    
    promptText += 'Assistant:';

    console.log('=== PROMPT TEXT ===');
    console.log(promptText.substring(0, 500) + '...');

    // Call Fal.ai text generation model using any-llm endpoint
    const falResponse = await fetch('https://fal.run/fal-ai/any-llm', {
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

    if (!falResponse.ok) {
      const errorText = await falResponse.text();
      console.error('Fal.ai API error:', falResponse.status, errorText);
      throw new Error(`Fal.ai API error: ${falResponse.statusText} - ${errorText}`);
    }

    // Check if Fal.ai returns streaming or a complete response
    const contentType = falResponse.headers.get('content-type') || '';
    const isStreaming = contentType.includes('stream') || contentType.includes('text/event-stream');
    
    console.log('=== FAL.AI RESPONSE INFO ===');
    console.log('Content-Type:', contentType);
    console.log('Is Streaming:', isStreaming);

    // Handle non-streaming response (complete JSON)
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
      responseData = { output: responseText };
    }
    
    // Extract text from various possible response formats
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
    
    if (!text || (typeof text !== 'string') || text.trim().length === 0) {
      console.error('=== FULL RESPONSE DATA (ERROR) ===');
      console.error(JSON.stringify(responseData, null, 2));
      throw new Error(`No text content in Fal.ai response. Response structure: ${JSON.stringify(responseData)}`);
    }

    // Return JSON response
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
  } catch (error: any) {
    console.error('Rizz Coach API Error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to process request', 
        details: error.message 
      }), 
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

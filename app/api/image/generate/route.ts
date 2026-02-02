import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    
    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // Check for FAL_KEY environment variable
    const falKey = process.env.FAL_KEY;
    if (!falKey) {
      console.error("FAL_KEY environment variable is not set");
      return NextResponse.json(
        { 
          error: "Image generation service not configured. Please add FAL_KEY to your .env.local file. Get your key from https://fal.ai/dashboard" 
        },
        { status: 500 }
      );
    }

    console.log("Generating image with prompt:", prompt);
    
    // Try Flux.1 model first (better NSFW support), fallback to z-image/turbo
    let response: Response;
    let imageData: any;
    
    try {
      console.log("Attempting image generation with Flux.1 model...");
      response = await fetch("https://fal.run/fal-ai/flux-pro/v1.1", {
        method: "POST",
        headers: {
          "Authorization": `Key ${falKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt,
          num_images: 1,
          image_size: "square",
          safety_tolerance: 6, // Higher tolerance for NSFW content (0-6 scale)
        }),
      });
      
      if (response.ok) {
        imageData = await response.json();
        console.log("Flux.1 image generation successful");
      } else {
        throw new Error(`Flux.1 failed: ${response.statusText}`);
      }
    } catch (fluxError: any) {
      console.warn("Flux.1 model failed, trying z-image/turbo:", fluxError.message);
      
      // Fallback to z-image/turbo
      response = await fetch("https://fal.run/fal-ai/z-image/turbo", {
        method: "POST",
        headers: {
          "Authorization": `Key ${falKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt,
          safety_tolerance: 6, // Higher tolerance for NSFW content
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Image generation failed: ${response.statusText}`;
        
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.detail || errorJson.message || errorMessage;
        } catch {
          if (errorText) {
            errorMessage = errorText;
          }
        }
        
        console.error("Fal.ai API error:", response.status, errorMessage);
        return NextResponse.json(
          { error: errorMessage },
          { status: response.status }
        );
      }
      
      imageData = await response.json();
    }

    console.log("Image generation result:", JSON.stringify(imageData, null, 2));

    // fal.ai returns different formats, handle them all
    // Common formats:
    // - { images: [{ url: string }] }
    // - { image: { url: string } }
    // - { url: string }
    // - Direct image data
    
    return NextResponse.json(imageData);
  } catch (error: any) {
    console.error("Image generation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate image. Check server logs for details." },
      { status: 500 }
    );
  }
}


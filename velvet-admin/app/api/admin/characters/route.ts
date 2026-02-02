// API route for character management (admin only)
import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const CHARACTERS_FILE = path.join(process.cwd(), '..', 'app', 'data', 'characters.json');

export async function GET() {
  try {
    const fileContents = fs.readFileSync(CHARACTERS_FILE, 'utf8');
    const characters = JSON.parse(fileContents);
    
    return NextResponse.json(characters, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Failed to load characters.json:', error);
    return NextResponse.json(
      { error: 'Failed to load characters' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // If it's an array, replace the entire file
    if (Array.isArray(body)) {
      fs.writeFileSync(CHARACTERS_FILE, JSON.stringify(body, null, 2), 'utf8');
      return NextResponse.json({ success: true, count: body.length });
    }
    
    // If it's a single character, append or update
    const fileContents = fs.readFileSync(CHARACTERS_FILE, 'utf8');
    const characters = JSON.parse(fileContents);
    
    const existingIndex = characters.findIndex((c: any) => c.id === body.id);
    
    if (existingIndex >= 0) {
      // Update existing
      characters[existingIndex] = body;
    } else {
      // Add new
      characters.push(body);
    }
    
    fs.writeFileSync(CHARACTERS_FILE, JSON.stringify(characters, null, 2), 'utf8');
    
    return NextResponse.json({ success: true, character: body });
  } catch (error: any) {
    console.error('Failed to save character:', error);
    return NextResponse.json(
      { error: 'Failed to save character', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: 'Character ID is required' },
        { status: 400 }
      );
    }
    
    const fileContents = fs.readFileSync(CHARACTERS_FILE, 'utf8');
    const characters = JSON.parse(fileContents);
    
    const filtered = characters.filter((c: any) => c.id !== id);
    fs.writeFileSync(CHARACTERS_FILE, JSON.stringify(filtered, null, 2), 'utf8');
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Failed to delete character:', error);
    return NextResponse.json(
      { error: 'Failed to delete character', details: error.message },
      { status: 500 }
    );
  }
}

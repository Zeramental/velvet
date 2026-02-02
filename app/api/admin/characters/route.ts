import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'app/data/characters.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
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

export async function POST(req: Request) {
  try {
    const characters = await req.json();
    
    // Validate it's an array
    if (!Array.isArray(characters)) {
      return NextResponse.json(
        { error: 'Invalid data format. Expected an array.' },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), 'app/data/characters.json');
    
    // Write to file with pretty formatting
    fs.writeFileSync(filePath, JSON.stringify(characters, null, 2), 'utf8');
    
    return NextResponse.json({ success: true, count: characters.length });
  } catch (error) {
    console.error('Failed to save characters.json:', error);
    return NextResponse.json(
      { error: 'Failed to save characters' },
      { status: 500 }
    );
  }
}

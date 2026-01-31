import { NextResponse } from 'next/server';
import { VibeScanner } from '@/lib/scanner';

export async function POST(req: Request) {
  try {
    const { repoUrl } = await req.json();

    // In a real production app, we would:
    // 1. git clone the repo to a temp dir
    // 2. Read all files
    // 3. Delete temp dir
    
    // For this MVP, we will simulate a scan of a "typical" AI-generated project
    // to show the user the experience without needing server-side git right now.
    
    // Simulating file read...
    const mockFiles = {
      'index.js': `
        const apiKey = "sk-123456789"; // Oops
        
        async function updateData() {
          setInterval(async () => {
            await fetch('/api/data');
          }, 1000);
        }

        async function processList(items) {
          for (let item of items) {
            await database.save(item); // N+1 issue
          }
        }
      `
    };

    const result = VibeScanner.scan(mockFiles);

    // Simulate delay for dramatic effect
    await new Promise(r => setTimeout(r, 1500));

    return NextResponse.json(result);

  } catch (error) {
    return NextResponse.json({ error: 'Failed to scan' }, { status: 500 });
  }
}

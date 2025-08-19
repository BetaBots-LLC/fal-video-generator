// /app/api/concat/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { execa } from 'execa';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const runtime = 'nodejs'; // ensure Node runtime

export async function POST(req: NextRequest) {
  const { clips } = await req.json();
  if (!clips?.length) return NextResponse.json({ error: 'No clips' }, { status: 400 });

  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'concat-'));
  try {
    // fetch mp4s locally
    const localPaths: string[] = [];
    let i = 0;
    for (const url of clips) {
      const res = await fetch(url);
      const buf = Buffer.from(await res.arrayBuffer());
      const p = path.join(tmp, `c${i++}.mp4`);
      await fs.writeFile(p, buf);
      localPaths.push(p);
    }

    // make a concat list file
    const listPath = path.join(tmp, 'list.txt');
    await fs.writeFile(
      listPath,
      localPaths.map(p => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'),
      'utf8'
    );

    const out = path.join(tmp, 'out.mp4');
    // simple concat (no re-encode): ensure same codec/params; otherwise use -c:v libx264 -preset veryfast -crf 20
    await execa('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', listPath, '-c', 'copy', out]);

    const file = await fs.readFile(out);
    return new NextResponse(file, {
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': 'inline; filename="open-house.mp4"',
      },
    });
  } finally {
    // cleanup best-effort
    setTimeout(() => fs.rm(tmp, { recursive: true, force: true }), 10_000);
  }
}

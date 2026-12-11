// shotcheck.mjs <png> — distinct-colour count of a screenshot; high = real content, low = blank.
import { execFileSync } from 'node:child_process';
const png = process.argv[2];
const buf = execFileSync('ffmpeg', ['-i', png, '-vf', 'scale=32:20', '-pix_fmt', 'rgb24', '-f', 'rawvideo', 'pipe:1'], { maxBuffer: 1 << 24 });
const colors = new Set();
for (let i = 0; i + 2 < buf.length; i += 3) colors.add((buf[i] << 16) | (buf[i + 1] << 8) | buf[i + 2]);
console.log('distinct colours:', colors.size, '/', 640);
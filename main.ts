// Whitespace Squeezer, Node 22, standard library only.
// Reads the one test file in /input and writes the squeezed text to /output/<id>.out.
// Byte level: 0x20 and 0x09 are blanks, 0x0A ends a line, every other byte is copied as it is.
const fs = require('node:fs');

const IN_DIR = '/input';
const OUT_DIR = '/output';
const WHOLE_LIMIT = 16 * 1024 * 1024;
const CHUNK = 1024 * 1024;

// One buffer, one pass. `ls` is the output offset where the current line started, so
// `o > ls` means the line already holds a character and a blank here is not a leading one.
// A space is written when a blank follows text and removed again if the line ends there.
function squeezeWhole(inp: Buffer): Buffer {
  const n = inp.length;
  const out = Buffer.allocUnsafe(n);
  let o = 0;
  let ls = 0;
  let i = 0;
  while (i < n) {
    const c = inp[i];
    if (c > 32) {
      do {
        out[o++] = inp[i++];
      } while (i < n && inp[i] > 32);
    } else if (c === 10) {
      if (o > ls && out[o - 1] === 32) o--;
      out[o++] = 10;
      ls = o;
      i++;
    } else if (c === 32 || c === 9) {
      do {
        i++;
      } while (i < n && (inp[i] === 32 || inp[i] === 9));
      if (o > ls && out[o - 1] !== 32) out[o++] = 32;
    } else {
      out[o++] = c;
      i++;
    }
  }
  if (o > ls && out[o - 1] === 32) o--;
  return out.subarray(0, o);
}

// The same rules over 1 MiB pieces, for inputs past WHOLE_LIMIT. `start` and `gap` carry
// the line state across a piece so a run or a line split by the boundary still squeezes once.
function squeezeChunks(inFd: number, outFd: number): void {
  const inp = Buffer.allocUnsafe(CHUNK);
  const out = Buffer.allocUnsafe(CHUNK + 1);
  let start = 1;
  let gap = 0;
  for (;;) {
    const got = fs.readSync(inFd, inp, 0, CHUNK, null);
    if (got <= 0) break;
    let o = 0;
    let i = 0;
    while (i < got) {
      const c = inp[i];
      if (c > 32) {
        if (gap) {
          out[o++] = 32;
          gap = 0;
        }
        do {
          out[o++] = inp[i++];
        } while (i < got && inp[i] > 32);
        start = 0;
      } else if (c === 10) {
        out[o++] = 10;
        start = 1;
        gap = 0;
        i++;
      } else if (c === 32 || c === 9) {
        do {
          i++;
        } while (i < got && (inp[i] === 32 || inp[i] === 9));
        if (!start) gap = 1;
      } else {
        if (gap) {
          out[o++] = 32;
          gap = 0;
        }
        out[o++] = c;
        start = 0;
        i++;
      }
    }
    if (o > 0) fs.writeSync(outFd, out, 0, o);
  }
}

const name = fs.readdirSync(IN_DIR)[0];
if (name === undefined) process.exit(0);
const inPath = IN_DIR + '/' + name;
const outPath = OUT_DIR + '/' + name.slice(0, -3) + '.out';
const fd = fs.openSync(inPath, 'r');
if (fs.fstatSync(fd).size <= WHOLE_LIMIT) {
  const squeezed = squeezeWhole(fs.readFileSync(fd));
  fs.closeSync(fd);
  fs.writeFileSync(outPath, squeezed);
} else {
  const outFd = fs.openSync(outPath, 'w');
  squeezeChunks(fd, outFd);
  fs.closeSync(fd);
  fs.closeSync(outFd);
}

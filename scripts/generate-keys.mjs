const ALLOWED_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SECRET_SALT = 'nezavisimy-pisatel-pro-license-2026';

function computeChecksum(block1, block2) {
  const input = `${block1}-${block2}${SECRET_SALT}`;
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash) + input.charCodeAt(i);
    hash = hash & hash;
  }
  const h = Math.abs(hash);
  let result = '';
  for (let i = 0; i < 4; i++) {
    result += ALLOWED_CHARS[(h >> (i * 6)) % ALLOWED_CHARS.length];
  }
  return result;
}

function generateRandomBlock() {
  let result = '';
  for (let i = 0; i < 4; i++) {
    result += ALLOWED_CHARS[Math.floor(Math.random() * ALLOWED_CHARS.length)];
  }
  return result;
}

const fs = await import('node:fs');
const path = await import('node:path');

const keys = new Set();
while (keys.size < 100) {
  const b1 = generateRandomBlock();
  const b2 = generateRandomBlock();
  const checksum = computeChecksum(b1, b2);
  keys.add(`NP-${b1}-${b2}-${checksum}`);
}

const root = path.resolve('keys.txt');
fs.writeFileSync(root, [...keys].join('\n') + '\n');
console.log(`Generated ${keys.size} keys in keys.txt`);

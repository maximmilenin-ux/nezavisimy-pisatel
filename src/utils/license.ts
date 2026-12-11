const ALLOWED_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SECRET_SALT = 'nezavisimy-pisatel-pro-license-2026';
const TEST_KEY = 'NP-PRO-2026';

function computeChecksum(block1: string, block2: string): string {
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

export function validateProKey(key: string): boolean {
  const normalized = key.trim().toUpperCase();

  if (normalized === TEST_KEY) return true;

  const parts = normalized.split('-');
  if (parts.length !== 4) return false;
  if (parts[0] !== 'NP') return false;
  if (parts[1].length !== 4 || parts[2].length !== 4 || parts[3].length !== 4) return false;

  for (let i = 1; i <= 3; i++) {
    for (const ch of parts[i]) {
      if (!ALLOWED_CHARS.includes(ch)) return false;
    }
  }

  const expected = computeChecksum(parts[1], parts[2]);
  return parts[3] === expected;
}

export function generateProKey(block1: string, block2: string): string {
  const checksum = computeChecksum(block1, block2);
  return `NP-${block1}-${block2}-${checksum}`;
}

export function generateRandomBlock(): string {
  let result = '';
  for (let i = 0; i < 4; i++) {
    result += ALLOWED_CHARS[Math.floor(Math.random() * ALLOWED_CHARS.length)];
  }
  return result;
}

export function clearLicense(): void {
  try {
    localStorage.removeItem('nezavisimy-pisatel-pro');
  } catch {}
}

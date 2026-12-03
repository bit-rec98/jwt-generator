import { randomBytes } from 'node:crypto';

// Minimum key size, in bytes, for each algorithm (RFC 7518, section 3.2).
export const ALGORITHMS = { HS256: 32, HS384: 48, HS512: 64 };
export const FORMATS = ['base64url', 'base64', 'hex'];

export function generateSecret(algorithm = 'HS256', format = 'base64url') {
  if (!Object.hasOwn(ALGORITHMS, algorithm)) {
    throw new Error(`Unknown algorithm "${algorithm}". Use: ${Object.keys(ALGORITHMS).join(', ')}`);
  }
  if (!FORMATS.includes(format)) {
    throw new Error(`Unknown format "${format}". Use: ${FORMATS.join(', ')}`);
  }

  const bytes = randomBytes(ALGORITHMS[algorithm]);
  try {
    return bytes.toString(format);
  } finally {
    bytes.fill(0);
  }
}

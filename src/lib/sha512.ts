// SHA-512 collision status, algorithm selector and checksum helpers.
// Facts are taken from IACR ePrint 2026/3595 (Yuan & Yu, Tsinghua University),
// FIPS 180-4 / FIPS 202 and RFC 9106, checked on 2026-12-29.

export const SHA512_VERIFIED = '2026-12-29';

export const SHA512_PAPER = {
  title: 'New Collision Attacks on SHA-512',
  authors: 'Sitong Yuan, Hongbo Yu (Tsinghua University)',
  venue: 'IACR Cryptology ePrint Archive, Paper 2026/3595',
  url: 'https://eprint.iacr.org/2026/3595',
  received: '2026-12-23',
  approved: '2026-12-25',
  note: 'Preprint. ePrint approval is not peer review.',
};

export const SHA512_STEPS = {
  total: 80,
  practical: 38,
  theoretical: 39,
  untouched: 42,
  previousPractical: 36,
};

export interface CollisionRow {
  steps: number;
  label: string;
  kind: 'practical' | 'theoretical' | 'full';
  time: string;
  memory: string;
  previous: string;
  note: string;
}

export const COLLISION_ROWS: CollisionRow[] = [
  {
    steps: 37,
    label: '37 steps',
    kind: 'practical',
    time: '2^52.39 compressions',
    memory: '99.29 MiB',
    previous: '2^75.2 (theoretical)',
    note: 'First practical standard-IV collision; concrete colliding message pair.',
  },
  {
    steps: 38,
    label: '38 steps',
    kind: 'practical',
    time: '2^53.58 compressions',
    memory: '7.06 GiB',
    previous: '2^99.0 (theoretical)',
    note: 'Practical standard-IV collision; concrete colliding message pair.',
  },
  {
    steps: 39,
    label: '39 steps',
    kind: 'theoretical',
    time: '2^93.01 compressions',
    memory: '40 MiB',
    previous: '~2^101',
    note: 'Theoretical estimate; concrete example is a semi-free-start collision, not a standard-IV attack.',
  },
  {
    steps: 80,
    label: '80 steps (real SHA-512)',
    kind: 'full',
    time: 'No known collision attack',
    memory: '—',
    previous: '—',
    note: 'Full SHA-512 has 80 steps. 42 steps remain beyond the practical result.',
  },
];

export type UseCaseStatus = 'safe' | 'watch' | 'change';

export interface ShaUseCase {
  id: string;
  icon: string;
  label: string;
  short: string;
  status: UseCaseStatus;
  verdict: string;
  detail: string;
  action: string;
}

export const USE_CASES: ShaUseCase[] = [
  {
    id: 'tls',
    icon: '🔒',
    label: 'TLS / HTTPS / certificates',
    short: 'TLS 1.3, PKI',
    status: 'safe',
    verdict: 'No action',
    detail:
      'TLS 1.3 handshake suites use SHA-256 or SHA-384 (a truncated SHA-512 variant), and certificates are typically signed with SHA-256 or SHA-384. Forging a certificate needs a chosen-prefix collision on the full hash — not a 38-step reduced-round collision.',
    action: 'Keep your TLS configuration and renew certificates as usual.',
  },
  {
    id: 'ssh',
    icon: '🔑',
    label: 'SSH Ed25519 keys',
    short: 'ssh-keygen -t ed25519',
    status: 'safe',
    verdict: 'No action',
    detail:
      'Ed25519 uses SHA-512 internally, but PureEdDSA is designed so hash collisions do not break it (RFC 8032). The reduced-round result also leaves full 80-step SHA-512 untouched.',
    action: 'Nothing to do — do not rotate keys because of this paper.',
  },
  {
    id: 'hmac',
    icon: '🪪',
    label: 'HMAC-SHA512 / HS512 JWT / API signing',
    short: 'HMAC, JWT HS512',
    status: 'safe',
    verdict: 'No action',
    detail:
      'HMAC security does not depend on collision resistance, and this attack does not produce HMAC forgeries. HS512 JWTs, request signing and TOTP with SHA-512 are unaffected.',
    action: 'No change needed.',
  },
  {
    id: 'checksum',
    icon: '📦',
    label: 'File checksums / sha512sum verification',
    short: 'sha512sum, downloads',
    status: 'safe',
    verdict: 'No action',
    detail:
      'Verifying a download against a published SHA-512 checksum is an integrity / second-preimage check. A collision attack requires the attacker to create both files; it does not let someone swap a file past a published digest.',
    action: 'Keep verifying downloads; compare with the publisher’s signed manifest where available.',
  },
  {
    id: 'signing',
    icon: '✍️',
    label: 'Code signing / document signatures',
    short: 'Sign-then-hash',
    status: 'watch',
    verdict: 'Watch — no emergency',
    detail:
      'Full 80-step SHA-512 is still collision-resistant, so there is no urgent rotation. But reduced-round collision records are moving fast: build crypto-agility (algorithm ID / version byte) into anything you design so the hash can be swapped by config later.',
    action: 'Plan algorithm agility; do not run an emergency migration today.',
  },
  {
    id: 'shadow',
    icon: '🐧',
    label: 'Linux shadow password hashes ($6$)',
    short: '/etc/shadow sha512crypt',
    status: 'change',
    verdict: 'Change — but not for this paper',
    detail:
      'The $6$ prefix in /etc/shadow is sha512crypt (salted, iterated), not raw SHA-512. A collision attack does not crack passwords — but sha512crypt is fast on GPUs and has been replaced as a default by yescrypt on Debian, Ubuntu and Fedora.',
    action: 'Switch new hashes to yescrypt (or Argon2id) and rehash on next login.',
  },
  {
    id: 'raw-password',
    icon: '🔓',
    label: 'Plain SHA-512 for passwords',
    short: 'Raw or once-salted SHA-512',
    status: 'change',
    verdict: 'Change now',
    detail:
      'Raw SHA-512 is built for speed; GPUs can try billions of guesses per second. Salted fast hashes do not fix that. Stores should use a slow, memory-hard password KDF with a unique salt.',
    action: 'Use Argon2id (RFC 9106); scrypt, bcrypt or yescrypt are acceptable alternatives.',
  },
  {
    id: 'kdf',
    icon: '🧬',
    label: 'BIP-39 / PBKDF2-HMAC-SHA-512 key derivation',
    short: 'Wallets, PBKDF2, HKDF',
    status: 'safe',
    verdict: 'No action',
    detail:
      'BIP-39 seed derivation and PBKDF2-HMAC-SHA-512 use HMAC-SHA-512 as a keyed PRF. Collision attacks do not break HMAC or PBKDF2, and the attack does not apply to these constructions.',
    action: 'None — keep the standard derivation paths.',
  },
];

export const USE_CASE_BY_ID: Record<string, ShaUseCase> = Object.fromEntries(USE_CASES.map((u) => [u.id, u]));

export interface UseCaseSummary {
  selected: number;
  safe: number;
  watch: number;
  change: number;
  tone: 'empty' | 'safe' | 'watch' | 'change';
  headline: string;
}

export function summarizeUseCases(ids: string[]): UseCaseSummary {
  const picked = USE_CASES.filter((u) => ids.includes(u.id));
  const safe = picked.filter((u) => u.status === 'safe').length;
  const watch = picked.filter((u) => u.status === 'watch').length;
  const change = picked.filter((u) => u.status === 'change').length;
  if (picked.length === 0) {
    return {
      selected: 0,
      safe: 0,
      watch: 0,
      change: 0,
      tone: 'empty',
      headline: 'Pick what you use SHA-512 for to get a per-use verdict.',
    };
  }
  if (change > 0 && (safe > 0 || watch > 0)) {
    return {
      selected: picked.length,
      safe,
      watch,
      change,
      tone: 'change',
      headline: 'SHA-512 uses: no action from the collision paper; upgrade password hashing separately.',
    };
  }
  if (change > 0) {
    return {
      selected: picked.length,
      safe,
      watch,
      change,
      tone: 'change',
      headline: 'Change password hashing — not because of this collision paper.',
    };
  }
  if (watch > 0) {
    return {
      selected: picked.length,
      safe,
      watch,
      change,
      tone: 'watch',
      headline: watch > 1 || safe > 0
        ? 'No emergency migration today; keep signing designs crypto-agile.'
        : 'Keep an eye on crypto-agility; no emergency migration today.',
    };
  }
  return {
    selected: picked.length,
    safe,
    watch,
    change,
    tone: 'safe',
    headline: 'No action needed — your selected use is unaffected by the 38-step collision result.',
  };
}

export interface ShaAlgorithm {
  id: string;
  name: string;
  standard: string;
  output: string;
  block: string;
  rounds: string;
  structure: string;
  status: string;
  use: string;
  avoid: string;
  statusTone: 'ok' | 'warn' | 'neutral';
}

export const ALGORITHMS: ShaAlgorithm[] = [
  {
    id: 'sha512',
    name: 'SHA-512',
    standard: 'FIPS 180-4',
    output: '512-bit (128 hex)',
    block: '1024-bit block',
    rounds: '80',
    structure: 'Merkle–Damgård',
    status: 'Full 80 steps unbroken; 38-step practical collision (Dec 2026)',
    use: 'Protocols naming SHA-512, HMAC / PBKDF2 building block, release checksums, 64-bit native hashing',
    avoid: 'Password storage; secret-prefix MACs (length-extension risk)',
    statusTone: 'ok',
  },
  {
    id: 'sha256',
    name: 'SHA-256',
    standard: 'FIPS 180-4',
    output: '256-bit (64 hex)',
    block: '512-bit block',
    rounds: '64',
    structure: 'Merkle–Damgård',
    status: 'Full 64 steps unbroken; hardware-accelerated on most x86 and ARM',
    use: 'TLS, certificates, JWT, blockchain, general-purpose hashing with SHA-NI speed',
    avoid: 'Password storage',
    statusTone: 'ok',
  },
  {
    id: 'sha384',
    name: 'SHA-384',
    standard: 'FIPS 180-4',
    output: '384-bit (96 hex)',
    block: '1024-bit block',
    rounds: '80',
    structure: 'Truncated SHA-512',
    status: 'Full 80 steps unbroken; truncated SHA-512 variant',
    use: 'TLS 1.3 suites, high-security protocols, certificates',
    avoid: 'Password storage',
    statusTone: 'ok',
  },
  {
    id: 'sha512-256',
    name: 'SHA-512/256',
    standard: 'FIPS 180-4',
    output: '256-bit (64 hex)',
    block: '1024-bit block',
    rounds: '80',
    structure: 'Truncated SHA-512 (distinct IV)',
    status: 'Full 80 steps unbroken; truncation hides the internal state',
    use: '256-bit digest on 64-bit systems, non-secret-prefix MAC alternative, avoids length extension',
    avoid: 'Treating it as SHA-512 cut in half (different IV)',
    statusTone: 'ok',
  },
  {
    id: 'sha3-512',
    name: 'SHA3-512',
    standard: 'FIPS 202',
    output: '512-bit (128 hex)',
    block: '576-bit rate (1600-bit state)',
    rounds: '24',
    structure: 'Keccak sponge',
    status: 'No practical collision on full SHA3-512; different design family from SHA-2',
    use: 'Algorithm diversification, long-term designs, no length-extension by construction',
    avoid: 'Expecting SHA-NI hardware speed',
    statusTone: 'ok',
  },
  {
    id: 'blake3',
    name: 'BLAKE3',
    standard: 'Not NIST / FIPS',
    output: '256-bit default (XOF)',
    block: '64-byte chunks (Merkle tree)',
    rounds: '7 per compression',
    structure: 'Merkle tree (BLAKE2s-derived)',
    status: 'No known practical collision; fast and parallel, but not a NIST FIPS standard',
    use: 'Huge files, high-throughput non-FIPS systems, embedded / parallel hashing',
    avoid: 'FIPS-regulated contexts or protocols that mandate SHA-2 / SHA-3',
    statusTone: 'neutral',
  },
  {
    id: 'argon2id',
    name: 'Argon2id',
    standard: 'RFC 9106 (PHC winner)',
    output: 'Variable (e.g. 256-bit)',
    block: 'n/a — memory-hard',
    rounds: 'Tunable memory / time / parallelism',
    structure: 'Password KDF',
    status: 'Not a general-purpose hash; salted, memory-hard password hashing',
    use: 'Password storage, password-based key derivation',
    avoid: 'File checksums, signatures, protocol hashing',
    statusTone: 'neutral',
  },
];

export const ALGORITHM_BY_ID: Record<string, ShaAlgorithm> = Object.fromEntries(ALGORITHMS.map((a) => [a.id, a]));

export interface SelectorGoal {
  id: string;
  label: string;
  desc: string;
}

export const SELECTOR_GOALS: SelectorGoal[] = [
  { id: 'general', label: 'General hashing', desc: 'API payloads, IDs, data integrity' },
  { id: 'fips', label: 'FIPS / NIST', desc: 'Regulated or NIST-mandated context' },
  { id: 'diversity', label: 'Algorithm diversity', desc: 'Long-term archive or hedging SHA-2' },
  { id: 'password', label: 'Password storage', desc: 'User passwords in a database' },
  { id: 'speed', label: 'Large files / throughput', desc: 'Hashing big files, non-FIPS OK' },
  { id: 'tls', label: 'TLS / certificates', desc: 'HTTPS, PKI, handshake design' },
];

export interface GoalRecommendation {
  goal: string;
  pick: string;
  runnerUp: string;
  avoid: string;
  why: string;
}

export const GOAL_RECOMMENDATIONS: Record<string, GoalRecommendation> = {
  general: {
    goal: 'general',
    pick: 'sha256',
    runnerUp: 'sha512',
    avoid: 'Password hashes',
    why: 'SHA-256 is unbroken, hardware-accelerated on most x86 and ARM, and what libraries, TLS and certificate tooling expect. Pick SHA-512 when a protocol asks for it or you are on 64-bit software without SHA-256 acceleration.',
  },
  fips: {
    goal: 'fips',
    pick: 'sha256',
    runnerUp: 'sha3-512',
    avoid: 'blake3',
    why: 'SHA-256, SHA-384 and SHA-512 are FIPS 180-4; SHA3-512 is FIPS 202. BLAKE3 and Argon2id are not NIST-approved hashes. Follow your compliance list first, then prefer SHA-256 for speed or SHA3-512 for a different design family.',
  },
  diversity: {
    goal: 'diversity',
    pick: 'sha3-512',
    runnerUp: 'sha512-256',
    avoid: 'Single-family dependency on SHA-2',
    why: 'SHA3-512 uses the Keccak sponge instead of SHA-2’s Merkle–Damgård construction, so a future SHA-2 weakness does not take both families down. Store an algorithm ID / version byte so switching later is a config change, not a rewrite.',
  },
  password: {
    goal: 'password',
    pick: 'argon2id',
    runnerUp: 'yescrypt / scrypt / bcrypt',
    avoid: 'sha512',
    why: 'Passwords need a slow, salted, memory-hard KDF. Argon2id (RFC 9106) is the Password Hashing Competition winner; Debian, Ubuntu and Fedora already default shadow hashes to yescrypt. Never use raw SHA-512 or even a single salted round.',
  },
  speed: {
    goal: 'speed',
    pick: 'blake3',
    runnerUp: 'sha256',
    avoid: 'BLAKE3 when FIPS is required',
    why: 'BLAKE3 is a parallel Merkle-tree hash that saturates modern CPUs and hashes huge files quickly. If you must stay NIST-approved, use SHA-256 with SHA-NI acceleration instead — and remember disk I/O often dominates file hashing.',
  },
  tls: {
    goal: 'tls',
    pick: 'sha384',
    runnerUp: 'sha256',
    avoid: 'Hand-rolled transcript hashes',
    why: 'Use what TLS and your library negotiate: TLS 1.3 suites pair AES-128 with SHA-256 and AES-256 with SHA-384; certificates are typically signed with SHA-256 or SHA-384. Do not hand-roll the handshake transcript hash.',
  },
};

export type DigestAlgorithm = 'SHA-512' | 'SHA-256' | 'SHA-384';

export const KNOWN_VECTORS: Record<string, Record<DigestAlgorithm, string>> = {
  abc: {
    'SHA-512': 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
    'SHA-256': 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    'SHA-384': 'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7',
  },
  'hello world': {
    'SHA-512': '309ecc489c12d6eb4cc40f50c902f2b4d0ed77ee511a7c7a9bcd3ca86d4cd86f989dd35bc5ff499670da34255b45b0cfd830e81f605dcf7dc5542e93ae9cd76f',
    'SHA-256': 'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
    'SHA-384': 'fdbd8e75a67f29f701a4e040385e2e23986303ea10239211af907fcbb83578b3e417cb71ce646efd0819dd8c088de1bd',
  },
  'The quick brown fox jumps over the lazy dog': {
    'SHA-512': '07e547d9586f6a73f73fbac0435ed76951218fb7d0c8d788a309d785436bbb642e93a252a954f23912547d1e8a3b5ed6e1bfd7097821233fa0538f3db854fee6',
    'SHA-256': 'd7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592',
    'SHA-384': 'ca737f1014a48f4c0b6dd43cb177b0afd9e5169367544c494011e3317dbf9a509cb1e5dc1e85a941bbee3d7f2afbc9b1',
  },
};

export const VECTOR_PRESETS = ['abc', 'hello world', 'The quick brown fox jumps over the lazy dog'];

export type OutputFormat = 'hex' | 'base64';

export function formatHex(hex: string, uppercase: boolean): string {
  return uppercase ? hex.toUpperCase() : hex.toLowerCase();
}

export function hexToBase64(hex: string): string {
  const clean = hex.replace(/\s+/g, '').toLowerCase();
  if (!/^[0-9a-f]+$/.test(clean) || clean.length % 2 !== 0) return '';
  let bin = '';
  for (let i = 0; i < clean.length; i += 2) {
    bin += String.fromCharCode(parseInt(clean.slice(i, i + 2), 16));
  }
  return btoa(bin);
}

export function formatDigest(hex: string, format: OutputFormat, uppercase: boolean): string {
  return format === 'base64' ? hexToBase64(hex) : formatHex(hex, uppercase);
}

export interface ParsedChecksum {
  hex: string | null;
  format: 'hex' | 'base64' | 'invalid';
}

/**
 * Accepts a plain SHA-512 hex digest (lower/upper, spaces or colons),
 * a whole SHA512SUMS line ("<hash>  file.iso"), a BSD-style line
 * ("SHA512 (file.iso) = <hash>") or a Base64 64-byte digest.
 */
export function normalizeSha512Checksum(raw: string): ParsedChecksum {
  let text = String(raw ?? '').trim();
  if (!text) return { hex: null, format: 'invalid' };
  // BSD style: SHA512 (file) = hash
  if (/^SHA[- ]?512\s*\(.*\)\s*=/i.test(text)) {
    text = text.slice(text.lastIndexOf('=') + 1).trim();
  }
  // SHA512SUMS line: hash [ *]filename -> take first token when it looks like a digest
  const firstToken = text.split(/\s+/)[0] ?? '';
  if (/^[0-9a-fA-F]{128}$/.test(firstToken)) {
    return { hex: firstToken.toLowerCase(), format: 'hex' };
  }
  // Spaced or colon-separated hex (certutil prints "AB CD ...")
  const compact = text.replace(/[\s:]/g, '');
  if (/^[0-9a-fA-F]{128}$/.test(compact)) {
    return { hex: compact.toLowerCase(), format: 'hex' };
  }
  // Base64: 64 bytes -> 88 chars with '==' padding, or unpadded 86
  if (/^[A-Za-z0-9+/]{86}(==)?$/.test(compact)) {
    try {
      const padded = compact.endsWith('==') ? compact : compact + '==';
      const bin = atob(padded);
      if (bin.length === 64) {
        let hex = '';
        for (let i = 0; i < bin.length; i++) hex += bin.charCodeAt(i).toString(16).padStart(2, '0');
        return { hex, format: 'base64' };
      }
    } catch {
      return { hex: null, format: 'invalid' };
    }
  }
  return { hex: null, format: 'invalid' };
}

export function compareSha512Checksum(expectedRaw: string, actualHex: string): 'match' | 'mismatch' | 'invalid' {
  const parsed = normalizeSha512Checksum(expectedRaw);
  if (!parsed.hex) return 'invalid';
  return parsed.hex === actualHex.toLowerCase() ? 'match' : 'mismatch';
}

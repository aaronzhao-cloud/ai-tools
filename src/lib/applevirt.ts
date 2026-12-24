// Mac virtualization options and a small rule-based picker.
// Every price and capability checked against official vendor pages on 2026-12-24.

export type VirtNeed = 'windows-apps' | 'linux-vm' | 'macos-vm' | 'containers' | 'build-app';
export type VirtBudget = 'free' | 'paid';
export type VirtUse = 'personal' | 'commercial' | 'team';
export type VirtOptionId = 'apple-virtualization' | 'utm' | 'orbstack' | 'docker-desktop' | 'parallels';

export type VirtAnswers = {
  need: VirtNeed;
  budget: VirtBudget;
  use: VirtUse;
};

export type VirtOption = {
  id: VirtOptionId;
  name: string;
  maker: string;
  tagline: string;
  priceLabel: string;
  priceDetail: string;
  /** Annual list cost for sorting; 0 for free/open-source/framework. */
  annualCost: number;
  freeTier: boolean;
  gui: boolean;
  cli: boolean;
  /** Workload support shown in the comparison matrix. */
  windows: boolean;
  linuxVm: boolean;
  macosVm: boolean;
  containers: boolean;
  snapshots: boolean;
  source: string;
  sourceLabel: string;
  bestFor: string;
  needScores: Record<VirtNeed, number>;
  chooseIf: Record<VirtNeed, string>;
};

export const VIRT_NEEDS: { id: VirtNeed; label: string; short: string }[] = [
  { id: 'windows-apps', label: 'Windows apps', short: 'Run Windows 11 apps on an Apple silicon Mac' },
  { id: 'linux-vm', label: 'Linux VM', short: 'Run a full Linux machine for dev work' },
  { id: 'macos-vm', label: 'macOS VM', short: 'Run another macOS install for testing' },
  { id: 'containers', label: 'Containers', short: 'Docker / Kubernetes workloads on Mac' },
  { id: 'build-app', label: 'Build a VM app', short: 'Embed a VM inside my own Mac app' },
];

export const VIRT_OPTIONS: VirtOption[] = [
  {
    id: 'apple-virtualization',
    name: 'Apple Virtualization framework',
    maker: 'Apple',
    tagline: 'Native macOS framework (API) for building and running macOS or Linux VMs; no app included.',
    priceLabel: 'Free with macOS',
    priceDetail: 'Included in macOS 11+ as a developer framework. You write Swift/Objective-C against Xcode; there is no standalone app.',
    annualCost: 0,
    freeTier: true,
    gui: false,
    cli: false,
    windows: false,
    linuxVm: true,
    macosVm: true,
    containers: false,
    snapshots: true,
    source: 'https://developer.apple.com/documentation/virtualization',
    sourceLabel: 'Apple Developer — Virtualization',
    bestFor: 'Mac developers embedding VMs in their own app',
    needScores: { 'windows-apps': 0, 'linux-vm': 3, 'macos-vm': 4, containers: 1, 'build-app': 5 },
    chooseIf: {
      'windows-apps': 'Not the right tool: the framework runs macOS and Linux guests, not Windows.',
      'linux-vm': 'A low-level path to Linux VMs, but you build the UI and device config yourself.',
      'macos-vm': 'Native macOS guest support with Apple-silicon virtualization and state save/restore APIs.',
      containers: 'Too low-level for containers — use OrbStack or Docker Desktop.',
      'build-app': 'The framework to embed: high-level Swift APIs for VM lifecycle, devices, networking and state restore.',
    },
  },
  {
    id: 'utm',
    name: 'UTM',
    maker: 'Turing Software',
    tagline: 'Free, open-source Mac app built on QEMU and Apple Virtualization; Windows, Linux, macOS and classic systems.',
    priceLabel: 'Free · $9.99 Mac App Store',
    priceDetail: 'Free and open source from mac.getutm.app or GitHub. The Mac App Store version costs $9.99 one-time with identical features and automatic updates.',
    annualCost: 0,
    freeTier: true,
    gui: true,
    cli: true,
    windows: true,
    linuxVm: true,
    macosVm: true,
    containers: false,
    snapshots: true,
    source: 'https://mac.getutm.app/',
    sourceLabel: 'UTM — official site',
    bestFor: 'Free, flexible VMs including Windows 11 Arm and macOS guests',
    needScores: { 'windows-apps': 3, 'linux-vm': 4, 'macos-vm': 5, containers: 1, 'build-app': 1 },
    chooseIf: {
      'windows-apps': 'Runs Windows 11 Arm, but setup and a Windows licence are on you; no Harmony-style Mac integration.',
      'linux-vm': 'Free GUI with QEMU and Apple Virtualization backends, snapshots and utmctl scripting.',
      'macos-vm': 'Best free pick for macOS guests on Apple silicon (requires Apple silicon and macOS Monterey or later).',
      containers: 'Can run a Linux VM and Docker inside it, but it is manual; a container-first app is simpler.',
      'build-app': 'An app, not an embedding SDK — use Apple Virtualization framework in your own product.',
    },
  },
  {
    id: 'orbstack',
    name: 'OrbStack',
    maker: 'Orbital Labs',
    tagline: 'Native Swift Mac app for Docker containers, Kubernetes and Linux machines with low overhead.',
    priceLabel: 'Free personal · Pro $8/user/mo',
    priceDetail: 'Free for personal, non-commercial use. Pro is $8 per user/month billed annually ($96/year) and is required for commercial use; Enterprise adds SSO and invoicing.',
    annualCost: 96,
    freeTier: true,
    gui: true,
    cli: true,
    windows: false,
    linuxVm: true,
    macosVm: false,
    containers: true,
    snapshots: false,
    source: 'https://orbstack.dev/pricing',
    sourceLabel: 'OrbStack — pricing',
    bestFor: 'Mac developers running containers and Linux machines fast',
    needScores: { 'windows-apps': 0, 'linux-vm': 5, 'macos-vm': 0, containers: 5, 'build-app': 0 },
    chooseIf: {
      'windows-apps': 'No Windows guest support — it targets containers and Linux.',
      'linux-vm': 'Full Linux machines with SSH, Rosetta x86 emulation and quick setup from the menu bar or CLI.',
      'macos-vm': 'No macOS guest support.',
      containers: 'Drop-in Docker Desktop alternative built for Mac, with Kubernetes, Rosetta x86 containers and low resource use.',
      'build-app': 'No embedding API — it is an end-user app.',
    },
  },
  {
    id: 'docker-desktop',
    name: 'Docker Desktop',
    maker: 'Docker',
    tagline: 'Cross-platform container desktop with Docker Engine, Compose, Kubernetes and Hub integration.',
    priceLabel: 'Personal free · Pro from $9/mo',
    priceDetail: 'Free for personal use, education, non-commercial open source and small businesses (<250 employees and <$10M annual revenue). Pro $11/user/mo monthly or $9 annual; Team $16/$15; Business $24/user/mo.',
    annualCost: 108,
    freeTier: true,
    gui: true,
    cli: true,
    windows: false,
    linuxVm: false,
    macosVm: false,
    containers: true,
    snapshots: false,
    source: 'https://www.docker.com/pricing/',
    sourceLabel: 'Docker — pricing',
    bestFor: 'Standard container workflow across Mac, Windows and Linux teams',
    needScores: { 'windows-apps': 0, 'linux-vm': 2, 'macos-vm': 0, containers: 5, 'build-app': 0 },
    chooseIf: {
      'windows-apps': 'Containers only — it does not run a Windows desktop guest.',
      'linux-vm': 'Runs a managed Linux VM for containers; not a general-purpose Linux desktop VM.',
      'macos-vm': 'No macOS guest support.',
      containers: 'The safe cross-platform default with Docker Engine, Compose, Kubernetes and Hub pull limits on the paid tiers.',
      'build-app': 'No VM embedding API.',
    },
  },
  {
    id: 'parallels',
    name: 'Parallels Desktop',
    maker: 'Parallels (Alludo)',
    tagline: 'Paid desktop VM app focused on Windows 11 Arm integration, 3D acceleration and macOS sharing.',
    priceLabel: 'From $99.99/yr list',
    priceDetail: 'List prices: Standard $99.99/yr (promo $54.99 at check; one-time $219.99), Pro $119.99/yr (promo $65.99; CLI, 128GB vRAM, 32 vCPUs), Business $149.99/yr (promo $97.49). Windows licence separate.',
    annualCost: 99.99,
    freeTier: false,
    gui: true,
    cli: true,
    windows: true,
    linuxVm: true,
    macosVm: true,
    containers: false,
    snapshots: true,
    source: 'https://www.parallels.com/products/desktop/buy/',
    sourceLabel: 'Parallels — buy & compare',
    bestFor: 'Windows 11 apps on Apple silicon with the smoothest Mac integration',
    needScores: { 'windows-apps': 5, 'linux-vm': 3, 'macos-vm': 3, containers: 1, 'build-app': 1 },
    chooseIf: {
      'windows-apps': 'Microsoft-authorized Windows 11 on Apple silicon, with DirectX 11 / OpenGL 4.1 acceleration, shared folders and Coherence mode.',
      'linux-vm': 'Works for Linux and macOS VMs, but it is priced and optimised around Windows desktops.',
      'macos-vm': 'Supports macOS guests, though UTM and Apple’s framework are more common for Mac testing.',
      containers: 'Overkill if you only need containers — use OrbStack or Docker Desktop.',
      'build-app': 'A consumer app, not an SDK for embedding VMs.',
    },
  },
];

export const OPTION_BY_ID = Object.fromEntries(VIRT_OPTIONS.map((o) => [o.id, o])) as Record<VirtOptionId, VirtOption>;

export type VirtPick = {
  winner: VirtOption;
  runnerUp: VirtOption;
  ranked: { option: VirtOption; score: number }[];
  priceNote: string;
};

export function priceNoteFor(option: VirtOption, use: VirtUse): string {
  if (option.id === 'orbstack') {
    return use === 'personal' ? 'Free for personal, non-commercial use.' : 'Commercial use needs Pro: $8/user/mo billed annually ($96/year).';
  }
  if (option.id === 'docker-desktop') {
    if (use === 'personal') return 'Free for personal use.';
    return 'Free only for small businesses (<250 employees and <$10M revenue); otherwise Pro is $9/user/mo annual ($11 monthly).';
  }
  if (option.id === 'parallels') return 'Paid subscription; Microsoft lists Parallels as authorized for Windows 11 on Apple silicon. Windows licence sold separately.';
  if (option.id === 'utm') return 'Free and open source; Mac App Store version is $9.99 one-time.';
  return 'Free developer framework included with macOS; requires coding in Xcode.';
}

/** Score options for the three answers. Higher is better. */
export function pickVirtualization(answers: VirtAnswers): VirtPick {
  const { need, budget, use } = answers;
  const ranked = VIRT_OPTIONS.map((option) => {
    let score = option.needScores[need] * 10;
    const personalFree = option.freeTier && (option.id !== 'orbstack' || use === 'personal') && (option.id !== 'docker-desktop' || use === 'personal');
    if (budget === 'free' && !personalFree) score -= 60;

    if (need === 'containers') {
      if (use === 'team') score += option.id === 'docker-desktop' ? 6 : 0;
      if (use === 'personal') score += option.id === 'orbstack' ? 2 : 0;
    }
    if (use !== 'personal' && option.id === 'orbstack' && budget === 'paid') score += 1;
    return { option, score };
  }).sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const costA = budget === 'free' ? 0 : a.option.annualCost;
    const costB = budget === 'free' ? 0 : b.option.annualCost;
    if (costA !== costB) return costA - costB;
    return VIRT_OPTIONS.indexOf(a.option) - VIRT_OPTIONS.indexOf(b.option);
  });

  const winner = ranked[0].option;
  const runnerUp = ranked[1].option;
  return { winner, runnerUp, ranked, priceNote: priceNoteFor(winner, use) };
}

// AI Agent sandbox picker: gVisor vs Firecracker vs Kata vs Docker vs managed microVMs.
// Sources checked 2026-12-25 (see SANDBOX_SOURCES). Pure module so tests can run it.

export type HostChoice = 'baremetal' | 'vm' | 'managed';
export type TrustChoice = 'own' | 'llm' | 'multitenant';
export type RuntimeChoice = 'simple' | 'docker' | 'system' | 'gpu';
export type PriorityChoice = 'isolation' | 'startup' | 'compat' | 'ops';
export type SandboxId = 'gvisor' | 'firecracker' | 'kata' | 'docker' | 'managed';

export interface SandboxInput {
  host: HostChoice;
  trust: TrustChoice;
  runtime: RuntimeChoice;
  priority: PriorityChoice;
}

export const DEFAULT_INPUT: SandboxInput = { host: 'vm', trust: 'llm', runtime: 'simple', priority: 'isolation' };

export const CHOICES: Record<
  'host' | 'trust' | 'runtime' | 'priority',
  { label: string; hint: string; value: string }[]
> = {
  host: [
    { value: 'baremetal', label: 'Bare metal / KVM VM', hint: '/dev/kvm or EC2 bare metal' },
    { value: 'vm', label: 'Cloud VM, no nested KVM', hint: 'Standard VM or laptop' },
    { value: 'managed', label: 'No hosts, API only', hint: 'I do not want to run servers' },
  ],
  trust: [
    { value: 'own', label: 'Our own code', hint: 'Trusted scripts and CI jobs' },
    { value: 'llm', label: 'LLM-generated code', hint: 'Agent writes and runs code' },
    { value: 'multitenant', label: 'Untrusted customers', hint: 'Many tenants, arbitrary code' },
  ],
  runtime: [
    { value: 'simple', label: 'Python / Node + pip', hint: 'Normal packages, file I/O' },
    { value: 'docker', label: 'Docker inside', hint: 'docker build / compose in task' },
    { value: 'system', label: 'Browsers, systemd, odd syscalls', hint: 'Needs a full Linux userland' },
    { value: 'gpu', label: 'GPU or TPU workload', hint: 'CUDA inference, training, rendering' },
  ],
  priority: [
    { value: 'isolation', label: 'Strongest isolation', hint: 'Safety of the host first' },
    { value: 'startup', label: 'Fastest cold start', hint: 'Hundreds of short tasks' },
    { value: 'compat', label: 'Full Linux compatibility', hint: 'Anything runs, like a VM' },
    { value: 'ops', label: 'Least ops work', hint: 'Small team, ship fast' },
  ],
};

export interface SandboxOption {
  id: SandboxId;
  name: string;
  short: string;
  badge: string;
  tagline: string;
  isolation: string;
  hostNeed: string;
  startup: string;
  gpu: string;
  docker: string;
  license: string;
  bestFor: string;
  caution: string;
  setup: string[];
  url: string;
  urlLabel: string;
}

export const SANDBOX_OPTIONS: SandboxOption[] = [
  {
    id: 'gvisor',
    name: 'gVisor (runsc)',
    short: 'gVisor',
    badge: 'Userspace kernel',
    tagline: 'A user-space kernel between the container and the host kernel. No KVM required.',
    isolation: 'User-space kernel: Sentry handles syscalls; file access goes through Gofer.',
    hostNeed: 'No KVM needed. systrap is the default platform since 2023; KVM platform is faster on bare metal.',
    startup: 'Process-level start; no guest kernel to boot.',
    gpu: 'Yes — NVIDIA GPUs via nvproxy (near-native for GPU-bound work) and TPU support.',
    docker: 'OCI compatible with runsc; Docker inside gVisor is documented, but syscall coverage is a subset.',
    license: 'Apache-2.0',
    bestFor: 'Cloud VMs without KVM, Kubernetes multi-tenant pods, sandboxes that need GPU/TPU.',
    caution: 'Syscall-heavy work pays a tax; test your workload, and NVIDIA driver bugs are not isolated by nvproxy.',
    setup: [
      'Install runsc and register it with Docker or containerd (official quick start: runsc install).',
      'Run agent jobs with --runtime=runsc. On cloud VMs keep default systrap; on bare metal try the KVM platform.',
      'Load-test syscall-heavy steps and check GPU driver compatibility before rollout.',
    ],
    url: 'https://gvisor.dev/',
    urlLabel: 'gvisor.dev',
  },
  {
    id: 'firecracker',
    name: 'Firecracker microVM',
    short: 'Firecracker',
    badge: 'KVM microVM',
    tagline: 'A tiny Rust VMM that boots a separate Linux kernel per task on KVM.',
    isolation: 'Hardware virtualization: KVM boundary, minimal virtio device model, plus the jailer.',
    hostNeed: 'Needs /dev/kvm on a Linux host. On EC2 it can also run AWS Nitro Sandboxes on virtualized instances (v1.18+).',
    startup: 'Under 125 ms boot, up to 150 microVMs per second per host, under 5 MiB overhead per microVM (official).',
    gpu: 'No GPU or PCI passthrough — the device model is virtio-only.',
    docker: 'Real Linux guest kernel; containers work via firecracker-containerd or the guest’s own runtime.',
    license: 'Apache-2.0',
    bestFor: 'Bare metal or KVM hosts running untrusted code, serverless-style density and fast snapshot restores.',
    caution: 'No KVM, no Firecracker: standard cloud VMs need nested virtualization or Nitro Sandboxes.',
    setup: [
      'Confirm /dev/kvm on the host (bare metal, nested-virt VM, or EC2 Nitro Sandboxes).',
      'Boot one microVM per task and keep a warmed snapshot to restore instead of cold-booting.',
      'Add firecracker-containerd if the agent expects OCI/Docker images.',
    ],
    url: 'https://firecracker-microvm.github.io/',
    urlLabel: 'firecracker-microvm.github.io',
  },
  {
    id: 'kata',
    name: 'Kata Containers',
    short: 'Kata',
    badge: 'VM per pod',
    tagline: 'OCI and CRI compatible runtime that puts every pod in its own lightweight VM.',
    isolation: 'Hardware virtualization: dedicated guest kernel per pod via QEMU, Cloud Hypervisor, Firecracker or Dragonball.',
    hostNeed: 'Needs hardware virtualization (KVM) on the nodes; integrates with Kubernetes via RuntimeClass.',
    startup: 'VM boot per pod — slower than Firecracker; QEMU or Cloud Hypervisor add more boot time than a slim VMM.',
    gpu: 'Yes with QEMU or Cloud Hypervisor (VFIO passthrough); the Firecracker backend does not support all device types.',
    docker: 'Full Linux kernel and OCI/CRI support — Docker and Kubernetes workflows work unchanged.',
    license: 'Apache-2.0',
    bestFor: 'Kubernetes clusters that need VM isolation with standard OCI tooling, full Linux compatibility and GPU pods.',
    caution: 'Per-pod VM overhead and boot time; pre-warm or pool sandboxes for very short tasks.',
    setup: [
      'Install Kata on the Kubernetes nodes and register a RuntimeClass such as kata-qemu.',
      'Run agent pods with runtimeClassName: kata; choose QEMU or Cloud Hypervisor if the pod needs a GPU.',
      'Pool or pre-warm pods if tasks run for seconds rather than minutes.',
    ],
    url: 'https://katacontainers.io/',
    urlLabel: 'katacontainers.io',
  },
  {
    id: 'docker',
    name: 'Docker / runc container',
    short: 'Docker',
    badge: 'Shared kernel',
    tagline: 'Namespaces, cgroups and seccomp on the host kernel. Fast, but no VM boundary.',
    isolation: 'Shared host kernel: namespaces, cgroups, seccomp/AppArmor. One kernel bug can reach the host.',
    hostNeed: 'Any Linux container host; no KVM required.',
    startup: 'Container start — fastest of the five, no VM boot.',
    gpu: 'Yes, with the NVIDIA container toolkit on the host.',
    docker: 'Native — it is Docker.',
    license: 'Apache-2.0 (runc / Moby)',
    bestFor: 'Trusted first-party code, local dev loops, CI jobs where a host escape is not a concern.',
    caution: 'Not a security boundary for untrusted LLM output or multi-tenant code.',
    setup: [
      'Run as non-root with --cap-drop ALL, no-new-privileges, a read-only rootfs and no network unless needed.',
      'Mount only the task workspace and set memory, CPU and PID limits.',
      'Treat the container as trusted tooling only; move untrusted code to gVisor, Kata or a microVM.',
    ],
    url: 'https://www.docker.com/blog/comparing-sandboxing-approaches-ai-agents/',
    urlLabel: 'Docker sandboxing comparison',
  },
  {
    id: 'managed',
    name: 'Managed sandbox API',
    short: 'Managed API',
    badge: 'Zero ops',
    tagline: 'Call an API and get an isolated sandbox: E2B, Vercel Sandbox, Modal, AWS Lambda MicroVMs and others.',
    isolation: 'Vendor-managed: Firecracker microVMs at E2B, Vercel Sandbox and Lambda MicroVMs; Modal uses gVisor by default (vendor comparisons).',
    hostNeed: 'No hosts to run — SDK, API or HTTPS endpoint.',
    startup: 'Near-instant launch and resume; AWS Lambda MicroVMs keep memory and disk state up to 8 hours.',
    gpu: 'Vendor dependent: Modal, Northflank and Daytona offer GPU sandboxes; E2B and Lambda MicroVMs are CPU-focused.',
    docker: 'Vendor dependent; most offer a full Linux sandbox, some support Docker inside.',
    license: 'Managed service (E2B’s runtime is open source, Apache-2.0).',
    bestFor: 'Small teams, prototypes, bursty or short-lived agent tasks where running hosts is not worth the time.',
    caution: 'Per-second billing scales with usage; check data residency, egress controls and vendor lock-in.',
    setup: [
      'Shortlist by isolation and features: E2B / Vercel Sandbox / Lambda MicroVMs (Firecracker), Modal (gVisor).',
      'Call the API or SDK per task and use pause/resume so long-running agents keep state.',
      'Set per-sandbox egress and secrets rules, then watch per-second cost.',
    ],
    url: 'https://e2b.dev/resources/best-code-execution-sandboxes-for-ai-agents',
    urlLabel: 'E2B sandbox comparison (vendor)',
  },
];

export const OPTION_BY_ID = Object.fromEntries(SANDBOX_OPTIONS.map((o) => [o.id, o])) as Record<SandboxId, SandboxOption>;

// Scoring: 4 dimensions, max 120 raw points, normalised to 0-100.
// Each table totals 40 + 35 + 20 + 25 = 120.
const PRIORITY: Record<PriorityChoice, Record<SandboxId, number>> = {
  isolation: { gvisor: 31, firecracker: 39, kata: 35, docker: 8, managed: 30 },
  startup: { gvisor: 34, firecracker: 37, kata: 22, docker: 37, managed: 35 },
  compat: { gvisor: 22, firecracker: 31, kata: 38, docker: 36, managed: 27 },
  ops: { gvisor: 24, firecracker: 17, kata: 19, docker: 29, managed: 40 },
};
const TRUST: Record<TrustChoice, Record<SandboxId, number>> = {
  own: { gvisor: 25, firecracker: 21, kata: 22, docker: 35, managed: 27 },
  llm: { gvisor: 32, firecracker: 35, kata: 33, docker: 10, managed: 31 },
  multitenant: { gvisor: 32, firecracker: 35, kata: 35, docker: 2, managed: 32 },
};
const HOST: Record<HostChoice, Record<SandboxId, number>> = {
  baremetal: { gvisor: 20, firecracker: 20, kata: 20, docker: 20, managed: 14 },
  vm: { gvisor: 20, firecracker: 3, kata: 3, docker: 20, managed: 17 },
  managed: { gvisor: 4, firecracker: 2, kata: 2, docker: 8, managed: 20 },
};
const RUNTIME: Record<RuntimeChoice, Record<SandboxId, number>> = {
  simple: { gvisor: 24, firecracker: 22, kata: 22, docker: 25, managed: 23 },
  docker: { gvisor: 20, firecracker: 14, kata: 24, docker: 25, managed: 17 },
  system: { gvisor: 11, firecracker: 24, kata: 25, docker: 25, managed: 20 },
  gpu: { gvisor: 22, firecracker: 2, kata: 23, docker: 25, managed: 21 },
};

export interface RankedOption {
  id: SandboxId;
  option: SandboxOption;
  score: number;
  raw: number;
  parts: { priority: number; trust: number; host: number; runtime: number };
}

export interface SandboxResult {
  top: RankedOption;
  runnerUp: RankedOption;
  ranking: RankedOption[];
  reasons: string[];
}

export function scoreSandboxes(input: SandboxInput): RankedOption[] {
  const ids: SandboxId[] = ['gvisor', 'firecracker', 'kata', 'docker', 'managed'];
  const order = ['gvisor', 'firecracker', 'kata', 'docker', 'managed'] as SandboxId[];
  return ids
    .map((id) => {
      const parts = {
        priority: PRIORITY[input.priority][id],
        trust: TRUST[input.trust][id],
        host: HOST[input.host][id],
        runtime: RUNTIME[input.runtime][id],
      };
      const raw = parts.priority + parts.trust + parts.host + parts.runtime;
      return { id, option: OPTION_BY_ID[id], score: Math.round((raw / 120) * 100), raw, parts };
    })
    .sort((a, b) => b.raw - a.raw || order.indexOf(a.id) - order.indexOf(b.id));
}

function hostReason(id: SandboxId, host: HostChoice): string {
  if (id === 'gvisor') {
    if (host === 'vm') return 'No KVM on your host — gVisor’s systrap platform runs on standard cloud VMs.';
    if (host === 'baremetal') return 'Bare metal lets gVisor use its faster KVM platform, or stick with systrap.';
    return 'You do not want to manage hosts, so a managed API fits better than installing runsc yourself.';
  }
  if (id === 'firecracker') {
    if (host === 'baremetal') return 'Your host has KVM, so Firecracker can boot real microVMs without workarounds.';
    if (host === 'vm') return 'Firecracker needs /dev/kvm: without nested virtualization you would need EC2 Nitro Sandboxes or a move to bare metal.';
    return 'Firecracker is self-hosted, so it does not fit an API-only setup.';
  }
  if (id === 'kata') {
    if (host === 'baremetal') return 'Kata runs on your KVM-capable nodes and plugs into Kubernetes or containerd.';
    if (host === 'vm') return 'Kata needs hardware virtualization; without KVM it cannot start its per-pod VMs.';
    return 'Kata still requires you to run nodes, so it does not fit an API-only setup.';
  }
  if (id === 'docker') {
    return 'Docker runs on anything — no KVM, no hypervisor, no extra host setup.';
  }
  return host === 'managed'
    ? 'You asked for no hosts to manage; a sandbox API is the direct fit.'
    : 'A managed API removes host work, but you pay per use instead of owning the capacity.';
}

function trustReason(id: SandboxId, trust: TrustChoice): string {
  if (trust === 'own') {
    if (id === 'docker') return 'The code is trusted first-party code, so a hardened container is usually enough.';
    if (id === 'managed') return 'Even trusted jobs benefit from isolated per-task sandboxes with no shared state.';
    return 'Even for your own code this adds a real boundary around tool calls and generated files.';
  }
  if (trust === 'llm') {
    if (id === 'docker') return 'Raw LLM output shares the host kernel in a plain container — that is not a security boundary.';
    if (id === 'gvisor') return 'LLM-generated code is untrusted: gVisor intercepts its syscalls in a user-space kernel instead of exposing the host.';
    if (id === 'firecracker') return 'LLM-generated code is untrusted: each task gets its own guest kernel behind the KVM boundary.';
    if (id === 'kata') return 'LLM-generated code is untrusted: each pod gets its own guest kernel, so a kernel exploit stays inside the VM.';
    return 'The provider runs each task in its own microVM or gVisor sandbox, so you do not carry the isolation burden.';
  }
  if (id === 'docker') return 'Multiple untrusted tenants on a shared kernel is the case Docker/runc is not designed to isolate.';
  if (id === 'gvisor') return 'Multi-tenant code is contained by the Sentry user-space kernel on top of the host kernel.';
  if (id === 'firecracker') return 'Multi-tenant code gets a hardware-virtualized boundary — the strongest separation here.';
  if (id === 'kata') return 'Multi-tenant pods get VM-level isolation while keeping OCI/Kubernetes workflows.';
  return 'The vendor isolates tenants for you, but check their compliance and data-residency terms.';
}

function runtimeReason(id: SandboxId, runtime: RuntimeChoice, priority: PriorityChoice): string {
  const priorityLine: Record<SandboxId, string> = {
    gvisor: 'Your top priority is strong isolation without giving up container workflows.',
    firecracker: 'Your top priority is a hardware VM boundary with very fast, dense starts.',
    kata: 'Your top priority is full Linux compatibility inside a VM boundary.',
    docker: 'Your top priority is speed with the least moving parts.',
    managed: 'Your top priority is saving ops time, which is where a managed API wins.',
  };
  if (runtime === 'gpu') {
    if (id === 'firecracker') return 'Firecracker has no GPU or PCI passthrough, so GPU agent work rules it out.';
    if (id === 'gvisor') return 'gVisor supports NVIDIA GPUs through nvproxy and adds TPU support, though driver bugs are not isolated.';
    if (id === 'kata') return 'Kata passes GPUs into the VM with QEMU or Cloud Hypervisor (VFIO), keeping VM isolation.';
    if (id === 'docker') return 'Docker exposes GPUs directly via the NVIDIA container toolkit; use it only for trusted code.';
    return 'GPU support is vendor-dependent (Modal, Northflank and Daytona offer it; E2B and Lambda MicroVMs are CPU-focused).';
  }
  if (runtime === 'docker') {
    if (id === 'gvisor') return 'Docker inside gVisor is documented, so Docker-style agent tasks can run with stronger isolation — test unusual syscalls.';
    if (id === 'firecracker') return 'Running Docker on Firecracker takes firecracker-containerd or a Docker daemon inside the guest.';
    if (id === 'kata') return 'Kata is OCI/CRI native, so docker build and compose style tasks run in a VM-isolated container with minimal changes.';
    if (id === 'docker') return 'Docker inside Docker works, but it inherits the shared-kernel risk.';
    return 'Check that the provider’s sandbox allows Docker inside; CPU-only tiers may restrict it.';
  }
  if (runtime === 'system') {
    if (id === 'gvisor') return 'gVisor implements a subset of Linux syscalls, so systemd, browsers or exotic syscalls may break.';
    if (id === 'firecracker') return 'Firecracker runs a real Linux kernel, so browsers, systemd and unusual syscalls behave like a normal VM.';
    if (id === 'kata') return 'Kata’s real guest kernel runs browsers, systemd and unusual syscalls unchanged.';
    if (id === 'docker') return 'A standard container gives full syscalls, but also full host-kernel exposure.';
    return 'A full Linux sandbox from a provider covers this (some sandboxes allow nested containers or browsers).';
  }
  if (id === 'gvisor') return 'Python/Node builds work well under gVisor; syscall-heavy libraries are the main thing to benchmark.';
  if (id === 'firecracker') return 'Simple scripts boot fast in microVMs; snapshot restore makes repeat tasks near-instant.';
  if (id === 'kata') return 'Plain scripts work, but per-pod VM boot adds latency unless you pool sandboxes.';
  if (id === 'docker') return 'Plain scripts start instantly in a container.';
  return 'Managed sandboxes are built for script-style agent tasks with pause and resume.';
}

export function pickSandbox(input: SandboxInput): SandboxResult {
  const ranking = scoreSandboxes(input);
  const top = ranking[0];
  const runnerUp = ranking[1];
  const reasons = [
    hostReason(top.id, input.host),
    trustReason(top.id, input.trust),
    runtimeReason(top.id, input.runtime, input.priority),
  ];
  return { top, runnerUp, ranking, reasons };
}

export interface SandboxPreset {
  id: string;
  label: string;
  hint: string;
  input: SandboxInput;
}

export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: 'llm-vm',
    label: 'LLM code on a cloud VM',
    hint: 'No KVM · untrusted',
    input: { host: 'vm', trust: 'llm', runtime: 'simple', priority: 'isolation' },
  },
  {
    id: 'bare-metal',
    label: 'Bare metal, max isolation',
    hint: 'KVM · multi-tenant',
    input: { host: 'baremetal', trust: 'multitenant', runtime: 'simple', priority: 'isolation' },
  },
  {
    id: 'k8s-gpu',
    label: 'Kubernetes + GPU pods',
    hint: 'KVM · CUDA',
    input: { host: 'baremetal', trust: 'llm', runtime: 'gpu', priority: 'compat' },
  },
  {
    id: 'no-ops',
    label: 'Zero-ops prototype',
    hint: 'API only · small team',
    input: { host: 'managed', trust: 'llm', runtime: 'simple', priority: 'ops' },
  },
];

// Compact matrix shown under the picker (main page).
export const COMPARE_ROWS: { label: string; values: Record<SandboxId, string> }[] = [
  {
    label: 'Isolation boundary',
    values: {
      gvisor: 'User-space kernel (Sentry)',
      firecracker: 'KVM microVM + jailer',
      kata: 'VM per pod / container',
      docker: 'Shared host kernel',
      managed: 'Vendor-run microVM or gVisor',
    },
  },
  {
    label: 'Needs KVM?',
    values: {
      gvisor: 'No — systrap default',
      firecracker: 'Yes (or EC2 Nitro)',
      kata: 'Yes — KVM required',
      docker: 'No',
      managed: 'No — vendor handles hosts',
    },
  },
  {
    label: 'Cold start',
    values: {
      gvisor: 'Process-level start',
      firecracker: '< 125 ms boot (official)',
      kata: 'Per-pod VM boot',
      docker: 'Fastest',
      managed: 'Near-instant; resume from state',
    },
  },
  {
    label: 'Linux syscalls',
    values: {
      gvisor: 'Subset implemented by Sentry',
      firecracker: 'Full (real guest kernel)',
      kata: 'Full (real guest kernel)',
      docker: 'Full (host kernel)',
      managed: 'Full Linux sandbox',
    },
  },
  {
    label: 'Docker inside',
    values: {
      gvisor: 'Yes — documented, test syscalls',
      firecracker: 'Via firecracker-containerd',
      kata: 'Native OCI / CRI',
      docker: 'Native',
      managed: 'Vendor dependent',
    },
  },
  {
    label: 'GPU / TPU',
    values: {
      gvisor: 'GPU via nvproxy, TPU',
      firecracker: 'No passthrough',
      kata: 'Yes with QEMU / Cloud Hypervisor',
      docker: 'Yes on host',
      managed: 'Some vendors (Modal, Northflank)',
    },
  },
  {
    label: 'License',
    values: {
      gvisor: 'Apache-2.0',
      firecracker: 'Apache-2.0',
      kata: 'Apache-2.0',
      docker: 'Apache-2.0',
      managed: 'Proprietary service',
    },
  },
];

export const SANDBOX_SOURCES: { label: string; url: string; note: string }[] = [
  { label: 'gVisor — Platform Guide', url: 'https://gvisor.dev/docs/architecture_guide/platforms/', note: 'systrap default since mid-2023; KVM best on bare metal' },
  { label: 'gVisor — GPU Support', url: 'https://gvisor.dev/docs/user_guide/gpu/', note: 'nvproxy, supported NVIDIA GPUs, driver caveat' },
  { label: 'gVisor — official site', url: 'https://gvisor.dev/', note: 'runsc, Apache-2.0, memory reclamation, TPU' },
  { label: 'Firecracker — official site', url: 'https://firecracker-microvm.github.io/', note: '< 125 ms boot, 150 microVMs/s, < 5 MiB, Nitro Sandboxes' },
  { label: 'Kata Containers — official site', url: 'https://katacontainers.io/', note: 'OCI/CRI, VM isolation, Apache-2.0' },
  { label: 'Kata — hypervisor docs', url: 'https://github.com/kata-containers/kata-containers/blob/main/docs/hypervisors.md', note: 'Firecracker does not support all device types' },
  { label: 'Docker — Comparing Sandboxing Approaches for AI Agents', url: 'https://www.docker.com/blog/comparing-sandboxing-approaches-ai-agents/', note: 'container vs microVM vs user-space kernel' },
  { label: 'AWS Builder Center — Agent Sandboxes on AWS', url: 'https://builder.aws.com/content/3GYHqsVIGMjXMUA42dmVe9TJ9eb/agent-sandboxes-on-aws-agentcore-lambda-microvms-and-eks', note: 'EKS options: gVisor, Kata, Fargate; Lambda MicroVMs' },
  { label: 'E2B — Best Code Execution Sandboxes for AI Agents in 2026', url: 'https://e2b.dev/resources/best-code-execution-sandboxes-for-ai-agents', note: 'vendor comparison: E2B/Vercel Firecracker, Modal gVisor' },
  { label: 'Fly.io — Firecracker vs gVisor', url: 'https://fly.io/learn/firecracker-vs-gvisor/', note: 'third-party comparison of syscall and file I/O paths' },
];

export const SCORE_TABLES = { priority: PRIORITY, trust: TRUST, host: HOST, runtime: RUNTIME };

export function presetById(id: string): SandboxPreset | undefined {
  return SANDBOX_PRESETS.find((p) => p.id === id);
}

export const SCORE_SCALE = 120;
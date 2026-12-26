// GSQ-RCO GGUF build selector data.
// Every size, bit-width and benchmark score below is transcribed from the official
// ISTA-DASLab Hugging Face model cards, checked on 2026-12-26.
// No VRAM numbers are invented: models whose cards do not publish an "On GPU"
// figure use the whole-file / resident / backbone size and say so on the page.

export type GsqFamily = 'all' | 'qwen' | 'deepseek' | 'muse' | 'inkling' | 'nemochonk';
export type GsqSort = 'recovery' | 'smallest' | 'largest';

export interface GsqBuild {
  id: string;
  bpw: number;
  gpuGB: number;
  fileGB: number;
  recoveryPct: number;
  taskAvg: number;
  benchSet: string;
  recommended?: boolean;
  note?: string;
}

export interface GsqModel {
  id: string;
  name: string;
  family: Exclude<GsqFamily, 'all'>;
  familyLabel: string;
  repo: string;
  cardUrl: string;
  paramsLabel: string;
  paramsB: number;
  architecture: string;
  blurb: string;
  chips: string[];
  gpuLabel: 'On GPU' | 'Model size' | 'Backbone' | 'Resident';
  gpuBasis: string;
  gpuNote?: string;
  visionGB?: number;
  visionNote?: string;
  extraDiskGB?: number;
  extraDiskNote?: string;
  sharedNote: string;
  baseAvg: number;
  baseNote: string;
  builds: GsqBuild[];
  offloadHint?: string;
  verified: string;
}

export const GSQ_VERIFIED = '2026-12-26';

export const GSQ_MODELS: GsqModel[] = [
  {
    id: 'qwen4-35b-a3b',
    name: 'Qwen4-35B-A3B',
    family: 'qwen',
    familyLabel: 'Qwen',
    repo: 'ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF',
    cardUrl: 'https://huggingface.co/ISTA-DASLab/Qwen4-35B-A3B-GSQ-RCO-GGUF',
    paramsLabel: '35B-A3B',
    paramsB: 35,
    architecture: 'Hybrid-attention MoE · 256 experts · 1M context',
    blurb:
      '35B-A3B hybrid-attention MoE with 256 routed experts. Eight builds across the IQ and scalar K families; the card was refreshed with the K builds on Dec 23, 2026.',
    chips: ['MoE 35B-A3B', '256 experts', '1M context', 'Vision'],
    gpuLabel: 'On GPU',
    gpuBasis: 'Official "On GPU" column = llama.cpp VRAM with -ngl 99 (model minus token embedding and MTP layer).',
    visionGB: 0.9,
    visionNote: 'mmproj-Qwen4-35B-A3B-BF16.gguf · 0.90 GB',
    extraDiskGB: 40.96,
    extraDiskNote: 'Shared n-gram table: 40.96 GB BF16 (recommended) or 21.76 GB Q8_0, one file for every build; read from SSD, not VRAM.',
    sharedNote:
      'Token embedding 1.02 GB stays in system RAM. Required n-gram table: 40.96 GB BF16 or 21.76 GB Q8_0 on SSD. Vision projector 0.90 GB optional. IQ and K builds use different benchmark sets (5 tasks vs 4 tasks).',
    baseAvg: 75.91,
    baseNote: 'IQ builds: base BF16 task avg 75.91 over 5 tasks. K builds: base 4-task avg 79.44 (Terminal-Bench 2.1 excluded).',
    builds: [
      {
        id: 'IQ2_S',
        bpw: 2.75,
        gpuGB: 11.88,
        fileGB: 13.39,
        recoveryPct: 95.3,
        taskAvg: 72.31,
        benchSet: '5 tasks',
        note: 'Smallest',
      },
      {
        id: 'Q2_K_XL',
        bpw: 3.0,
        gpuGB: 12.96,
        fileGB: 14.46,
        recoveryPct: 96.0,
        taskAvg: 72.88,
        benchSet: '5 tasks',
      },
      {
        id: 'IQ3_XXS',
        bpw: 3.25,
        gpuGB: 14.03,
        fileGB: 15.54,
        recoveryPct: 100.2,
        taskAvg: 76.08,
        benchSet: '5 tasks',
        note: 'Highest IQ retention; same quality as IQ3_S within noise',
      },
      {
        id: 'IQ3_S',
        bpw: 3.5,
        gpuGB: 15.11,
        fileGB: 16.61,
        recoveryPct: 98.4,
        taskAvg: 74.67,
        benchSet: '5 tasks',
      },
      {
        id: 'Q3_K_XXS',
        bpw: 3.0,
        gpuGB: 12.96,
        fileGB: 14.46,
        recoveryPct: 96.9,
        taskAvg: 76.97,
        benchSet: '4 tasks',
        note: 'K build · scalar types only',
      },
      {
        id: 'Q3_K',
        bpw: 3.5,
        gpuGB: 15.11,
        fileGB: 16.61,
        recoveryPct: 99.8,
        taskAvg: 79.26,
        benchSet: '4 tasks',
        recommended: true,
        note: 'Card pick for speed + quality',
      },
      {
        id: 'Q3_K_XL',
        bpw: 4.0,
        gpuGB: 17.27,
        fileGB: 18.77,
        recoveryPct: 99.6,
        taskAvg: 79.16,
        benchSet: '4 tasks',
        note: 'Within noise of Q3_K',
      },
      {
        id: 'Q4_K_S',
        bpw: 4.5,
        gpuGB: 19.42,
        fileGB: 20.92,
        recoveryPct: 100.6,
        taskAvg: 79.91,
        benchSet: '4 tasks',
        note: 'Highest K retention',
      },
    ],
    offloadHint: 'The card notes every build runs on a single GPU with offload in Strata; not counted in the fit test here.',
    verified: GSQ_VERIFIED,
  },
  {
    id: 'qwen3.8-27b',
    name: 'Qwen3.8-27B',
    family: 'qwen',
    familyLabel: 'Qwen',
    repo: 'ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF',
    cardUrl: 'https://huggingface.co/ISTA-DASLab/Qwen3.8-27B-GSQ-RCO-GGUF',
    paramsLabel: '27B',
    paramsB: 27,
    architecture: 'Dense multimodal transformer',
    blurb:
      '27B dense multimodal model. Four compact builds; IQ3_S is the card’s task-lossless pick at 11.8 GB, just over one fifth of the BF16 file.',
    chips: ['Dense 27B', 'Multimodal', '4 builds'],
    gpuLabel: 'Model size',
    gpuBasis: 'The card lists whole-file size, not a separate "On GPU" column; the selector uses the whole file as a conservative floor.',
    gpuNote: 'Token embedding is a lookup kept on CPU, so real VRAM is equal or slightly lower than the file size.',
    visionGB: 0.9,
    visionNote: 'mmproj-Qwen3.8-27B-BF16.gguf · 0.9 GB',
    sharedNote:
      'Single GGUF file. Optional BF16 vision projector 0.9 GB; optional -mtp builds add about 0.35 GB for speculative decoding (quality unchanged).',
    baseAvg: 91.87,
    baseNote: 'Base BF16 task avg 91.87 over AIME25, GPQA-Diamond and LiveCodeBench v6.',
    builds: [
      {
        id: 'IQ2_XS',
        bpw: 2.5,
        gpuGB: 8.4,
        fileGB: 8.4,
        recoveryPct: 93.6,
        taskAvg: 86.03,
        benchSet: '3 tasks',
        note: 'Smallest; zero-shot above BF16 baseline',
      },
      {
        id: 'IQ2_S',
        bpw: 2.75,
        gpuGB: 9.3,
        fileGB: 9.3,
        recoveryPct: 97.5,
        taskAvg: 89.55,
        benchSet: '3 tasks',
        note: 'Matches base on AIME25',
      },
      {
        id: 'IQ3_XXS',
        bpw: 3.0,
        gpuGB: 10.1,
        fileGB: 10.1,
        recoveryPct: 99.2,
        taskAvg: 91.15,
        benchSet: '3 tasks',
        note: 'Strong all-round operating point',
      },
      {
        id: 'IQ3_S',
        bpw: 3.5,
        gpuGB: 11.8,
        fileGB: 11.8,
        recoveryPct: 99.8,
        taskAvg: 91.7,
        benchSet: '3 tasks',
        recommended: true,
        note: 'Card pick · task-lossless',
      },
    ],
    verified: GSQ_VERIFIED,
  },
  {
    id: 'qwen3.8-flash-next',
    name: 'Qwen3.8-Flash-Next',
    family: 'qwen',
    familyLabel: 'Qwen',
    repo: 'ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-GGUF',
    cardUrl: 'https://huggingface.co/ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-GGUF',
    paramsLabel: '177B',
    paramsB: 176.9,
    architecture: 'MoE · 512 experts · 10 active',
    blurb:
      '176.9B MoE with 512 routed experts. Four builds plus a code-specialised Coder variant; Q2_0 trades a little quality for much faster prompt processing.',
    chips: ['MoE 177B', '512 experts', 'Vision', 'Coding'],
    gpuLabel: 'Resident',
    gpuBasis: 'Card lists "Must be resident (shard 1)" — transformer weights only. Shard 2 stays on SSD.',
    visionGB: 0.91,
    visionNote: 'mmproj-Qwen3.8-Flash-Next-BF16.gguf · 0.91 GB',
    extraDiskGB: 28.8,
    extraDiskNote: 'Shard 2 n-gram lookup table (IQ4_NL, 28.8 GB) is the same in every build; keep it on SSD and run with -lm mmap --lazy-mode on.',
    sharedNote:
      'Shard 1 is resident; shard 2 (28.8 GB n-gram table) is required but can be memory-mapped from SSD. Vision projector 0.91 GB optional.',
    baseAvg: 93.12,
    baseNote: 'Base BF16 task avg 93.12 over AIME25, GPQA-Diamond and LiveCodeBench v6.',
    builds: [
      {
        id: 'Q2_0',
        bpw: 2.4,
        gpuGB: 37.6,
        fileGB: 37.6,
        recoveryPct: 95.7,
        taskAvg: 89.07,
        benchSet: '3 tasks',
        note: 'Fastest: card measured 3.4× prompt throughput vs IQ2_XS',
      },
      {
        id: 'IQ2_XS',
        bpw: 2.5,
        gpuGB: 39.2,
        fileGB: 39.2,
        recoveryPct: 95.8,
        taskAvg: 89.16,
        benchSet: '3 tasks',
        note: 'Smallest at equal quality',
      },
      {
        id: 'IQ3_XXS',
        bpw: 3.0,
        gpuGB: 47.0,
        fileGB: 47.0,
        recoveryPct: 99.4,
        taskAvg: 92.57,
        benchSet: '3 tasks',
        note: 'Matches base on AIME25',
      },
      {
        id: 'IQ3_S',
        bpw: 3.5,
        gpuGB: 54.8,
        fileGB: 54.8,
        recoveryPct: 100.2,
        taskAvg: 93.26,
        benchSet: '3 tasks',
        recommended: true,
        note: 'Card pick · matches or exceeds base on every task',
      },
    ],
    offloadHint: 'The card says Strata users report running these GGUFs from 8 GB of VRAM with offload; not counted in the fit test here.',
    verified: GSQ_VERIFIED,
  },
  {
    id: 'muse-glimmer-1.5-30b',
    name: 'Muse-Glimmer-1.5-30B',
    family: 'muse',
    familyLabel: 'Muse',
    repo: 'ISTA-DASLab/Muse-Glimmer-1.5-30B-GSQ-RCO-GGUF',
    cardUrl: 'https://huggingface.co/ISTA-DASLab/Muse-Glimmer-1.5-30B-GSQ-RCO-GGUF',
    paramsLabel: '29.6B',
    paramsB: 29.6,
    architecture: 'Dense multimodal · 52 layers · 1M+ context',
    blurb:
      '29.6B dense multimodal transformer plus a 1.8B vision encoder. The 2-bit and 3-bit builds keep 95.9–99.7% of the base score while fitting 8–11 GB on the GPU.',
    chips: ['Dense 29.6B', 'Multimodal', '1M+ context'],
    gpuLabel: 'On GPU',
    gpuBasis: 'Official "On GPU" column = model file without the token embedding, with -ngl 99.',
    visionGB: 3.85,
    visionNote: 'mmproj BF16 3.85 GB; a 2.06 GB Q8_0 projector is also published.',
    sharedNote:
      'Token embedding 2.69 GB stays in system RAM. Vision projector BF16 3.85 GB (Q8_0 2.06 GB) optional; DFlash-2 draft 1.88 GB optional.',
    baseAvg: 93.93,
    baseNote: 'Base BF16 task avg 93.93 over AIME25, GPQA-Diamond and LiveCodeBench v6.',
    builds: [
      {
        id: 'IQ2_XS',
        bpw: 2.5,
        gpuGB: 8.3,
        fileGB: 10.99,
        recoveryPct: 95.9,
        taskAvg: 90.09,
        benchSet: '3 tasks',
        note: 'Smallest',
      },
      {
        id: 'IQ2_S',
        bpw: 2.75,
        gpuGB: 9.12,
        fileGB: 11.81,
        recoveryPct: 98.1,
        taskAvg: 92.15,
        benchSet: '3 tasks',
      },
      {
        id: 'IQ3_XXS',
        bpw: 3.0,
        gpuGB: 9.94,
        fileGB: 12.63,
        recoveryPct: 99.7,
        taskAvg: 93.66,
        benchSet: '3 tasks',
        note: 'Highest retention on the card',
      },
      {
        id: 'IQ3_S',
        bpw: 3.24,
        gpuGB: 10.75,
        fileGB: 13.44,
        recoveryPct: 98.8,
        taskAvg: 92.8,
        benchSet: '3 tasks',
      },
    ],
    verified: GSQ_VERIFIED,
  },
  {
    id: 'inkling-2-mini',
    name: 'Inkling-2-Mini',
    family: 'inkling',
    familyLabel: 'Inkling',
    repo: 'ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF',
    cardUrl: 'https://huggingface.co/ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF',
    paramsLabel: '26B',
    paramsB: 26.4,
    architecture: 'Looped MoE · 128 experts · 1M context',
    blurb:
      '26.4B looped MoE with 128 routed experts (8 active). Four compact builds from 8.98 GB; IQ3_S keeps 99.2% of the native base score.',
    chips: ['Looped MoE 26B', '128 experts', '1M context', 'Vision'],
    gpuLabel: 'On GPU',
    gpuBasis: 'Official "On GPU" column = model file without the token embedding, with -ngl 99.',
    visionGB: 0.64,
    visionNote: 'mmproj-Inkling-2-Mini-BF16.gguf · 0.64 GB',
    sharedNote:
      'Token embedding 0.93 GB stays in system RAM. Vision projector 0.64 GB optional; DSpark draft 0.40 GB Q8_0 or 0.75 GB BF16 optional.',
    baseAvg: 88.61,
    baseNote: 'Base is the released NVFP4/MXFP8 model (not BF16); task avg 88.61 over AIME25, GPQA-Diamond and LiveCodeBench v6.',
    builds: [
      {
        id: 'IQ2_S',
        bpw: 2.75,
        gpuGB: 8.05,
        fileGB: 8.98,
        recoveryPct: 94.3,
        taskAvg: 83.52,
        benchSet: '3 tasks',
        note: 'Smallest',
      },
      {
        id: 'Q2_K_XL',
        bpw: 3.0,
        gpuGB: 8.86,
        fileGB: 9.79,
        recoveryPct: 98.0,
        taskAvg: 86.83,
        benchSet: '3 tasks',
        note: 'Best value at 8.86 GB',
      },
      {
        id: 'IQ3_XXS',
        bpw: 3.25,
        gpuGB: 9.68,
        fileGB: 10.61,
        recoveryPct: 97.7,
        taskAvg: 86.59,
        benchSet: '3 tasks',
      },
      {
        id: 'IQ3_S',
        bpw: 3.5,
        gpuGB: 10.5,
        fileGB: 11.43,
        recoveryPct: 99.2,
        taskAvg: 87.86,
        benchSet: '3 tasks',
        recommended: true,
        note: 'Card pick · closest to the base model',
      },
    ],
    verified: GSQ_VERIFIED,
  },
  {
    id: 'nemochonk-nano-95b-a7b',
    name: 'NemoChonk-Nano-95B-A7B',
    family: 'nemochonk',
    familyLabel: 'NemoChonk',
    repo: 'ISTA-DASLab/NemoChonk-Nano-95B-A7B-Preview-GSQ-RCO-GGUF',
    cardUrl: 'https://huggingface.co/ISTA-DASLab/NemoChonk-Nano-95B-A7B-Preview-GSQ-RCO-GGUF',
    paramsLabel: '95B-A7B',
    paramsB: 95.2,
    architecture: 'Hybrid MoE · 512 experts · 1M context',
    blurb:
      '95.2B-parameter hybrid MoE with 6.7B active. Five builds from 26.51 GB; IQ3_S and IQ3_XXS keep 99.9% and 99.8% of the released base score.',
    chips: ['MoE 95B-A7B', '512 experts', '1M context', 'Vision'],
    gpuLabel: 'On GPU',
    gpuBasis: 'Official "On GPU" column = model file without the token embedding, with -ngl 99.',
    visionGB: 3.38,
    visionNote: 'mmproj BF16 3.38 GB; a 1.83 GB Q8_0 projector is also published.',
    sharedNote:
      'Token embedding 1.61 GB stays in system RAM. Vision projector BF16 3.38 GB (Q8_0 1.83 GB) optional; MTP draft 3.53 GB optional. The two smallest builds lose 10.6–13.3 points on DeepSWE 1.1.',
    baseAvg: 85.88,
    baseNote: 'Base is Mistral’s released FP8 / MXFP4 weights (4.79 bpw, 56.46 GB on GPU); task avg 85.88 over five tasks.',
    builds: [
      {
        id: 'IQ2_XXS',
        bpw: 2.25,
        gpuGB: 26.51,
        fileGB: 28.14,
        recoveryPct: 95.8,
        taskAvg: 82.29,
        benchSet: '5 tasks',
        note: 'Smallest; big agentic drop',
      },
      {
        id: 'IQ2_XS',
        bpw: 2.5,
        gpuGB: 29.46,
        fileGB: 31.09,
        recoveryPct: 95.0,
        taskAvg: 81.62,
        benchSet: '5 tasks',
        note: 'Agentic drop: −10.6 to −13.3 DeepSWE vs base',
      },
      {
        id: 'IQ2_S',
        bpw: 2.75,
        gpuGB: 32.42,
        fileGB: 34.05,
        recoveryPct: 98.7,
        taskAvg: 84.77,
        benchSet: '5 tasks',
      },
      {
        id: 'IQ3_XXS',
        bpw: 3.0,
        gpuGB: 35.38,
        fileGB: 37.01,
        recoveryPct: 99.8,
        taskAvg: 85.69,
        benchSet: '5 tasks',
        note: '99.8% retention, 3 GB lighter than IQ3_S',
      },
      {
        id: 'IQ3_S',
        bpw: 3.25,
        gpuGB: 38.34,
        fileGB: 39.97,
        recoveryPct: 99.9,
        taskAvg: 85.76,
        benchSet: '5 tasks',
        note: 'Highest retention on the card',
      },
    ],
    verified: GSQ_VERIFIED,
  },
  {
    id: 'deepseek-v4.1-flash-1214',
    name: 'DeepSeek-V4.1-Flash-1214',
    family: 'deepseek',
    familyLabel: 'DeepSeek',
    repo: 'ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF',
    cardUrl: 'https://huggingface.co/ISTA-DASLab/DeepSeek-V4.1-Flash-1214-GSQ-RCO-GGUF',
    paramsLabel: '763B',
    paramsB: 763.2,
    architecture: 'MoE · 384 experts · 6 active · 1M context',
    blurb:
      '763B MoE: 551.9B transformer weights plus a 196.6B Engram lookup table. Three 1.5–2.0 bpw builds; the card says Strata can run every build on a 12 GB GPU with offload.',
    chips: ['MoE 763B', '384 experts', '1M context', 'Vision'],
    gpuLabel: 'Backbone',
    gpuBasis: 'The card lists backbone shard size, not an "On GPU" column; the selector compares backbone size with your budget. Engram stays on SSD.',
    visionGB: 0.97,
    visionNote: 'mmproj BF16 0.97 GB; a 0.52 GB Q8_0 projector is also published.',
    extraDiskGB: 110.6,
    extraDiskNote: 'Engram lookup table (196.6B params, IQ4_NL) · 110.60 GB, identical for every build and required; load with --ple from SSD.',
    sharedNote:
      'Backbone is five shards (shard 1 metadata; shards 2–5 weights). Engram file 110.60 GB required and can stay on SSD. Vision projector 0.97 GB (Q8_0 0.52 GB) optional; DSpark draft 8.51 GB optional.',
    baseAvg: 93.83,
    baseNote: 'Base is the released FP8 dense / FP4 routed-expert checkpoint; task avg 93.83 over AIME25, GPQA-Diamond and LiveCodeBench v6.',
    builds: [
      {
        id: 'IQ1_S',
        bpw: 1.5,
        gpuGB: 103.84,
        fileGB: 103.84,
        recoveryPct: 98.9,
        taskAvg: 92.81,
        benchSet: '3 tasks',
        note: 'Smallest',
      },
      {
        id: 'IQ1_M',
        bpw: 1.75,
        gpuGB: 121.04,
        fileGB: 121.04,
        recoveryPct: 100.2,
        taskAvg: 94.0,
        benchSet: '3 tasks',
        note: 'Highest retention on the card',
      },
      {
        id: 'IQ2_XXS',
        bpw: 2.0,
        gpuGB: 138.81,
        fileGB: 138.81,
        recoveryPct: 99.7,
        taskAvg: 93.52,
        benchSet: '3 tasks',
        note: 'Level with base',
      },
    ],
    offloadHint:
      'Card: with Strata, every build runs on a single GPU with 12 GB VRAM and the rest of the backbone in system memory; Engram stays on SSD.',
    verified: GSQ_VERIFIED,
  },
  {
    id: 'qwen3.8-flash-next-coder',
    name: 'Qwen3.8-Flash-Next Coder',
    family: 'qwen',
    familyLabel: 'Qwen',
    repo: 'ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-Coder-GGUF',
    cardUrl: 'https://huggingface.co/ISTA-DASLab/Qwen3.8-Flash-Next-GSQ-RCO-Coder-GGUF',
    paramsLabel: '177B→117B',
    paramsB: 176.9,
    architecture: 'Expert-pruned MoE · 256 of 512 experts kept · code-focused',
    blurb:
      'Half of Flash-Next’s routed experts are removed and the rest stored at 3.5 bpw: 29.6 GB resident, effective 1.89 bpw over the original 176.9B model, aimed at code and tool use.',
    chips: ['Pruned MoE 177B', '256 experts kept', 'Code-focused'],
    gpuLabel: 'Resident',
    gpuBasis: 'Card lists shard 1 as the weights that must reside in memory (29.6 GB); shard 2 is a lookup table served from disk.',
    extraDiskGB: 28.8,
    extraDiskNote: 'Shard 2 n-gram table (IQ4_NL, 28.8 GB) is required, not pruned and not searched; total download 58.4 GB.',
    sharedNote:
      'Two shards required: 29.6 GB resident transformer weights + 28.8 GB n-gram table (can be served from disk). No mmproj projector is listed in the card.',
    baseAvg: 85.12,
    baseNote: 'Base BF16 scores: SWE-bench Verified 82.80, LiveCodeBench v6 87.43 (2-task avg 85.12).',
    builds: [
      {
        id: 'IQ1_M',
        bpw: 1.89,
        gpuGB: 29.6,
        fileGB: 29.6,
        recoveryPct: 97.9,
        taskAvg: 83.32,
        benchSet: '2 coding tasks',
        note: 'SWE-bench 79.20 (95.7%) · LCB 87.43 (100%)',
      },
    ],
    offloadHint: 'Card: Strata runs these GGUFs from 8 GB of VRAM with offload; not counted in the fit test here.',
    verified: GSQ_VERIFIED,
  },
];

export const GSQ_VRAM_PRESETS = [8, 12, 16, 24, 32, 48, 64, 96, 128];
export const GSQ_FAMILIES: Array<{ value: GsqFamily; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'qwen', label: 'Qwen' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'muse', label: 'Muse' },
  { value: 'inkling', label: 'Inkling' },
  { value: 'nemochonk', label: 'NemoChonk' },
];
export const GSQ_SORTS: Array<{ value: GsqSort; label: string }> = [
  { value: 'recovery', label: 'Best retention' },
  { value: 'smallest', label: 'Smallest fit' },
  { value: 'largest', label: 'Largest model' },
];

export interface GsqQuery {
  vramGB: number;
  headroomGB: number;
  includeVision: boolean;
  sort: GsqSort;
  family: GsqFamily;
  focus?: string;
}

export const GSQ_DEFAULT_QUERY: GsqQuery = {
  vramGB: 16,
  headroomGB: 2,
  includeVision: false,
  sort: 'recovery',
  family: 'all',
};

export interface GsqCandidate {
  model: GsqModel;
  build: GsqBuild;
  neededGB: number;
  spareGB: number;
  overByGB: number;
  fit: boolean;
  visionAddedGB: number;
  downloadGB: number;
  totalDownloadGB: number;
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function normalizeGsqQuery(raw: Partial<Record<keyof GsqQuery, unknown>>): GsqQuery {
  const vramGB = Math.round(clampNumber(raw.vramGB, 1, 512, GSQ_DEFAULT_QUERY.vramGB));
  const headroomGB = Math.round(clampNumber(raw.headroomGB, 0, 24, GSQ_DEFAULT_QUERY.headroomGB));
  const sort: GsqSort = GSQ_SORTS.some((s) => s.value === raw.sort) ? (raw.sort as GsqSort) : GSQ_DEFAULT_QUERY.sort;
  const family: GsqFamily = GSQ_FAMILIES.some((f) => f.value === raw.family)
    ? (raw.family as GsqFamily)
    : GSQ_DEFAULT_QUERY.family;
  let focus: string | undefined;
  if (typeof raw.focus === 'string' && raw.focus.includes(':')) {
    const [modelId, buildId] = raw.focus.split(':');
    const model = GSQ_MODELS.find((m) => m.id === modelId);
    if (model && model.builds.some((b) => b.id === buildId)) focus = `${modelId}:${buildId}`;
  }
  return {
    vramGB,
    headroomGB,
    includeVision: raw.includeVision === true || raw.includeVision === '1' || raw.includeVision === 'true',
    sort,
    family,
    focus,
  };
}

export function gsqBuildById(focus: string | undefined): { model: GsqModel; build: GsqBuild } | null {
  if (!focus || !focus.includes(':')) return null;
  const [modelId, buildId] = focus.split(':');
  const model = GSQ_MODELS.find((m) => m.id === modelId);
  const build = model?.builds.find((b) => b.id === buildId);
  return model && build ? { model, build } : null;
}

export function gsqCandidate(model: GsqModel, build: GsqBuild, query: Pick<GsqQuery, 'vramGB' | 'headroomGB' | 'includeVision'>): GsqCandidate {
  const budget = Math.max(0, query.vramGB - query.headroomGB);
  const visionAddedGB = query.includeVision && model.visionGB ? model.visionGB : 0;
  const neededGB = Math.round((build.gpuGB + visionAddedGB) * 100) / 100;
  const spareGB = Math.round((budget - neededGB) * 100) / 100;
  return {
    model,
    build,
    neededGB,
    spareGB,
    overByGB: Math.max(0, -spareGB),
    fit: neededGB <= budget + 1e-9,
    visionAddedGB,
    downloadGB: build.fileGB,
    totalDownloadGB: Math.round((build.fileGB + (model.extraDiskGB ?? 0)) * 100) / 100,
  };
}

function sortCandidates(list: GsqCandidate[], sort: GsqSort): GsqCandidate[] {
  return [...list].sort((a, b) => {
    if (sort === 'smallest') {
      return a.neededGB - b.neededGB || b.build.recoveryPct - a.build.recoveryPct || b.model.paramsB - a.model.paramsB;
    }
    if (sort === 'largest') {
      return (
        b.model.paramsB - a.model.paramsB ||
        b.build.recoveryPct - a.build.recoveryPct ||
        a.neededGB - b.neededGB
      );
    }
    return (
      b.build.recoveryPct - a.build.recoveryPct ||
      b.model.paramsB - a.model.paramsB ||
      a.neededGB - b.neededGB
    );
  });
}

export interface GsqPicks {
  budgetGB: number;
  fits: GsqCandidate[];
  nearMisses: GsqCandidate[];
  smallest: GsqCandidate | null;
  alsoFits: GsqCandidate[];
  focused: GsqCandidate | null;
  considered: GsqCandidate[];
}

export function pickGsqBuilds(raw: Partial<Record<keyof GsqQuery, unknown>> = {}): GsqPicks {
  const query = normalizeGsqQuery(raw);
  const budgetGB = Math.max(0, query.vramGB - query.headroomGB);
  const considered: GsqCandidate[] = [];
  for (const model of GSQ_MODELS) {
    for (const build of model.builds) {
      considered.push(gsqCandidate(model, build, query));
    }
  }
  const filtered = query.family === 'all' ? considered : considered.filter((c) => c.model.family === query.family);
  const fitsRaw = filtered.filter((c) => c.fit);
  const fits = sortCandidates(fitsRaw, query.sort);
  const nearMisses = filtered
    .filter((c) => !c.fit)
    .sort((a, b) => a.overByGB - b.overByGB || b.build.recoveryPct - a.build.recoveryPct)
    .slice(0, 3);
  const smallestPool = fits.length ? fits : filtered;
  const smallest = sortCandidates(smallestPool, 'smallest')[0] ?? null;

  // Also fits: up to 3 alternatives from different model families so the list is not four sizes of one model.
  const alsoFits: GsqCandidate[] = [];
  const usedModels = new Set<string>();
  if (fits[0]) usedModels.add(fits[0].model.id);
  for (const c of fits) {
    if (alsoFits.length >= 3) break;
    if (usedModels.has(c.model.id)) continue;
    usedModels.add(c.model.id);
    alsoFits.push(c);
  }

  const focusPair = gsqBuildById(query.focus);
  const focused = focusPair ? gsqCandidate(focusPair.model, focusPair.build, query) : null;

  return { budgetGB, fits, nearMisses, smallest, alsoFits, focused, considered };
}

export function buildGsqCommand(model: GsqModel, build: GsqBuild): string {
  const id = build.id;
  switch (model.id) {
    case 'qwen4-35b-a3b':
      return [
        `hf download ${model.repo} --include "*${id}*.gguf" "ngram/*BF16*" --local-dir .`,
        `ln -s ngram/Qwen4-35B-A3B-ngram-BF16.gguf Qwen4-35B-A3B-GSQ-RCO-${id}-00002-of-00002.gguf`,
        `llama-cli -m Qwen4-35B-A3B-GSQ-RCO-${id}-00001-of-00002.gguf -ngl 99 -p "Explain mixed-precision quantization."`,
      ].join('\n');
    case 'qwen3.8-27b':
      return [
        `hf download ${model.repo} --include "*${id}*.gguf" --local-dir .`,
        `llama-cli -m Qwen3.8-27B-GSQ-RCO-${id}.gguf -ngl 99 -p "Explain mixed-precision quantization."`,
      ].join('\n');
    case 'qwen3.8-flash-next':
      return [
        `hf download ${model.repo} --include "${id}/*" --local-dir .`,
        `llama-cli -m ${id}/Qwen3.8-Flash-Next-GSQ-RCO-${id}-00001-of-00002.gguf -lm mmap --lazy-mode on -ngl 99 -p "Explain mixed-precision quantization."`,
      ].join('\n');
    case 'muse-glimmer-1.5-30b':
      return [
        `hf download ${model.repo} --include "*${id}*.gguf" --local-dir .`,
        `llama-cli -m Muse-Glimmer-1.5-30B-GSQ-RCO-${id}.gguf -ngl 99 -p "Explain mixed-precision quantization."`,
      ].join('\n');
    case 'inkling-2-mini':
      return [
        `hf download ${model.repo} --include "*${id}*.gguf" --local-dir .`,
        `llama-cli -m Inkling-2-Mini-GSQ-RCO-${id}.gguf -ngl 99 -p "Explain mixed-precision quantization."`,
      ].join('\n');
    case 'nemochonk-nano-95b-a7b':
      return [
        `hf download ${model.repo} --include "*${id}*.gguf" --local-dir .`,
        `llama-cli -m NemoChonk-Nano-95B-A7B-Preview-GSQ-RCO-${id}.gguf -ngl 99 -p "Explain mixed-precision quantization."`,
      ].join('\n');
    case 'deepseek-v4.1-flash-1214':
      return [
        `hf download ${model.repo} --include "*${id}*.gguf" "DeepSeek-V4.1-Flash-1214-Engram-IQ4_NL.gguf" --local-dir .`,
        `llama-cli -m DeepSeek-V4.1-Flash-1214-GSQ-RCO-${id}-00001-of-00005.gguf --ple DeepSeek-V4.1-Flash-1214-Engram-IQ4_NL.gguf -ngl 99 -p "Explain mixed-precision quantization."`,
      ].join('\n');
    case 'qwen3.8-flash-next-coder':
      return [
        `hf download ${model.repo} --local-dir .`,
        `llama-cli -m IQ1_M/Qwen3.8-Flash-Next-GSQ-RCO-IQ1_M-00001-of-00002.gguf -p "Refactor this function to be iterative." -ngl 99`,
      ].join('\n');
    default:
      return `hf download ${model.repo} --local-dir .`;
  }
}

export function fmtGB(n: number): string {
  return `${Number(n).toFixed(2)} GB`;
}

export function fmtPct(n: number): string {
  return `${Number(n).toFixed(1)}%`;
}

export function gsqGpuShort(label: GsqModel['gpuLabel']): string {
  return label === 'On GPU' ? 'on GPU' : label.toLowerCase();
}

export function gsqGpuPhrase(model: GsqModel, neededGB: number): string {
  return `${fmtGB(neededGB)} ${gsqGpuShort(model.gpuLabel)}`;
}

export function summarizePick(c: GsqCandidate, query: Pick<GsqQuery, 'vramGB' | 'headroomGB' | 'includeVision'>): string {
  const verdict = c.fit ? `fits with ${fmtGB(c.spareGB)} to spare` : `over budget by ${fmtGB(c.overByGB)}`;
  const lines = [
    `GSQ-RCO pick for ${query.vramGB} GB GPU (${query.headroomGB} GB headroom${query.includeVision ? ', vision projector included' : ''})`,
    `${c.model.name} · ${c.build.id} — ${gsqGpuPhrase(c.model, c.neededGB)}, ${fmtPct(c.build.recoveryPct)} retention vs its own base (${c.build.benchSet}), ${verdict}.`,
    `Download: ${fmtGB(c.totalDownloadGB)} total (${fmtGB(c.downloadGB)} main file${c.model.extraDiskGB ? ` + ${fmtGB(c.model.extraDiskGB)} shared table` : ''}).`,
    `Official card: ${c.model.cardUrl}`,
    '',
    buildGsqCommand(c.model, c.build),
  ];
  return lines.join('\n');
}
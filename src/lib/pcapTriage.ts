/**
 * PacketTriage page data + browser-local PCAP first-look parser.
 *
 * The parser intentionally stays small and dependency-free: it reads classic PCAP and the
 * common PCAPNG blocks, counts hosts / conversations / protocols, extracts DNS queries, TLS
 * SNI and HTTP Host headers, and flags TCP handshake failures with Wireshark filters.
 * It is a 30-second first look, not a replacement for PacketTriage or Wireshark.
 */

export const PACKETTRIAGE_CHECKED = '2026-12-29';

export const PACKETTRIAGE_FACTS = {
  repo: 'https://github.com/devzeroo/PacketTriage',
  site: 'https://packettriage.com',
  license: 'AGPL-3.0',
  status: 'Beta',
  stars: 942,
  created: '2026-12-23',
  signatures: 330,
  signatureGroups: 19,
  formats: 'pcap, pcapng, gzip-compressed captures and pasted tcpdump text',
  local: true,
  free: true,
  limits: 'Detailed browser analysis covers up to 6 million packets at a time; a 3.9 GB / 6M-packet synthetic capture opened in about 90 seconds in Chrome. Diagnostic signatures are leads, not forensic proof.',
  accuracyNote: 'Most signature tests use synthetic traffic; only 62 public real captures are in the repo accuracy table (official README, checked 2026-12-29).',
} as const;

export interface ToolRow {
  id: string;
  name: string;
  bestFor: string;
  runs: string;
  free: string;
  capturePrivacy: string;
  strengths: string;
  limits: string;
  url: string;
  highlight?: boolean;
}

export const PCAP_TOOLS: ToolRow[] = [
  {
    id: 'packettriage',
    name: 'PacketTriage',
    bestFor: 'Fast local triage with plain-language diagnosis in the browser',
    runs: 'Browser (also single-file offline HTML or CLI)',
    free: 'Free, open source (AGPL-3.0), no account',
    capturePrivacy: 'Stays in the browser; no upload. Optional VirusTotal / Flima AI only with your own key',
    strengths: '330 signatures in 19 groups; diagnosis, assets, timeline, graph, file/credential views, before/after compare; gives next commands + Wireshark filters',
    limits: 'Beta; most signature tests are synthetic; not forensic proof; does not capture live traffic; browser memory ceiling on huge captures',
    url: 'https://packettriage.com',
    highlight: true,
  },
  {
    id: 'wireshark',
    name: 'Wireshark',
    bestFor: 'Deep packet-by-packet verification and decoding',
    runs: 'Desktop app (Windows, macOS, Linux)',
    free: 'Free, open source (GPLv2)',
    capturePrivacy: 'Local desktop analysis',
    strengths: 'Thousands of protocol dissectors, display filters, TCP stream reassembly, TLS decryption with keys, statistics, packet-level ground truth',
    limits: 'Manual workflow; no plain-language auto-diagnosis; steep learning curve for non-specialists; desktop install required',
    url: 'https://www.wireshark.org/',
  },
  {
    id: 'apackets',
    name: 'A-Packets',
    bestFor: 'Shareable online report without installing anything',
    runs: 'Browser upload, or on-premise',
    free: 'Free public analysis up to 25 MB; private packs from $6.99; workspaces from $11.99/month',
    capturePrivacy: 'Free reports are public and listed in a public feed; private storage is paid',
    strengths: 'Web report with hosts, credentials, TLS certificates, SMB/HTTP files, TLS/ARP alerts; REST API and email alerts on Professional/Advanced',
    limits: 'Free captures must be sanitized because reports are public; paid plans for sensitive traffic; upload required',
    url: 'https://apackets.com/',
  },
  {
    id: 'networkminer',
    name: 'NetworkMiner',
    bestFor: 'Artifact-first forensics: files, certificates, credentials',
    runs: 'Desktop app (Windows, Linux)',
    free: 'Free edition; Professional $1,300',
    capturePrivacy: 'Local desktop analysis',
    strengths: 'Host-centric view; carves files, images, e-mails and credentials from many protocols; live sniffing',
    limits: 'Free edition omits pcapng parsing, packet carving and several Pro features; not an automatic fault-diagnosis workflow; Pro price is high for occasional use',
    url: 'https://www.netresec.com/?page=Networkminer',
  },
  {
    id: 'packetsafari',
    name: 'PacketSafari',
    bestFor: 'Managed AI-assisted investigation and defensible reports',
    runs: 'Managed SaaS (EU/US), dedicated SaaS or on-premise',
    free: 'Free evaluation: $0 for one qualified small capture',
    capturePrivacy: 'Private workspace; cloud upload or on-premise deployment',
    strengths: 'Automated root-cause analysis, exact packet evidence, verification workflow, reviewable report, on-prem option',
    limits: 'Free tier is one qualified case; Analyst and Enterprise plans are contact-sales; heavier than a quick local look',
    url: 'https://www.packetsafari.com/',
  },
  {
    id: 'firstlook',
    name: 'This page’s PCAP First-Look',
    bestFor: '30-second check in the browser before choosing a full tool',
    runs: 'Browser, fully local (this page)',
    free: 'Free, no account, no upload',
    capturePrivacy: 'Stays in your tab; nothing is uploaded or stored',
    strengths: 'Packet/host/conversation counts, TCP SYN failures, RSTs, DNS queries, TLS SNI, HTTP hosts, copyable report + Wireshark filters and next commands',
    limits: 'First look only: no file carving, no TLS decryption, no full signature engine, no packet-by-packet UI. Use PacketTriage for full local triage or Wireshark for verification',
    url: 'https://aivista.app/packettriage/',
  },
];

export interface PickerGoal {
  id: string;
  label: string;
  desc: string;
  pick: string;
  runnerUp: string;
  avoid: string;
  why: string;
}

export const PICKER_GOALS: PickerGoal[] = [
  {
    id: 'quick-local',
    label: '30-second look first',
    desc: 'One capture, need to know what broke before opening a big tool',
    pick: 'firstlook',
    runnerUp: 'packettriage',
    avoid: 'Do not upload a sensitive capture to a free public analyzer.',
    why: 'Run this page’s local first-look to see handshake failures, top talkers, DNS, SNI and HTTP hosts. If the problem is not obvious, open the same file in PacketTriage for its 330-signature diagnosis.',
  },
  {
    id: 'full-local',
    label: 'Full local triage',
    desc: 'Need diagnosis, assets, timeline, graph and next steps without uploading',
    pick: 'packettriage',
    runnerUp: 'wireshark',
    avoid: 'Wireshark alone as the first pass — too manual for a 300k-packet outage file.',
    why: 'PacketTriage runs entirely in the browser, names the likely cause in plain language, and hands you the Wireshark filter. Verify any surprising finding in Wireshark before acting on it.',
  },
  {
    id: 'share-report',
    label: 'Shareable web report',
    desc: 'Sanitized lab or CTF capture you want to send as a link',
    pick: 'apackets',
    runnerUp: 'packettriage',
    avoid: 'Free public upload for production or incident captures.',
    why: 'A-Packets has a no-install browser report and a 25 MB free public tier. If the traffic is sensitive, use PacketTriage locally or an A-Packets private/on-prem plan instead.',
  },
  {
    id: 'deep-verify',
    label: 'Deep packet verification',
    desc: 'Confirm a finding, inspect bytes, reassemble streams or decrypt TLS',
    pick: 'wireshark',
    runnerUp: 'packettriage',
    avoid: 'Accepting an automated diagnosis as proof without checking the frames.',
    why: 'Wireshark is the ground truth for packet detail, display filters, TLS keylog decryption and export objects. Use PacketTriage first to get pointed at the right filter.',
  },
  {
    id: 'artifacts',
    label: 'Files & credentials',
    desc: 'Pull files, images, certificates or cleartext logins out of a capture',
    pick: 'networkminer',
    runnerUp: 'packettriage',
    avoid: 'The free NetworkMiner edition if you need pcapng parsing or packet carving.',
    why: 'NetworkMiner is host-centric and built for carving artifacts. PacketTriage also has Files, E-mails and Credentials views locally in the browser; compare which protocols you actually need.',
  },
  {
    id: 'enterprise',
    label: 'Managed investigation',
    desc: 'Need a governed workspace, AI-assisted RCA or on-prem enterprise deployment',
    pick: 'packetsafari',
    runnerUp: 'apackets',
    avoid: 'Enterprise SaaS when policy requires the capture to stay on your network.',
    why: 'PacketSafari offers a private workspace, packet-grounded AI investigation and on-prem options, but only a one-case free evaluation before sales. A-Packets has self-serve private plans and on-prem.',
  },
];

export const COMPARE_ROWS: Array<{ label: string; values: string[] }> = [
  { label: 'Runs in', values: ['Browser / offline HTML', 'Desktop', 'Browser upload / on-prem', 'Desktop', 'SaaS / on-prem', 'Browser (this tab)'] },
  { label: 'Free tier', values: ['Free, open source', 'Free, open source', '25 MB public report', 'Free edition; Pro $1,300', '1 qualified case', 'Free, unlimited local use'] },
  { label: 'Capture leaves your device', values: ['No (optional BYO key)', 'No', 'Yes (public free; private paid)', 'No', 'Yes (or on-prem)', 'No'] },
  { label: 'Plain-language auto diagnosis', values: ['330 signatures', 'No', 'Yes', 'No', 'Yes (AI-assisted)', 'Top TCP/DNS/TLS/HTTP findings'] },
  { label: 'Packet-level deep dive', values: ['Traffic view', 'Yes (gold standard)', 'Packet details', 'Host-centric', 'Report + evidence', 'No'] },
  { label: 'File / credential extraction', values: ['Yes (+Boss Mode with keys)', 'Export objects', 'Yes', 'Yes (strong)', 'Report evidence', 'No'] },
  { label: 'Gives Wireshark filter / next command', values: ['Yes', '—', 'Partial', 'No', 'Yes (evidence links)', 'Yes'] },
  { label: 'Best first move', values: ['Full local triage', 'Confirm a finding', 'Share a sanitized report', 'Carve artifacts', 'Managed investigation', 'Quick local sanity check'] },
];

/* -------------------------------------------------------------------------- */
/* PCAP first-look parser                                                      */
/* -------------------------------------------------------------------------- */

export type Severity = 'critical' | 'warn' | 'info';

export interface Finding {
  id: string;
  severity: Severity;
  title: string;
  detail: string;
  filter: string;
  next: string;
}

export interface HostStat {
  ip: string;
  packets: number;
  bytes: number;
}

export interface ConversationStat {
  key: string;
  a: string;
  b: string;
  protocol: string;
  packets: number;
  bytes: number;
  initiator?: string;
  target?: string;
  synAttempts: number;
  synAcks: number;
  rsts: number;
  status: 'ok' | 'no_response' | 'refused' | 'handshake' | 'no_syn';
}

export interface ServiceStat {
  service: string;
  packets: number;
  port: number;
  protocol: string;
}

export interface PcapSummary {
  format: 'pcap' | 'pcapng';
  linkTypes: number[];
  totalPackets: number;
  decodedPackets: number;
  skippedPackets: number;
  totalBytes: number;
  startTime: number;
  endTime: number;
  durationSec: number;
  hosts: HostStat[];
  topConversations: ConversationStat[];
  protocols: Array<{ name: string; packets: number }>;
  services: ServiceStat[];
  dnsQueries: string[];
  tlsServers: string[];
  httpHosts: string[];
  findings: Finding[];
  tcpFlows: number;
}

interface ParsedPacket {
  ts: number;
  frameLen: number;
  src: string;
  dst: string;
  proto: string;
  srcPort?: number;
  dstPort?: number;
  tcpFlags?: number;
  payload?: Uint8Array;
}

interface RawPacket {
  ts: number;
  data: Uint8Array;
  linkType: number;
  frameLen: number;
}

const SERVICE_BY_PORT: Record<string, string> = {
  'tcp:443': 'HTTPS / TLS',
  'tcp:80': 'HTTP',
  'tcp:8080': 'HTTP alt',
  'tcp:22': 'SSH',
  'tcp:3389': 'RDP',
  'tcp:445': 'SMB',
  'tcp:5432': 'PostgreSQL',
  'tcp:3306': 'MySQL',
  'tcp:6379': 'Redis',
  'tcp:25': 'SMTP',
  'tcp:587': 'SMTP submission',
  'tcp:110': 'POP3',
  'tcp:143': 'IMAP',
  'tcp:53': 'DNS over TCP',
  'tcp:27017': 'MongoDB',
  'udp:53': 'DNS',
  'udp:123': 'NTP',
  'udp:161': 'SNMP',
  'udp:443': 'QUIC / HTTP3',
  'udp:67': 'DHCP',
  'udp:68': 'DHCP',
  'udp:5060': 'SIP',
  'udp:5353': 'mDNS',
};

function u16(b: Uint8Array, o: number, le = false): number {
  return le ? b[o]! | (b[o + 1]! << 8) : (b[o]! << 8) | b[o + 1]!;
}
function u32(b: Uint8Array, o: number, le = false): number {
  return le
    ? (b[o]! | (b[o + 1]! << 8) | (b[o + 2]! << 16) | (b[o + 3]! << 24)) >>> 0
    : ((b[o]! << 24) | (b[o + 1]! << 16) | (b[o + 2]! << 8) | b[o + 3]!) >>> 0;
}
function ascii(b: Uint8Array, start: number, end: number): string {
  let out = '';
  for (let i = start; i < end && i < b.length; i++) out += String.fromCharCode(b[i]!);
  return out;
}
function ipv4(b: Uint8Array, o: number): string {
  return `${b[o]}.${b[o + 1]}.${b[o + 2]}.${b[o + 3]}`;
}
function ipv6(b: Uint8Array, o: number): string {
  const parts: string[] = [];
  for (let i = 0; i < 16; i += 2) parts.push(u16(b, o + i).toString(16));
  return parts.join(':').replace(/\b0+(?=[0-9a-f])/g, '').replace(/:0:0:0:0:0:0:0:/, '::').replace(/:0:0:0:0:0:0:/, '::').replace(/:0:0:0:0:0:/, '::').replace(/:0:0:0:0:/, '::').replace(/:0:0:0:/, '::').replace(/:0:0:/, '::');
}

function parseTcpFlags(payload: Uint8Array): { srcPort: number; dstPort: number; flags: number; payload: Uint8Array; src: string; dst: string } | null {
  if (payload.length < 20) return null;
  const srcPort = u16(payload, 0);
  const dstPort = u16(payload, 2);
  const dataOffset = (payload[12]! >> 4) * 4;
  if (dataOffset < 20 || payload.length < dataOffset) return null;
  const flags = payload[13]!;
  return { srcPort, dstPort, flags, payload: payload.slice(dataOffset), src: '', dst: '' };
}

function parseUdp(payload: Uint8Array): { srcPort: number; dstPort: number; payload: Uint8Array } | null {
  if (payload.length < 8) return null;
  return { srcPort: u16(payload, 0), dstPort: u16(payload, 2), payload: payload.slice(8) };
}

/** Parse one link-layer frame into a small normalized packet. */
function decodeFrame(raw: Uint8Array, linkType: number, ts: number, frameLen: number): ParsedPacket | null {
  let off = 0;
  let etherType = 0;
  if (linkType === 1) {
    // Ethernet II (+ 802.1Q / QinQ)
    if (raw.length < 14) return null;
    etherType = u16(raw, 12);
    off = 14;
    while ((etherType === 0x8100 || etherType === 0x88a8) && raw.length >= off + 4) {
      etherType = u16(raw, off + 2);
      off += 4;
    }
  } else if (linkType === 113) {
    // Linux cooked capture v1
    if (raw.length < 16) return null;
    etherType = u16(raw, 14);
    off = 16;
  } else if (linkType === 276) {
    // Linux cooked capture v2
    if (raw.length < 20) return null;
    etherType = u16(raw, 0);
    off = 20;
  } else if (linkType === 0 || linkType === 108) {
    // BSD loopback / OpenBSD loopback: 4-byte address family
    if (raw.length < 4) return null;
    const v = raw[4]! >> 4;
    etherType = v === 6 ? 0x86dd : 0x0800;
    off = 4;
  } else if (linkType === 101) {
    // Raw IP
    if (raw.length < 1) return null;
    etherType = (raw[0]! >> 4) === 6 ? 0x86dd : 0x0800;
    off = 0;
  } else {
    return null;
  }

  if (etherType === 0x0806) {
    if (off + 28 > raw.length) return null;
    return { ts, frameLen, src: 'ARP', dst: 'ARP', proto: 'ARP' };
  }
  if (etherType !== 0x0800 && etherType !== 0x86dd) return null;

  let ip = raw.subarray(off);
  let version = 0;
  if (etherType === 0x86dd) {
    version = 6;
  } else {
    if (ip.length < 20) return null;
    version = ip[0]! >> 4;
  }

  let src: string;
  let dst: string;
  let protocolNum = 0;
  if (version === 4) {
    const ihl = (ip[0]! & 0x0f) * 4;
    if (ihl < 20 || ip.length < ihl) return null;
    protocolNum = ip[9]!;
    src = ipv4(ip, 12);
    dst = ipv4(ip, 16);
    ip = ip.subarray(ihl);
  } else if (version === 6) {
    if (ip.length < 40) return null;
    protocolNum = ip[6]!;
    src = ipv6(ip, 8);
    dst = ipv6(ip, 24);
    let cur = ip.subarray(40);
    // Walk the common IPv6 extension headers; stop at transport or unknown.
    let guard = 0;
    while ((protocolNum === 0 || protocolNum === 43 || protocolNum === 60 || protocolNum === 44) && guard++ < 6) {
      if (protocolNum === 44) {
        if (cur.length < 8) return null;
        protocolNum = cur[0]!;
        cur = cur.subarray(8);
      } else {
        if (cur.length < 2) return null;
        const hdrLen = (cur[1]! + 1) * 8;
        if (cur.length < hdrLen) return null;
        protocolNum = cur[0]!;
        cur = cur.subarray(hdrLen);
      }
    }
    ip = cur;
  } else {
    return null;
  }

  if (protocolNum === 1) return { ts, frameLen, src, dst, proto: 'ICMP' };
  if (protocolNum === 58) return { ts, frameLen, src, dst, proto: 'ICMPv6' };
  if (protocolNum === 6) {
    const tcp = parseTcpFlags(ip);
    if (!tcp) return null;
    return { ts, frameLen, src, dst, proto: 'TCP', srcPort: tcp.srcPort, dstPort: tcp.dstPort, tcpFlags: tcp.flags, payload: tcp.payload };
  }
  if (protocolNum === 17) {
    const udp = parseUdp(ip);
    if (!udp) return null;
    return { ts, frameLen, src, dst, proto: 'UDP', srcPort: udp.srcPort, dstPort: udp.dstPort, payload: udp.payload };
  }
  return { ts, frameLen, src, dst, proto: `IP/${protocolNum}` };
}

function readClassicPcap(buf: Uint8Array): RawPacket[] {
  if (buf.length < 24) throw new Error('This file is too small to be a PCAP capture.');
  const magic = buf.subarray(0, 4);
  const magicLe = magic[0] === 0xd4 && magic[1] === 0xc3 && magic[2] === 0xb2 && magic[3] === 0xa1;
  const magicBe = magic[0] === 0xa1 && magic[1] === 0xb2 && magic[2] === 0xc3 && magic[3] === 0xd4;
  const nanoLe = magic[0] === 0x4d && magic[1] === 0x3c && magic[2] === 0xb2 && magic[3] === 0xa1;
  const nanoBe = magic[0] === 0xa1 && magic[1] === 0xb2 && magic[2] === 0x3c && magic[3] === 0x4d;
  if (!magicLe && !magicBe && !nanoLe && !nanoBe) throw new Error('Not a classic PCAP file (magic does not match).');
  const le = magicLe || nanoLe;
  const nano = nanoLe || nanoBe;
  const linkType = u32(buf, 20, le) & 0xffff;
  const packets: RawPacket[] = [];
  let off = 24;
  while (off + 16 <= buf.length) {
    const tsSec = u32(buf, off, le);
    const tsFrac = u32(buf, off + 4, le);
    const inclLen = u32(buf, off + 8, le);
    const origLen = u32(buf, off + 12, le);
    off += 16;
    if (off + inclLen > buf.length) break;
    packets.push({ ts: tsSec + tsFrac / (nano ? 1e9 : 1e6), data: buf.subarray(off, off + inclLen), linkType, frameLen: origLen || inclLen });
    off += inclLen;
  }
  return packets;
}

function readPcapng(buf: Uint8Array): RawPacket[] {
  const packets: RawPacket[] = [];
  let off = 0;
  let le = true;
  const interfaces: Array<{ linkType: number; tsUnits: number }> = [];
  while (off + 12 <= buf.length) {
    const blockType = u32(buf, off, le);
    if (blockType === 0x0a0d0d0a) {
      // Section Header Block: byte-order magic decides endianness for this section.
      if (off + 12 > buf.length) break;
      le = buf[off + 8] === 0x4d && buf[off + 9] === 0x3c && buf[off + 10] === 0x2b && buf[off + 11] === 0x1a;
      interfaces.length = 0;
    }
    const totalLen = u32(buf, off + 4, le);
    if (totalLen < 12 || off + totalLen > buf.length) break;
    const body = off + 8;
    if (blockType === 0x00000001) {
      // Interface Description Block
      const linkType = u16(buf, body, le);
      let tsUnits = 1e-6;
      // options start after linktype(2) reserved(2) snaplen(4)
      let o = body + 8;
      const end = off + totalLen - 4;
      while (o + 4 <= end) {
        const code = u16(buf, o, le);
        const len = u16(buf, o + 2, le);
        if (code === 0) break;
        if (code === 9 && len >= 1 && o + 4 < end) {
          const raw = buf[o + 4]!;
          tsUnits = raw & 0x80 ? 2 ** -(raw & 0x7f) : 10 ** -raw;
        }
        o += 4 + len + ((4 - (len % 4)) % 4);
      }
      interfaces.push({ linkType, tsUnits });
    } else if (blockType === 0x00000006) {
      // Enhanced Packet Block
      if (body + 20 > off + totalLen) break;
      const ifaceId = u32(buf, body, le);
      const tsHigh = u32(buf, body + 4, le);
      const tsLow = u32(buf, body + 8, le);
      const capLen = u32(buf, body + 12, le);
      const origLen = u32(buf, body + 16, le);
      const iface = interfaces[ifaceId] ?? { linkType: interfaces[0]?.linkType ?? 1, tsUnits: interfaces[0]?.tsUnits ?? 1e-6 };
      if (body + 20 + capLen > off + totalLen) break;
      packets.push({
        ts: (tsHigh * 4294967296 + tsLow) * iface.tsUnits,
        data: buf.subarray(body + 20, body + 20 + capLen),
        linkType: iface.linkType,
        frameLen: origLen || capLen,
      });
    } else if (blockType === 0x00000003) {
      // Simple Packet Block (interface 0, captured length is original length bounded by block size)
      const origLen = u32(buf, body, le);
      const avail = totalLen - 16;
      const capLen = Math.min(origLen, avail);
      const iface = interfaces[0] ?? { linkType: 1, tsUnits: 1e-6 };
      packets.push({ ts: 0, data: buf.subarray(body + 4, body + 4 + capLen), linkType: iface.linkType, frameLen: origLen || capLen });
    } else if (blockType === 0x00000002) {
      // Obsolete Packet Block
      if (body + 20 > off + totalLen) break;
      const ifaceId = u16(buf, body, le);
      const tsHigh = u32(buf, body + 4, le);
      const tsLow = u32(buf, body + 8, le);
      const capLen = u32(buf, body + 12, le);
      const origLen = u32(buf, body + 16, le);
      const iface = interfaces[ifaceId] ?? interfaces[0] ?? { linkType: 1, tsUnits: 1e-6 };
      if (body + 20 + capLen > off + totalLen) break;
      packets.push({
        ts: (tsHigh * 4294967296 + tsLow) * iface.tsUnits,
        data: buf.subarray(body + 20, body + 20 + capLen),
        linkType: iface.linkType,
        frameLen: origLen || capLen,
      });
    }
    off += totalLen;
  }
  return packets;
}

function parseDnsQuery(payload: Uint8Array): string | null {
  if (payload.length < 13) return null;
  const flags = u16(payload, 2);
  if ((flags & 0x8000) !== 0) return null; // response
  const qdCount = u16(payload, 4);
  if (qdCount < 1) return null;
  let o = 12;
  const labels: string[] = [];
  while (o < payload.length && labels.length < 12) {
    const len = payload[o++]!;
    if (len === 0) break;
    if (len & 0xc0) return null; // compression pointer in a question is invalid for the first name
    if (o + len > payload.length) return null;
    let label = '';
    for (let i = 0; i < len; i++) {
      const c = payload[o + i]!;
      label += c >= 0x21 && c <= 0x7e ? String.fromCharCode(c) : '?';
    }
    labels.push(label);
    o += len;
  }
  return labels.length ? labels.join('.').toLowerCase() : null;
}

/** Extract the SNI hostname from a TCP payload that starts with a TLS ClientHello record. */
export function parseTlsSni(payload: Uint8Array): string | null {
  if (payload.length < 5 + 4 + 2 + 32 + 1 + 2 + 1 + 2) return null;
  if (payload[0] !== 0x16 || payload[1] !== 0x03) return null;
  let o = 5; // TLS record header
  if (payload[o] !== 0x01) return null; // ClientHello
  o += 4; // handshake type + 3-byte length
  o += 2 + 32; // client version + random
  if (o >= payload.length) return null;
  const sidLen = payload[o++]!;
  o += sidLen;
  if (o + 2 > payload.length) return null;
  const suitesLen = u16(payload, o);
  o += 2 + suitesLen;
  if (o + 1 > payload.length) return null;
  const compLen = payload[o++]!;
  o += compLen;
  if (o + 2 > payload.length) return null;
  const extLen = u16(payload, o);
  o += 2;
  const extEnd = Math.min(payload.length, o + extLen);
  while (o + 4 <= extEnd) {
    const type = u16(payload, o);
    const len = u16(payload, o + 2);
    o += 4;
    if (o + len > extEnd) break;
    if (type === 0x0000) {
      // server_name extension: list length (2), name type (1), name length (2), name
      let p = o + 2;
      const end = o + len;
      while (p + 3 <= end) {
        const nameType = payload[p];
        const nameLen = u16(payload, p + 1);
        p += 3;
        if (p + nameLen > end) break;
        if (nameType === 0) {
          let host = '';
          for (let i = 0; i < nameLen; i++) host += String.fromCharCode(payload[p + i]!);
          return host.toLowerCase();
        }
        p += nameLen;
      }
    }
    o += len;
  }
  return null;
}

function parseHttpHost(payload: Uint8Array): string | null {
  if (payload.length < 16) return null;
  const head = ascii(payload, 0, Math.min(payload.length, 64));
  if (!/^(GET|POST|PUT|HEAD|PATCH|DELETE|OPTIONS) \//.test(head)) return null;
  const text = ascii(payload, 0, Math.min(payload.length, 4096));
  const m = /\r?\nHost:\s*([^\r\n]+)/i.exec(text);
  return m ? m[1]!.trim().toLowerCase() : null;
}

/** Parse a PCAP or PCAPNG buffer into the first-look summary shown on the page. */
export function analyzeCapture(buffer: ArrayBuffer | Uint8Array): PcapSummary {
  const buf = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (buf.length < 4) throw new Error('This file is too small to be a capture.');
  const isNg = buf[0] === 0x0a && buf[1] === 0x0d && buf[2] === 0x0d && buf[3] === 0x0a;
  const isPcap = buf[0] === 0xd4 || buf[0] === 0xa1 || buf[0] === 0x4d;
  if (!isNg && !isPcap) throw new Error('Not a PCAP or PCAPNG file. Export the capture as .pcap or .pcapng and try again.');
  const rawPackets = isNg ? readPcapng(buf) : readClassicPcap(buf);
  if (rawPackets.length === 0) throw new Error('No packets found in this capture. Check that the file is not empty or truncated.');

  let totalBytes = 0;
  let startTime = Infinity;
  let endTime = -Infinity;
  let decoded = 0;
  let skipped = 0;
  const linkTypes = new Set<number>();
  const hostMap = new Map<string, HostStat>();
  const protoCounts = new Map<string, number>();
  const serviceCounts = new Map<string, { service: string; packets: number; port: number; protocol: string }>();
  const convMap = new Map<string, ConversationStat>();
  const dnsSet = new Set<string>();
  const tlsSet = new Set<string>();
  const httpSet = new Set<string>();
  let tcpFlows = 0;

  const touchHost = (ip: string, bytes: number) => {
    const h = hostMap.get(ip);
    if (h) { h.packets++; h.bytes += bytes; } else hostMap.set(ip, { ip, packets: 1, bytes });
  };

  for (const rp of rawPackets) {
    linkTypes.add(rp.linkType);
    totalBytes += rp.frameLen;
    if (rp.ts > 0) { if (rp.ts < startTime) startTime = rp.ts; if (rp.ts > endTime) endTime = rp.ts; }
    const p = decodeFrame(rp.data, rp.linkType, rp.ts, rp.frameLen);
    if (!p) { skipped++; continue; }
    decoded++;
    protoCounts.set(p.proto, (protoCounts.get(p.proto) ?? 0) + 1);
    if (p.proto === 'ARP') { touchHost('ARP broadcast', rp.frameLen); continue; }
    if (p.src === 'ARP' || p.dst === 'ARP') continue;
    touchHost(p.src, rp.frameLen);
    touchHost(p.dst, rp.frameLen);

    if (p.srcPort !== undefined && p.dstPort !== undefined) {
      // Normalize the service by the server side: prefer well-known port.
      const srvPort = (SERVICE_BY_PORT[`${p.proto === 'TCP' ? 'tcp' : 'udp'}:${p.srcPort}`] && !SERVICE_BY_PORT[`${p.proto === 'TCP' ? 'tcp' : 'udp'}:${p.dstPort}`]) ? p.srcPort : p.dstPort;
      const key = `${p.proto === 'TCP' ? 'tcp' : 'udp'}:${srvPort}`;
      const svc = SERVICE_BY_PORT[key];
      if (svc) {
        const cur = serviceCounts.get(key);
        if (cur) cur.packets++;
        else serviceCounts.set(key, { service: svc, packets: 1, port: srvPort, protocol: p.proto });
      }

      if (p.proto === 'TCP') {
        const a = `${p.src}:${p.srcPort}`;
        const b = `${p.dst}:${p.dstPort}`;
        const [x, y] = a < b ? [a, b] : [b, a];
        const ckey = `${p.proto}|${x}|${y}`;
        let c = convMap.get(ckey);
        if (!c) {
          c = { key: ckey, a: x, b: y, protocol: 'TCP', packets: 0, bytes: 0, synAttempts: 0, synAcks: 0, rsts: 0, status: 'no_syn' };
          convMap.set(ckey, c);
          tcpFlows++;
        }
        c.packets++;
        c.bytes += rp.frameLen;
        const flags = p.tcpFlags ?? 0;
        const syn = (flags & 0x02) !== 0;
        const ack = (flags & 0x10) !== 0;
        const rst = (flags & 0x04) !== 0;
        const from = `${p.src}:${p.srcPort}`;
        if (syn && !ack) {
          if (!c.initiator) {
            c.initiator = from;
            c.target = from === x ? y : x;
          }
          if (from === c.initiator) c.synAttempts++;
        } else if (syn && ack) {
          if (c.initiator && from !== c.initiator) c.synAcks++;
          else if (!c.initiator) c.status = 'handshake';
        } else if (rst) {
          if (c.initiator && from !== c.initiator) c.rsts++;
        }
        if (c.initiator) {
          c.status = c.rsts > 0 ? 'refused' : c.synAcks > 0 ? 'ok' : 'no_response';
        }
      } else if (p.proto === 'UDP' && (p.srcPort === 53 || p.dstPort === 53) && p.payload) {
        const q = parseDnsQuery(p.payload);
        if (q) dnsSet.add(q);
      }
    }

    if (p.proto === 'TCP' && p.payload && p.payload.length > 0) {
      const sni = parseTlsSni(p.payload);
      if (sni) tlsSet.add(sni);
      const host = parseHttpHost(p.payload);
      if (host) httpSet.add(host);
    }
  }

  if (startTime === Infinity) { startTime = 0; endTime = 0; }
  const durationSec = Math.max(0, endTime - startTime);
  const hosts = [...hostMap.values()].sort((a, b) => b.bytes - a.bytes).slice(0, 8);
  const conversations = [...convMap.values()];
  const findings: Finding[] = [];

  const failed = conversations.filter((c) => c.status === 'no_response' && c.initiator).sort((a, b) => b.synAttempts - a.synAttempts);
  for (const c of failed.slice(0, 6)) {
    const [ip, port] = splitEndpoint(c.target ?? '');
    const filter = `ip.addr == ${ip} && tcp.port == ${port} && tcp.flags.syn == 1`;
    findings.push({
      id: `syn-${c.key}`,
      severity: c.synAttempts >= 3 ? 'critical' : 'warn',
      title: `${c.target} did not answer SYN`,
      detail: `${c.synAttempts} SYN${c.synAttempts === 1 ? '' : 's'} from ${c.initiator}, no SYN-ACK or RST seen in this capture. Possible causes: firewall drop, service down, wrong port, or capture only on the client side.`,
      filter,
      next: `Capture on the server side to see whether the SYN arrives: tcpdump -ni any host ${ip} and port ${port}`,
    });
  }
  const refused = conversations.filter((c) => c.status === 'refused' && c.initiator);
  if (refused.length) {
    const sample = refused[0]!;
    findings.push({
      id: 'tcp-refused',
      severity: 'warn',
      title: `${refused.length} TCP connection${refused.length === 1 ? '' : 's'} refused with RST`,
      detail: `Example: ${sample.initiator} → ${sample.target}. The host is reachable but nothing is listening on that port (or a firewall rejects it).`,
      filter: 'tcp.flags.reset == 1',
      next: `Confirm the listener on the server: ss -lntp | grep ${splitEndpoint(sample.target ?? '')[1] || 'PORT'}`,
    });
  }
  if (httpSet.size) {
    findings.push({
      id: 'http-cleartext',
      severity: 'warn',
      title: `Cleartext HTTP traffic observed (${httpSet.size} host${httpSet.size === 1 ? '' : 's'})`,
      detail: `Host headers seen without TLS: ${[...httpSet].slice(0, 5).join(', ')}. Treat any cookies, tokens or form fields in this capture as exposed.`,
      filter: 'http.request || http.response',
      next: 'Check what was sent in cleartext before sharing the capture; prefer HTTPS for anything carrying credentials.',
    });
  }
  if (dnsSet.size) {
    findings.push({
      id: 'dns-observed',
      severity: 'info',
      title: `${dnsSet.size} DNS name${dnsSet.size === 1 ? '' : 's'} queried in cleartext`,
      detail: `Top queries in this capture: ${[...dnsSet].slice(0, 6).join(', ')}. DNS metadata reveals internal names and can point to failed lookups.`,
      filter: 'dns.flags.response == 0',
      next: 'Look for repeated NXDOMAIN or queries to unexpected domains before ruling out DNS as the cause.',
    });
  }
  if (tlsSet.size) {
    findings.push({
      id: 'tls-sni',
      severity: 'info',
      title: `${tlsSet.size} TLS server name${tlsSet.size === 1 ? '' : 's'} (SNI) observed`,
      detail: `TLS ClientHello hostnames: ${[...tlsSet].slice(0, 6).join(', ')}. Encrypted payload is not inspected here; this is handshake metadata only.`,
      filter: 'tls.handshake.extensions_server_name',
      next: 'Use PacketTriage or Wireshark with a TLS key log if you need to inspect encrypted contents.',
    });
  }
  if (skipped > 0) {
    findings.push({
      id: 'skipped-packets',
      severity: 'info',
      title: `${skipped} packet${skipped === 1 ? '' : 's'} could not be decoded`,
      detail: `Decoded ${decoded} of ${rawPackets.length} packets. Unsupported link type, encrypted 802.11 or truncated records can cause skipped packets.`,
      filter: 'frame',
      next: 'If many packets were skipped, check the capture link type with capinfos or open it in PacketTriage.',
    });
  }
  if (failed.length === 0 && refused.length === 0) {
    findings.push({
      id: 'no-tcp-failures',
      severity: 'info',
      title: 'No SYN timeout or RST-based connection failure found',
      detail: 'TCP handshakes that appear in this capture look answered. The issue may be application-level, DNS, latency, or on a side of the connection not captured.',
      filter: 'tcp.flags.syn == 1 || tcp.flags.reset == 1',
      next: 'Check TLS handshakes, HTTP status codes and retransmissions in Wireshark, or open the capture in PacketTriage for more signatures.',
    });
  }

  const protocols = [...protoCounts.entries()].map(([name, packets]) => ({ name, packets })).sort((a, b) => b.packets - a.packets);
  const services = [...serviceCounts.values()].sort((a, b) => b.packets - a.packets).slice(0, 8);

  return {
    format: isNg ? 'pcapng' : 'pcap',
    linkTypes: [...linkTypes],
    totalPackets: rawPackets.length,
    decodedPackets: decoded,
    skippedPackets: skipped,
    totalBytes,
    startTime,
    endTime,
    durationSec,
    hosts,
    topConversations: conversations.sort((a, b) => b.bytes - a.bytes).slice(0, 8),
    protocols,
    services,
    dnsQueries: [...dnsSet].sort(),
    tlsServers: [...tlsSet].sort(),
    httpHosts: [...httpSet].sort(),
    findings,
    tcpFlows,
  };
}

function splitEndpoint(ep: string): [string, string] {
  const i = ep.lastIndexOf(':');
  if (i < 0) return [ep, ''];
  return [ep.slice(0, i), ep.slice(i + 1)];
}

export function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export function fmtDuration(sec: number): string {
  if (sec < 1) return `${Math.round(sec * 1000)} ms`;
  if (sec < 60) return `${sec.toFixed(2)} s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}m ${s}s`;
}

export function buildPcapReport(summary: PcapSummary, fileName = 'capture'): string {
  const lines: string[] = [];
  lines.push(`PCAP first look — ${fileName}`);
  lines.push(`aivista.app/packettriage | parsed locally in the browser, checked ${PACKETTRIAGE_CHECKED}`);
  lines.push('');
  lines.push(`Format: ${summary.format} (link types ${summary.linkTypes.join(', ') || 'unknown'})`);
  lines.push(`Packets: ${summary.totalPackets} (${summary.decodedPackets} decoded, ${summary.skippedPackets} skipped)`);
  lines.push(`Bytes: ${fmtBytes(summary.totalBytes)} | Duration: ${fmtDuration(summary.durationSec)} | TCP flows: ${summary.tcpFlows}`);
  lines.push('');
  lines.push('Top hosts:');
  for (const h of summary.hosts.slice(0, 6)) lines.push(`- ${h.ip}: ${h.packets} pkts, ${fmtBytes(h.bytes)}`);
  lines.push('');
  lines.push('Top services:');
  for (const s of summary.services.slice(0, 6)) lines.push(`- ${s.protocol} ${s.port} ${s.service}: ${s.packets} pkts`);
  lines.push('');
  lines.push('Findings:');
  for (const f of summary.findings) {
    lines.push(`- [${f.severity.toUpperCase()}] ${f.title}`);
    lines.push(`  ${f.detail}`);
    lines.push(`  Wireshark filter: ${f.filter}`);
    lines.push(`  Next: ${f.next}`);
  }
  if (summary.dnsQueries.length) {
    lines.push('');
    lines.push(`DNS queries: ${summary.dnsQueries.slice(0, 20).join(', ')}`);
  }
  if (summary.tlsServers.length) {
    lines.push('');
    lines.push(`TLS SNI hosts: ${summary.tlsServers.slice(0, 20).join(', ')}`);
  }
  if (summary.httpHosts.length) {
    lines.push('');
    lines.push(`HTTP Host headers: ${summary.httpHosts.slice(0, 20).join(', ')}`);
  }
  lines.push('');
  lines.push('First look only. Confirm findings in PacketTriage or Wireshark before acting on them.');
  return lines.join('\n');
}

/* -------------------------------------------------------------------------- */
/* Synthetic demo capture (for the one-click sample)                           */
/* -------------------------------------------------------------------------- */

interface DemoPacketSpec {
  ts: number;
  srcIp: string;
  dstIp: string;
  srcPort: number;
  dstPort: number;
  kind: 'tcp' | 'udp';
  flags?: number;
  payload?: Uint8Array;
}

function ipBytes(ip: string): number[] {
  return ip.split('.').map((x) => Number(x) & 0xff);
}

function buildFrame(spec: DemoPacketSpec): Uint8Array {
  const payload = spec.payload ?? new Uint8Array(0);
  const isTcp = spec.kind === 'tcp';
  const l4Len = (isTcp ? 20 : 8) + payload.length;
  const ipLen = 20 + l4Len;
  const frame = new Uint8Array(14 + ipLen);
  // Ethernet
  const dstMac = [0x02, 0x00, 0x00, 0x00, 0x00, 0x02];
  const srcMac = [0x02, 0x00, 0x00, 0x00, 0x00, 0x01];
  frame.set(dstMac, 0);
  frame.set(srcMac, 6);
  frame[12] = 0x08; frame[13] = 0x00;
  // IPv4
  const ip = 14;
  frame[ip] = 0x45;
  frame[ip + 1] = 0;
  frame[ip + 2] = (ipLen >> 8) & 0xff;
  frame[ip + 3] = ipLen & 0xff;
  frame[ip + 4] = 0x12; frame[ip + 5] = 0x34;
  frame[ip + 6] = 0x40; frame[ip + 7] = 0x00;
  frame[ip + 8] = 64;
  frame[ip + 9] = isTcp ? 6 : 17;
  frame.set(ipBytes(spec.srcIp), ip + 12);
  frame.set(ipBytes(spec.dstIp), ip + 16);
  // Layer 4
  const l4 = ip + 20;
  frame[l4] = (spec.srcPort >> 8) & 0xff; frame[l4 + 1] = spec.srcPort & 0xff;
  frame[l4 + 2] = (spec.dstPort >> 8) & 0xff; frame[l4 + 3] = spec.dstPort & 0xff;
  if (isTcp) {
    frame[l4 + 4] = 0; frame[l4 + 5] = 0; frame[l4 + 6] = 0; frame[l4 + 7] = 1;
    frame[l4 + 12] = 0x50;
    frame[l4 + 13] = spec.flags ?? 0x02;
    frame[l4 + 14] = 0xff; frame[l4 + 15] = 0xff;
  } else {
    frame[l4 + 4] = (l4Len >> 8) & 0xff; frame[l4 + 5] = l4Len & 0xff;
  }
  frame.set(payload, l4 + (isTcp ? 20 : 8));
  return frame;
}

function dnsQueryPayload(name: string): Uint8Array {
  const labels = name.split('.');
  const out: number[] = [0x12, 0x34, 0x01, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00];
  for (const l of labels) {
    const codes = [...l].map((c) => c.charCodeAt(0));
    out.push(codes.length, ...codes);
  }
  out.push(0, 0x00, 0x01, 0x00, 0x01);
  return new Uint8Array(out);
}

function tlsClientHello(host: string): Uint8Array {
  const hostBytes = [...host].map((c) => c.charCodeAt(0));
  const sniListLen = 3 + hostBytes.length;
  const sniExtLen = 2 + sniListLen;
  const extensionsLen = 4 + sniExtLen;
  const bodyLen = 2 + 32 + 1 + 2 + 2 + 1 + 1 + 2 + extensionsLen;
  const handshakeLen = 4 + bodyLen;
  const recordLen = handshakeLen;
  const out: number[] = [];
  out.push(0x16, 0x03, 0x01, (recordLen >> 8) & 0xff, recordLen & 0xff);
  out.push(0x01, (handshakeLen >> 16) & 0xff, (handshakeLen >> 8) & 0xff, handshakeLen & 0xff);
  out.push(0x03, 0x03);
  for (let i = 0; i < 32; i++) out.push(i + 1);
  out.push(0); // session id len
  out.push(0x00, 0x02, 0x13, 0x01); // cipher suites
  out.push(0x01, 0x00); // compression methods
  out.push((extensionsLen >> 8) & 0xff, extensionsLen & 0xff);
  out.push(0x00, 0x00, (sniExtLen >> 8) & 0xff, sniExtLen & 0xff);
  out.push((sniListLen >> 8) & 0xff, sniListLen & 0xff, 0x00, (hostBytes.length >> 8) & 0xff, hostBytes.length & 0xff, ...hostBytes);
  return new Uint8Array(out);
}

function httpGetPayload(host: string): Uint8Array {
  const text = `GET / HTTP/1.1\r\nHost: ${host}\r\nUser-Agent: demo\r\nConnection: close\r\n\r\n`;
  return new Uint8Array([...text].map((c) => c.charCodeAt(0)));
}

export function demoPacketSpecs(): DemoPacketSpec[] {
  const t0 = 1798500000;
  const hello = tlsClientHello('www.example.com');
  const get = httpGetPayload('intranet.example.local');
  return [
    { ts: t0, srcIp: '10.20.1.40', dstIp: '10.20.0.30', srcPort: 51514, dstPort: 5432, kind: 'tcp', flags: 0x02 },
    { ts: t0 + 1, srcIp: '10.20.1.40', dstIp: '10.20.0.30', srcPort: 51514, dstPort: 5432, kind: 'tcp', flags: 0x02 },
    { ts: t0 + 2, srcIp: '10.20.1.40', dstIp: '10.20.0.30', srcPort: 51514, dstPort: 5432, kind: 'tcp', flags: 0x02 },
    { ts: t0 + 2.2, srcIp: '10.20.1.40', dstIp: '10.20.0.30', srcPort: 51515, dstPort: 80, kind: 'tcp', flags: 0x02 },
    { ts: t0 + 2.23, srcIp: '10.20.0.30', dstIp: '10.20.1.40', srcPort: 80, dstPort: 51515, kind: 'tcp', flags: 0x14 },
    { ts: t0 + 3, srcIp: '192.168.10.57', dstIp: '10.20.0.5', srcPort: 53000, dstPort: 53, kind: 'udp', payload: dnsQueryPayload('erp.example.local') },
    { ts: t0 + 3.2, srcIp: '192.168.10.57', dstIp: '93.184.216.34', srcPort: 51516, dstPort: 443, kind: 'tcp', flags: 0x02 },
    { ts: t0 + 3.25, srcIp: '93.184.216.34', dstIp: '192.168.10.57', srcPort: 443, dstPort: 51516, kind: 'tcp', flags: 0x12 },
    { ts: t0 + 3.3, srcIp: '192.168.10.57', dstIp: '93.184.216.34', srcPort: 51516, dstPort: 443, kind: 'tcp', flags: 0x10, payload: hello },
    { ts: t0 + 3.6, srcIp: '192.168.10.57', dstIp: '10.20.0.40', srcPort: 51517, dstPort: 80, kind: 'tcp', flags: 0x18, payload: get },
  ];
}

export function buildDemoPcap(): Uint8Array {
  const specs = demoPacketSpecs();
  const chunks: number[] = [];
  // PCAP global header (little-endian), Ethernet link type, microsecond timestamps
  chunks.push(0xd4, 0xc3, 0xb2, 0xa1, 0x02, 0x00, 0x04, 0x00, 0, 0, 0, 0, 0, 0, 0, 0, 0xff, 0xff, 0, 0, 0x01, 0x00, 0x00, 0x00);
  for (const s of specs) {
    const frame = buildFrame(s);
    const sec = Math.floor(s.ts);
    const usec = Math.round((s.ts - sec) * 1e6);
    chunks.push(
      sec & 0xff, (sec >> 8) & 0xff, (sec >> 16) & 0xff, (sec >>> 24) & 0xff,
      usec & 0xff, (usec >> 8) & 0xff, (usec >> 16) & 0xff, (usec >>> 24) & 0xff,
      frame.length & 0xff, (frame.length >> 8) & 0xff, 0, 0,
      frame.length & 0xff, (frame.length >> 8) & 0xff, 0, 0,
      ...frame,
    );
  }
  return new Uint8Array(chunks);
}

/** Build a minimal PCAPNG version of the demo capture so the parser is exercised on both formats. */
export function buildDemoPcapng(): Uint8Array {
  const specs = demoPacketSpecs();
  const blocks: number[] = [];
  const pad4 = (n: number) => (4 - (n % 4)) % 4;
  const pushBlock = (type: number, body: number[]) => {
    const padded = body.concat(new Array(pad4(body.length)).fill(0));
    const total = 12 + padded.length;
    blocks.push(
      type & 0xff, (type >> 8) & 0xff, (type >> 16) & 0xff, (type >> 24) & 0xff,
      total & 0xff, (total >> 8) & 0xff, (total >> 16) & 0xff, (total >> 24) & 0xff,
      ...padded,
      total & 0xff, (total >> 8) & 0xff, (total >> 16) & 0xff, (total >> 24) & 0xff,
    );
  };
  // SHB (little endian): type, total, bom 0x1A2B3C4D, version 1.0, section length -1
  const shbBody = [0x4d, 0x3c, 0x2b, 0x1a, 0x01, 0x00, 0x00, 0x00, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff];
  const shbTotal = 12 + shbBody.length;
  blocks.push(0x0a, 0x0d, 0x0d, 0x0a, shbTotal & 0xff, (shbTotal >> 8) & 0xff, 0, 0, ...shbBody, shbTotal & 0xff, (shbTotal >> 8) & 0xff, 0, 0);
  // IDB: linktype 1, reserved, snaplen 65535
  pushBlock(0x00000001, [0x01, 0x00, 0x00, 0x00, 0xff, 0xff, 0x00, 0x00]);
  for (const s of specs) {
    const frame = buildFrame(s);
    const tsUs = Math.round(s.ts * 1e6);
    const hi = Math.floor(tsUs / 4294967296);
    const lo = tsUs >>> 0;
    const body = [
      0, 0, 0, 0, // interface id
      hi & 0xff, (hi >> 8) & 0xff, (hi >> 16) & 0xff, (hi >>> 24) & 0xff,
      lo & 0xff, (lo >> 8) & 0xff, (lo >> 16) & 0xff, (lo >>> 24) & 0xff,
      frame.length & 0xff, (frame.length >> 8) & 0xff, (frame.length >> 16) & 0xff, (frame.length >>> 24) & 0xff,
      frame.length & 0xff, (frame.length >> 8) & 0xff, (frame.length >> 16) & 0xff, (frame.length >>> 24) & 0xff,
      ...frame,
    ];
    pushBlock(0x00000006, body);
  }
  return new Uint8Array(blocks);
}
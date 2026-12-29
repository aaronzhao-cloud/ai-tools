import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import {
  PACKETTRIAGE_CHECKED,
  PACKETTRIAGE_FACTS,
  PCAP_TOOLS,
  PICKER_GOALS,
  COMPARE_ROWS,
  analyzeCapture,
  buildDemoPcap,
  buildDemoPcapng,
  buildPcapReport,
  fmtBytes,
  fmtDuration,
} from '../src/lib/pcapTriage.ts';
import { toolBySlug } from '../src/data/tools.ts';

const root = new URL('../', import.meta.url);
const read = (rel: string) => readFileSync(new URL(rel, root), 'utf8');

test('packettriage: registered as guide-only with valid SEO lengths and files present', () => {
  const tool = toolBySlug('packettriage');
  assert.ok(tool, 'tool entry exists');
  assert.equal(tool!.guideOnly, true);
  assert.equal(tool!.locales?.join(','), 'en');
  assert.equal(tool!.updated, '2026-12-29');
  assert.ok(tool!.title.length >= 55 && tool!.title.length <= 60, `title length ${tool!.title.length}`);
  assert.ok(tool!.description.length >= 140 && tool!.description.length <= 160, `description length ${tool!.description.length}`);
  assert.ok(tool!.faq.length >= 8);
  assert.ok(tool!.faq.every((f) => f.q.length > 8 && f.a.length > 60));
  assert.ok(existsSync(new URL('src/pages/packettriage/guide.astro', root)));
  assert.ok(existsSync(new URL('src/components/tools/PacketTriageTool.astro', root)));
  assert.ok(existsSync(new URL('src/components/tools/PacketTriageGuide.astro', root)));
  const toolPage = read('src/components/ToolPage.astro');
  assert.match(toolPage, /import PacketTriageTool from '\.\/tools\/PacketTriageTool\.astro';/);
  assert.match(toolPage, /'packettriage': PacketTriageTool/);
});

test('packettriage: facts, tools, picker and comparison matrix are complete', () => {
  assert.equal(PACKETTRIAGE_CHECKED, '2026-12-29');
  assert.equal(PACKETTRIAGE_FACTS.repo, 'https://github.com/devzeroo/PacketTriage');
  assert.equal(PACKETTRIAGE_FACTS.license, 'AGPL-3.0');
  assert.equal(PACKETTRIAGE_FACTS.status, 'Beta');
  assert.equal(PACKETTRIAGE_FACTS.signatures, 330);
  assert.equal(PACKETTRIAGE_FACTS.signatureGroups, 19);
  assert.equal(PCAP_TOOLS.length, 6);
  assert.deepEqual(PCAP_TOOLS.map((t) => t.id), ['packettriage', 'wireshark', 'apackets', 'networkminer', 'packetsafari', 'firstlook']);
  assert.ok(PCAP_TOOLS.every((t) => t.name && t.url));
  assert.equal(PICKER_GOALS.length, 6);
  assert.equal(new Set(PICKER_GOALS.map((g) => g.id)).size, 6);
  for (const g of PICKER_GOALS) {
    assert.ok(PCAP_TOOLS.some((t) => t.id === g.pick), `pick ${g.pick} exists`);
    assert.ok(PCAP_TOOLS.some((t) => t.id === g.runnerUp), `runner-up ${g.runnerUp} exists`);
    assert.notEqual(g.pick, g.runnerUp);
    assert.ok(g.why.length > 40);
  }
  assert.equal(COMPARE_ROWS.length, 8);
  assert.ok(COMPARE_ROWS.every((r) => r.values.length === PCAP_TOOLS.length));
});

test('packettriage: synthetic demo pcap and pcapng parse to the expected leads', () => {
  for (const build of [buildDemoPcap, buildDemoPcapng]) {
    const bytes = build();
    const s = analyzeCapture(bytes);
    assert.equal(s.totalPackets, 10);
    assert.equal(s.decodedPackets, 10);
    assert.equal(s.skippedPackets, 0);
    assert.ok(s.durationSec >= 0);
    assert.ok(s.hosts.length >= 4);
    assert.ok(s.tcpFlows >= 2);
    assert.deepEqual(s.dnsQueries, ['erp.example.local']);
    assert.deepEqual(s.tlsServers, ['www.example.com']);
    assert.deepEqual(s.httpHosts, ['intranet.example.local']);
    assert.ok(s.findings.some((f) => /did not answer SYN/.test(f.title)));
    assert.ok(s.findings.some((f) => /connection refused with RST/.test(f.title)));
    assert.ok(s.findings.some((f) => /Cleartext HTTP/.test(f.title)));
    assert.ok(s.findings.some((f) => /DNS name queried/.test(f.title)));
    assert.ok(s.findings.some((f) => /TLS server name/.test(f.title)));
    assert.ok(s.findings.every((f) => f.filter && f.next));
  }
});

test('packettriage: report contains format, counts, findings and Wireshark filters', () => {
  const s = analyzeCapture(buildDemoPcap());
  const report = buildPcapReport(s, 'demo-synthetic.pcap');
  assert.match(report, /demo-synthetic\.pcap/);
  assert.match(report, /Packets: 10/);
  assert.match(report, /did not answer SYN/);
  assert.match(report, /tcp\.flags\.syn == 1/);
  assert.equal(fmtBytes(1024), '1.0 KB');
  assert.equal(fmtBytes(0), '0 B');
  assert.equal(fmtDuration(65), '1m 5s');
});

test('packettriage: invalid input returns a clear error', () => {
  assert.throws(() => analyzeCapture(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])), /pcap|pcapng/i);
});

test('packettriage: homepage omits FAQ/How-it-works blocks and links the guide', () => {
  const home = read('src/components/tools/PacketTriageTool.astro');
  assert.doesNotMatch(home, /<h2[^>]*>\s*(FAQ|Frequently asked|How it works)/i);
  assert.match(home, /href="\/packettriage\/guide\/"/);
  assert.match(home, /id="pt-analyzer"/);
  assert.match(home, /id="pt-picker"/);
  assert.match(home, /id="pt-compare"/);
  assert.match(home, /synthetic/i);
  const guide = read('src/pages/packettriage/guide.astro');
  assert.match(guide, /FAQPage/);
  assert.match(guide, /BreadcrumbList/);
  assert.match(guide, /canonical/);
  const guideComp = read('src/components/tools/PacketTriageGuide.astro');
  assert.match(guideComp, /PACKETTRIAGE_FACTS\.repo/);
  assert.match(guideComp, /https:\/\/www\.wireshark\.org\//);
  assert.match(guideComp, /https:\/\/apackets\.com\/price/);
  assert.match(guideComp, /62 public real captures/);
});
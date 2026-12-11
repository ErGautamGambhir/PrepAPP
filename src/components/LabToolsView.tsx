import { ChevronLeft, ChevronRight, RotateCw, Shuffle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FLASHCARDS } from '../data/flashcards';
import { Flashcard } from '../types/exam';

type LabToolId = 'number-system' | 'subnetting' | 'cpu-scheduling' | 'flashcards';

interface ProcessInput {
  pid: string;
  arrival: number;
  burst: number;
}

interface GanttSlice {
  pid: string;
  start: number;
  end: number;
}

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let val = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) return null;
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    val = ((val << 8) | n) >>> 0;
  }
  return val;
}

function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

function simulateScheduling(
  algo: 'FCFS' | 'SJF' | 'RR',
  processes: ProcessInput[],
  quantum: number
): {
  gantt: GanttSlice[];
  rows: { pid: string; arrival: number; burst: number; completion: number; tat: number; wt: number }[];
  avgTat: number;
  avgWt: number;
} {
  const procs = processes.map((p) => ({
    ...p,
    arrival: Math.max(0, Math.floor(p.arrival)),
    burst: Math.max(1, Math.floor(p.burst)),
  }));

  const gantt: GanttSlice[] = [];
  const completionMap: Record<string, number> = {};

  if (algo === 'FCFS') {
    const sorted = [...procs].sort((a, b) => a.arrival - b.arrival);
    let time = 0;
    for (const p of sorted) {
      if (time < p.arrival) {
        gantt.push({ pid: 'IDLE', start: time, end: p.arrival });
        time = p.arrival;
      }
      gantt.push({ pid: p.pid, start: time, end: time + p.burst });
      time += p.burst;
      completionMap[p.pid] = time;
    }
  } else if (algo === 'SJF') {
    const remaining = [...procs];
    let time = 0;
    while (remaining.length > 0) {
      const ready = remaining.filter((p) => p.arrival <= time);
      if (ready.length === 0) {
        const nextArrival = Math.min(...remaining.map((p) => p.arrival));
        gantt.push({ pid: 'IDLE', start: time, end: nextArrival });
        time = nextArrival;
        continue;
      }
      ready.sort((a, b) => a.burst - b.burst || a.arrival - b.arrival);
      const chosen = ready[0];
      gantt.push({ pid: chosen.pid, start: time, end: time + chosen.burst });
      time += chosen.burst;
      completionMap[chosen.pid] = time;
      const idx = remaining.findIndex((p) => p.pid === chosen.pid);
      remaining.splice(idx, 1);
    }
  } else {
    // Round Robin
    const q = Math.max(1, quantum);
    const rem: Record<string, number> = Object.fromEntries(procs.map((p) => [p.pid, p.burst]));
    const sorted = [...procs].sort((a, b) => a.arrival - b.arrival);
    const queue: ProcessInput[] = [];
    let time = 0;
    let nextIdx = 0;

    while (queue.length > 0 || nextIdx < sorted.length) {
      while (nextIdx < sorted.length && sorted[nextIdx].arrival <= time) {
        queue.push(sorted[nextIdx]);
        nextIdx++;
      }
      if (queue.length === 0) {
        const nextArrival = sorted[nextIdx].arrival;
        gantt.push({ pid: 'IDLE', start: time, end: nextArrival });
        time = nextArrival;
        continue;
      }
      const curr = queue.shift()!;
      const run = Math.min(q, rem[curr.pid]);
      gantt.push({ pid: curr.pid, start: time, end: time + run });
      time += run;
      rem[curr.pid] -= run;
      while (nextIdx < sorted.length && sorted[nextIdx].arrival <= time) {
        queue.push(sorted[nextIdx]);
        nextIdx++;
      }
      if (rem[curr.pid] > 0) {
        queue.push(curr);
      } else {
        completionMap[curr.pid] = time;
      }
    }
  }

  const rows = procs.map((p) => {
    const completion = completionMap[p.pid] ?? 0;
    const tat = completion - p.arrival;
    const wt = tat - p.burst;
    return { pid: p.pid, arrival: p.arrival, burst: p.burst, completion, tat, wt };
  });

  const avgTat = rows.reduce((s, r) => s + r.tat, 0) / rows.length;
  const avgWt = rows.reduce((s, r) => s + r.wt, 0) / rows.length;

  return { gantt, rows, avgTat, avgWt };
}

const GANTT_COLORS: Record<string, string> = {
  P1: 'bg-blue-700 text-white',
  P2: 'bg-sky-600 text-white',
  P3: 'bg-emerald-600 text-white',
  P4: 'bg-amber-600 text-white',
  IDLE: 'bg-slate-200 text-slate-600',
};

export function LabToolsView() {
  const [activeTool, setActiveTool] = useState<LabToolId>('number-system');

  // Tool 1: Number System State
  const [decimalInput, setDecimalInput] = useState<string>('45');
  const parsedDec = useMemo(() => {
    const n = Number.parseInt(decimalInput, 10);
    if (Number.isNaN(n) || n < 0) return 0;
    return Math.min(n, 65535);
  }, [decimalInput]);

  const divisionSteps = useMemo(() => {
    const steps: { q: number; rem: number; n: number }[] = [];
    let curr = parsedDec;
    if (curr === 0) return [{ n: 0, q: 0, rem: 0 }];
    while (curr > 0) {
      steps.push({ n: curr, q: Math.floor(curr / 2), rem: curr % 2 });
      curr = Math.floor(curr / 2);
    }
    return steps;
  }, [parsedDec]);

  const bin8 = (parsedDec & 0xff).toString(2).padStart(8, '0');
  const onesComp = bin8
    .split('')
    .map((b) => (b === '0' ? '1' : '0'))
    .join('');
  const twosComp = (((~parsedDec + 1) >>> 0) & 0xff).toString(2).padStart(8, '0');

  // Tool 2: Subnetting Lab State
  const [ipText, setIpText] = useState('192.168.10.42');
  const [cidr, setCidr] = useState(26);

  const subnetInfo = useMemo(() => {
    const ipNum = ipToInt(ipText);
    if (ipNum === null) return null;
    const mask = cidr === 0 ? 0 : (~0 << (32 - cidr)) >>> 0;
    const network = (ipNum & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const hostBits = 32 - cidr;
    const totalAddresses = Math.pow(2, hostBits);
    const usableHosts = hostBits >= 2 ? totalAddresses - 2 : 0;
    const firstOctet = (ipNum >>> 24) & 255;
    const secondOctet = (ipNum >>> 16) & 255;

    let ipClass = 'Class E (Experimental)';
    if (firstOctet >= 1 && firstOctet <= 126) ipClass = 'Class A';
    else if (firstOctet === 127) ipClass = 'Loopback (127.0.0.0/8)';
    else if (firstOctet >= 128 && firstOctet <= 191) ipClass = 'Class B';
    else if (firstOctet >= 192 && firstOctet <= 223) ipClass = 'Class C';
    else if (firstOctet >= 224 && firstOctet <= 239) ipClass = 'Class D (Multicast)';

    const isPrivate =
      firstOctet === 10 ||
      (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ||
      (firstOctet === 192 && secondOctet === 168);

    const ipBinary = ipNum.toString(2).padStart(32, '0');

    return {
      maskStr: intToIp(mask),
      networkStr: intToIp(network),
      broadcastStr: intToIp(broadcast),
      firstHostStr: usableHosts > 0 ? intToIp((network + 1) >>> 0) : 'N/A',
      lastHostStr: usableHosts > 0 ? intToIp((broadcast - 1) >>> 0) : 'N/A',
      usableHosts,
      hostBits,
      ipClass,
      isPrivate,
      ipBinary,
    };
  }, [ipText, cidr]);

  // Tool 3: CPU Scheduling Lab State
  const [schedAlgo, setSchedAlgo] = useState<'FCFS' | 'SJF' | 'RR'>('RR');
  const [quantum, setQuantum] = useState(2);
  const [processes, setProcesses] = useState<ProcessInput[]>([
    { pid: 'P1', arrival: 0, burst: 5 },
    { pid: 'P2', arrival: 1, burst: 3 },
    { pid: 'P3', arrival: 2, burst: 6 },
    { pid: 'P4', arrival: 3, burst: 2 },
  ]);

  const schedResult = useMemo(
    () => simulateScheduling(schedAlgo, processes, quantum),
    [schedAlgo, processes, quantum]
  );

  // Tool 4: Flashcards State
  const decks: Array<Flashcard['deck'] | 'All Decks'> = [
    'All Decks',
    'Ports & Protocols',
    'OSI Layers',
    'Big-O & DSA',
    'CLI & Scripting',
    'MS Office Shortcuts',
  ];
  const [selectedDeck, setSelectedDeck] = useState<Flashcard['deck'] | 'All Decks'>('All Decks');
  const [fcIndex, setFcIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [fcSeed, setFcSeed] = useState(0);

  const deckCards = useMemo(() => {
    const base =
      selectedDeck === 'All Decks'
        ? FLASHCARDS
        : FLASHCARDS.filter((c) => c.deck === selectedDeck);
    if (fcSeed === 0) return base;
    const copy = [...base];
    let s = fcSeed;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) % 4294967296;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [selectedDeck, fcSeed]);

  const activeCard = deckCards[Math.min(fcIndex, Math.max(0, deckCards.length - 1))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Interactive Practical Sandboxes · Numericals &amp; Rapid Recall
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            CSE Lab Simulators &amp; Recall Deck
          </h1>
        </div>

        {/* Tool Switcher */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
          {(
            [
              { id: 'number-system', label: 'Number Systems' },
              { id: 'subnetting', label: 'IPv4 Subnetting' },
              { id: 'cpu-scheduling', label: 'CPU Scheduling' },
              { id: 'flashcards', label: 'Flashcards (36)' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTool === t.id
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================== LAB 1: NUMBER SYSTEMS & COMPLEMENTS ==================== */}
      {activeTool === 'number-system' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Stage */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Base Conversion &amp; 2’s Complement Visualizer
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Enter any integer (0 to 65,535) to verify Binary, Octal, Hexadecimal, and 8-bit signed complements live.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500">Decimal (Base 10)</p>
                <p className="mt-1.5 font-mono text-xl font-bold text-slate-900">{parsedDec}</p>
              </div>
              <div className="p-4 rounded-lg bg-blue-50/70 border border-blue-200">
                <p className="text-xs text-blue-700 font-medium">Binary (Base 2)</p>
                <p className="mt-1.5 font-mono text-lg font-bold text-blue-950 break-all">
                  {parsedDec.toString(2)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500">Octal (Base 8)</p>
                <p className="mt-1.5 font-mono text-xl font-bold text-slate-900">
                  {parsedDec.toString(8)}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs text-slate-500">Hex (Base 16)</p>
                <p className="mt-1.5 font-mono text-xl font-bold text-slate-900">
                  {parsedDec.toString(16).toUpperCase()}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">
                8-Bit Signed Complement Breakdown (Low 8 Bits: {parsedDec & 0xff})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-sm tabular-nums">
                <div className="p-3.5 rounded-lg border border-slate-200">
                  <p className="text-xs font-sans text-slate-500">8-Bit Binary</p>
                  <p className="mt-1 font-semibold text-slate-900 tracking-wider">{bin8}</p>
                </div>
                <div className="p-3.5 rounded-lg border border-slate-200">
                  <p className="text-xs font-sans text-slate-500">1’s Complement (Flip bits)</p>
                  <p className="mt-1 font-semibold text-slate-900 tracking-wider">{onesComp}</p>
                </div>
                <div className="p-3.5 rounded-lg border border-blue-200 bg-blue-50/50">
                  <p className="text-xs font-sans text-blue-800">2’s Complement (+1)</p>
                  <p className="mt-1 font-semibold text-blue-950 tracking-wider">{twosComp}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Control & Step-by-Step Deck */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="dec-input" className="block text-sm font-semibold text-slate-900">
                Input Decimal Number (0 – 65535)
              </label>
              <input
                id="dec-input"
                type="number"
                min={0}
                max={65535}
                value={decimalInput}
                onChange={(e) => setDecimalInput(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono text-base border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[13, 25, 45, 74, 127, 255].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDecimalInput(String(preset))}
                    className="px-2.5 py-1 text-xs font-mono text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-600">
                Repeated Division-by-2 Steps (Read Remainders Bottom-to-Top)
              </h3>
              <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 font-mono text-xs tabular-nums">
                {divisionSteps.map((st, idx) => (
                  <div key={idx} className="px-3.5 py-2 flex items-center justify-between">
                    <span className="text-slate-700">
                      {st.n} ÷ 2 = <strong>{st.q}</strong>
                    </span>
                    <span className="font-semibold text-blue-700">Rem: {st.rem}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== LAB 2: IPv4 SUBNETTING VISUALIZER ==================== */}
      {activeTool === 'subnetting' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Live IPv4 CIDR &amp; Bit-Boundary Inspector
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Drag the CIDR slider on the right to see Network ID, Broadcast ID, and usable hosts update in real time.
              </p>
            </div>

            {subnetInfo ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">Subnet Mask (/{cidr})</p>
                    <p className="mt-1 font-mono text-base font-bold text-slate-900">
                      {subnetInfo.maskStr}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-blue-50/70 border border-blue-200">
                    <p className="text-xs text-blue-800 font-medium">
                      Usable Hosts (2^{subnetInfo.hostBits} - 2)
                    </p>
                    <p className="mt-1 font-mono text-base font-bold text-blue-950">
                      {subnetInfo.usableHosts.toLocaleString()} hosts
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">Network Address</p>
                    <p className="mt-1 font-mono text-base font-bold text-slate-900">
                      {subnetInfo.networkStr}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-xs text-slate-500">Broadcast Address</p>
                    <p className="mt-1 font-mono text-base font-bold text-slate-900">
                      {subnetInfo.broadcastStr}
                    </p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-500">Usable Host IP Range</p>
                      <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                        {subnetInfo.firstHostStr} — {subnetInfo.lastHostStr}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Classification</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {subnetInfo.ipClass} · {subnetInfo.isPrivate ? 'Private (RFC 1918)' : 'Public'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 32-bit Visual Boundary */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-blue-700">
                      Network Bits: {cidr} bits
                    </span>
                    <span className="font-semibold text-emerald-700">
                      Host Bits: {subnetInfo.hostBits} bits
                    </span>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg font-mono text-xs sm:text-sm tracking-widest overflow-x-auto whitespace-nowrap">
                    {subnetInfo.ipBinary.split('').map((bit, i) => (
                      <span key={i}>
                        {i > 0 && i % 8 === 0 && (
                          <span className="text-slate-500 mx-1">.</span>
                        )}
                        <span className={i < cidr ? 'text-sky-400 font-bold' : 'text-emerald-400'}>
                          {bit}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-6 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
                Enter a valid IPv4 address (4 octets from 0 to 255, e.g., 192.168.10.42).
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="space-y-2">
              <label htmlFor="ip-input" className="block text-sm font-semibold text-slate-900">
                IPv4 Address
              </label>
              <input
                id="ip-input"
                type="text"
                value={ipText}
                onChange={(e) => setIpText(e.target.value)}
                className="w-full px-3.5 py-2.5 font-mono text-base border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {['10.0.5.12', '172.16.40.1', '192.168.10.42', '203.0.113.5'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setIpText(sample)}
                    className="px-2.5 py-1 text-xs font-mono text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="cidr-slider" className="text-sm font-semibold text-slate-900">
                  CIDR Prefix Length
                </label>
                <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                  /{cidr}
                </span>
              </div>
              <input
                id="cidr-slider"
                type="range"
                min={8}
                max={30}
                value={cidr}
                onChange={(e) => setCidr(Number(e.target.value))}
                className="w-full accent-blue-700"
              />
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>/8 (Class A)</span>
                <span>/16 (Class B)</span>
                <span>/24 (Class C)</span>
                <span>/30</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <p className="font-semibold text-slate-900">Exam Subnetting Cheat Reference:</p>
              <p className="font-mono">/24 = 255.255.255.0 · 254 hosts</p>
              <p className="font-mono">/25 = 255.255.255.128 · 126 hosts</p>
              <p className="font-mono">/26 = 255.255.255.192 · 62 hosts</p>
              <p className="font-mono">/27 = 255.255.255.224 · 30 hosts</p>
              <p className="font-mono">/28 = 255.255.255.240 · 14 hosts</p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== LAB 3: CPU SCHEDULING GANTT SIMULATOR ==================== */}
      {activeTool === 'cpu-scheduling' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Gantt & Metrics Stage */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                CPU Scheduling Gantt Chart ({schedAlgo}
                {schedAlgo === 'RR' ? ` · Quantum = ${quantum}` : ''})
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Adjust arrival times, burst times, or Round Robin time quantum to see live TAT and Waiting Time metrics.
              </p>
            </div>

            {/* Proportional Gantt Chart */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">Execution Timeline</p>
              <div className="overflow-x-auto pb-1">
                <div className="flex w-full min-w-[460px] rounded-lg overflow-hidden border border-slate-200">
                  {schedResult.gantt.map((slice, idx) => {
                    const totalEnd = schedResult.gantt[schedResult.gantt.length - 1]?.end || 1;
                    const widthPct = ((slice.end - slice.start) / totalEnd) * 100;
                    return (
                      <div
                        key={`${slice.pid}-${idx}`}
                        style={{ width: `${Math.max(widthPct, 6)}%` }}
                        className={`py-3 px-1.5 text-center border-r border-white/25 last:border-r-0 ${
                          GANTT_COLORS[slice.pid] ?? 'bg-slate-700 text-white'
                        }`}
                      >
                        <p className="font-mono text-xs font-bold">{slice.pid}</p>
                        <p className="font-mono text-[10px] opacity-90 tabular-nums">
                          {slice.start}–{slice.end}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Process Metrics Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm tabular-nums">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="px-3.5 py-2.5">Process</th>
                    <th className="px-3.5 py-2.5 text-right">AT</th>
                    <th className="px-3.5 py-2.5 text-right">BT</th>
                    <th className="px-3.5 py-2.5 text-right">CT</th>
                    <th className="px-3.5 py-2.5 text-right">TAT (CT-AT)</th>
                    <th className="px-3.5 py-2.5 text-right">WT (TAT-BT)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {schedResult.rows.map((r) => (
                    <tr key={r.pid}>
                      <td className="px-3.5 py-2.5 font-semibold text-slate-900">{r.pid}</td>
                      <td className="px-3.5 py-2.5 text-right text-slate-600">{r.arrival}</td>
                      <td className="px-3.5 py-2.5 text-right text-slate-600">{r.burst}</td>
                      <td className="px-3.5 py-2.5 text-right text-slate-900">{r.completion}</td>
                      <td className="px-3.5 py-2.5 text-right text-blue-700 font-semibold">
                        {r.tat}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-emerald-700 font-semibold">
                        {r.wt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-2 gap-4 tabular-nums">
              <div className="p-4 rounded-lg bg-blue-50/70 border border-blue-200">
                <p className="text-xs text-blue-800 font-medium">Average Turnaround Time</p>
                <p className="mt-1 font-mono text-2xl font-bold text-blue-950">
                  {schedResult.avgTat.toFixed(2)} units
                </p>
              </div>
              <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200">
                <p className="text-xs text-emerald-800 font-medium">Average Waiting Time</p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-950">
                  {schedResult.avgWt.toFixed(2)} units
                </p>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-900">Scheduling Algorithm</p>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
                {(['FCFS', 'SJF', 'RR'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setSchedAlgo(a)}
                    className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                      schedAlgo === a
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {a === 'RR' ? 'Round Robin' : a}
                  </button>
                ))}
              </div>
            </div>

            {schedAlgo === 'RR' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="rr-quantum" className="text-sm font-semibold text-slate-900">
                    Time Quantum (q)
                  </label>
                  <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                    {quantum} units
                  </span>
                </div>
                <input
                  id="rr-quantum"
                  type="range"
                  min={1}
                  max={6}
                  value={quantum}
                  onChange={(e) => setQuantum(Number(e.target.value))}
                  className="w-full accent-blue-700"
                />
              </div>
            )}

            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <p className="text-sm font-semibold text-slate-900">Edit Process Burst &amp; Arrival</p>
              {processes.map((proc, idx) => (
                <div
                  key={proc.pid}
                  className="grid grid-cols-12 items-center gap-2 text-xs font-mono"
                >
                  <span className="col-span-2 font-bold text-slate-900">{proc.pid}</span>
                  <label className="col-span-5 flex items-center gap-1.5 text-slate-600">
                    <span>AT:</span>
                    <input
                      type="number"
                      min={0}
                      max={15}
                      value={proc.arrival}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setProcesses((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, arrival: val } : p))
                        );
                      }}
                      className="w-full px-2 py-1.5 border border-slate-300 rounded text-slate-900"
                    />
                  </label>
                  <label className="col-span-5 flex items-center gap-1.5 text-slate-600">
                    <span>BT:</span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={proc.burst}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        setProcesses((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, burst: val } : p))
                        );
                      }}
                      className="w-full px-2 py-1.5 border border-slate-300 rounded text-slate-900"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== LAB 4: RAPID-FIRE RECALL FLASHCARDS ==================== */}
      {activeTool === 'flashcards' && activeCard && (
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {decks.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setSelectedDeck(d);
                    setFcIndex(0);
                    setFlipped(false);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                    selectedDeck === d
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setFcSeed((s) => (s === 0 ? 42 : s + 13));
                setFcIndex(0);
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Shuffle Deck</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full text-left bg-white border border-slate-200 hover:border-blue-400 rounded-xl p-8 sm:p-12 min-h-[260px] flex flex-col justify-between transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
              <span>
                {activeCard.deck} · Card {fcIndex + 1} of {deckCards.length}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-blue-700">
                <RotateCw className="w-3.5 h-3.5" />
                <span>{flipped ? 'Showing Answer' : 'Click to Flip'}</span>
              </span>
            </div>

            <div className="py-8 text-center space-y-3">
              {!flipped ? (
                <>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    {activeCard.front}
                  </p>
                  <p className="text-sm text-slate-500">Hint: {activeCard.hint}</p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold text-emerald-700">Exam Recall Answer</p>
                  <p className="font-mono text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
                    {activeCard.back}
                  </p>
                </>
              )}
            </div>

            <p className="text-center text-xs text-slate-400">
              Click anywhere on this card to toggle front and back
            </p>
          </button>

          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={fcIndex === 0}
              onClick={() => {
                setFcIndex((i) => Math.max(0, i - 1));
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-lg"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Card</span>
            </button>
            <button
              type="button"
              disabled={fcIndex >= deckCards.length - 1}
              onClick={() => {
                setFcIndex((i) => Math.min(deckCards.length - 1, i + 1));
                setFlipped(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-lg"
            >
              <span>Next Card</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

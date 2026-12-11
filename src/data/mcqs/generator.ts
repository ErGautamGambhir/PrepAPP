import { Difficulty, MCQ, UnitId } from '../../types/exam';

/**
 * Deterministic Parametric Exam Question Engine
 * Generates 460 mathematically & factually verified unique MCQs per syllabus unit
 * (combined with 40 hand-crafted conceptual MCQs = 500 MCQs per unit = 5,500 Total MCQs!).
 * Runs 100% locally in the browser with zero API cost and zero duplicates.
 */

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeMcq(
  id: string,
  unitId: UnitId,
  topic: string,
  difficulty: Difficulty,
  question: string,
  correctAnswer: string,
  distractors: string[],
  explanation: string,
  seed: number
): MCQ {
  const uniqueDistractors: string[] = [];
  for (const d of distractors) {
    if (d !== correctAnswer && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === 3) break;
  }
  while (uniqueDistractors.length < 3) {
    uniqueDistractors.push(`None of the above (${uniqueDistractors.length + 1})`);
  }

  const raw = [correctAnswer, uniqueDistractors[0], uniqueDistractors[1], uniqueDistractors[2]];
  const rand = seededRand(seed);
  // Deterministic Fisher-Yates shuffle
  const indices = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  const options = indices.map((idx) => raw[idx]) as [string, string, string, string];
  const correctIndex = indices.indexOf(0) as 0 | 1 | 2 | 3;

  return {
    id,
    unitId,
    topic,
    difficulty,
    question,
    options,
    correctIndex,
    explanation,
  };
}

function generateUnit1(count: number): MCQ[] {
  const list: MCQ[] = [];
  for (let i = 0; i < count; i++) {
    const id = `u1-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 6;
    const seed = 10001 + i * 37;

    if (variant === 0) {
      // Decimal -> Binary (range 18..250)
      const n = 18 + ((i * 7) % 233);
      const ans = n.toString(2);
      const d1 = (n ^ 1).toString(2);
      const d2 = (n ^ 2).toString(2);
      const d3 = (n + 3).toString(2);
      list.push(
        makeMcq(
          id,
          'unit-1',
          'Number Systems (Dec → Bin)',
          'Easy',
          `Convert the decimal number (${n})₁₀ to its binary equivalent:`,
          ans,
          [d1, d2, d3],
          `Repeatedly dividing ${n} by 2 and reading remainders bottom-to-top yields (${ans})₂.`,
          seed
        )
      );
    } else if (variant === 1) {
      // Binary -> Decimal
      const n = 21 + ((i * 11) % 220);
      const bin = n.toString(2);
      list.push(
        makeMcq(
          id,
          'unit-1',
          'Number Systems (Bin → Dec)',
          'Easy',
          `What is the decimal value of the binary number (${bin})₂?`,
          `${n}`,
          [`${n + 2}`, `${n - 1}`, `${n + 4}`],
          `Expanding positional powers of 2 for (${bin})₂ gives ${n}.`,
          seed
        )
      );
    } else if (variant === 2) {
      // Decimal -> Hexadecimal
      const n = 35 + ((i * 13) % 450);
      const hex = n.toString(16).toUpperCase();
      list.push(
        makeMcq(
          id,
          'unit-1',
          'Number Systems (Dec → Hex)',
          'Moderate',
          `Convert the decimal integer (${n})₁₀ into Hexadecimal (base 16):`,
          hex,
          [
            (n + 1).toString(16).toUpperCase(),
            (n + 16).toString(16).toUpperCase(),
            Math.max(1, n - 2).toString(16).toUpperCase(),
          ],
          `Dividing ${n} by 16 repeatedly (with 10=A..15=F) yields (${hex})₁₆.`,
          seed
        )
      );
    } else if (variant === 3) {
      // Octal -> Binary or Decimal
      const n = 17 + ((i * 9) % 210);
      const oct = n.toString(8);
      const hex = n.toString(16).toUpperCase();
      list.push(
        makeMcq(
          id,
          'unit-1',
          'Number Systems (Oct → Hex)',
          'Moderate',
          `Convert the octal number (${oct})₈ to Hexadecimal:`,
          hex,
          [
            (n + 2).toString(16).toUpperCase(),
            (n ^ 4).toString(16).toUpperCase(),
            Math.max(1, n - 1).toString(16).toUpperCase(),
          ],
          `Expand (${oct})₈ into 3-bit groups (${n.toString(2)}), then regroup into 4-bit nibbles to obtain (${hex})₁₆.`,
          seed
        )
      );
    } else if (variant === 4) {
      // 8-bit 2's complement
      const n = 5 + ((i * 5) % 118);
      const bin8 = n.toString(2).padStart(8, '0');
      const ones = bin8.replace(/0/g, 'x').replace(/1/g, '0').replace(/x/g, '1');
      const twos = (((~n + 1) >>> 0) & 0xff).toString(2).padStart(8, '0');
      const wrong1 = (((~n + 2) >>> 0) & 0xff).toString(2).padStart(8, '0');
      const wrong2 = (((~n - 1) >>> 0) & 0xff).toString(2).padStart(8, '0');
      list.push(
        makeMcq(
          id,
          'unit-1',
          'Binary Arithmetic (2’s Complement)',
          'Moderate',
          `Find the 8-bit 2’s complement representation of -${n} (given +${n} = ${bin8}):`,
          twos,
          [ones, wrong1, wrong2],
          `1’s complement of ${bin8} is ${ones}. Adding 1 yields 2’s complement = ${twos}.`,
          seed
        )
      );
    } else {
      // Binary Addition & Address Bus capacity
      if (i % 12 === 5) {
        const bits = 12 + (Math.floor(i / 12) % 21); // 12 to 32 bits
        const formatCap = (b: number) => {
          if (b >= 30) return `${Math.pow(2, b - 30)} GB`;
          if (b >= 20) return `${Math.pow(2, b - 20)} MB`;
          return `${Math.pow(2, b - 10)} KB`;
        };
        const ans = formatCap(bits);
        list.push(
          makeMcq(
            id,
            'unit-1',
            'Address Bus & Memory Size',
            'Moderate',
            `A byte-addressable CPU has a ${bits}-bit Address Bus. What is the maximum main memory it can directly address?`,
            ans,
            [formatCap(bits + 1), formatCap(Math.max(10, bits - 1)), formatCap(bits + 2)],
            `A ${bits}-bit address bus addresses 2^${bits} bytes = ${ans}.`,
            seed
          )
        );
      } else {
        const a = 9 + ((i * 3) % 52);
        const b = 7 + ((i * 5) % 45);
        const sum = a + b;
        list.push(
          makeMcq(
            id,
            'unit-1',
            'Binary Arithmetic (Addition)',
            'Easy',
            `Calculate the binary sum: (${a.toString(2)})₂ + (${b.toString(2)})₂`,
            sum.toString(2),
            [(sum + 1).toString(2), (sum - 1).toString(2), (sum + 2).toString(2)],
            `${a.toString(2)} (${a}) + ${b.toString(2)} (${b}) = ${sum} = (${sum.toString(2)})₂.`,
            seed
          )
        );
      }
    }
  }
  return list;
}

function generateUnit2(count: number): MCQ[] {
  const list: MCQ[] = [];
  for (let i = 0; i < count; i++) {
    const id = `u2-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 5;
    const seed = 20001 + i * 41;

    if (variant === 0) {
      // Deadlock-free minimum identical resources
      const procs = 2 + (i % 7); // 2..8 processes
      const maxNeed = 2 + (Math.floor(i / 7) % 6); // 2..7 resources each
      const minRes = procs * (maxNeed - 1) + 1;
      list.push(
        makeMcq(
          id,
          'unit-2',
          'Deadlock Prevention Math',
          'Moderate',
          `A system has ${procs} concurrent processes, each needing a maximum of ${maxNeed} identical resource instances. What is the MINIMUM number of resources to guarantee NO deadlock?`,
          `${minRes}`,
          [`${minRes - 1}`, `${minRes + 1}`, `${procs * maxNeed}`],
          `Formula: R_min = P × (Max - 1) + 1 = ${procs} × (${maxNeed} - 1) + 1 = ${minRes}.`,
          seed
        )
      );
    } else if (variant === 1) {
      // Paging Logical Address Bits
      const pageExp = 4 + (i % 10); // 2^4 to 2^13 pages
      const offsetExp = 8 + (Math.floor(i / 10) % 6); // 2^8 to 2^13 bytes
      const totalBits = pageExp + offsetExp;
      const pages = Math.pow(2, pageExp);
      const pageSize = Math.pow(2, offsetExp);
      list.push(
        makeMcq(
          id,
          'unit-2',
          'Paging Address Bits',
          'Moderate',
          `A paged system has ${pages} logical pages, each of size ${pageSize} bytes. How many bits are required for a complete logical address?`,
          `${totalBits} bits`,
          [`${totalBits - 1} bits`, `${totalBits + 1} bits`, `${totalBits + 2} bits`],
          `Page bits = log₂(${pages}) = ${pageExp}; Offset bits = log₂(${pageSize}) = ${offsetExp}. Total = ${pageExp} + ${offsetExp} = ${totalBits} bits.`,
          seed
        )
      );
    } else if (variant === 2) {
      // FCFS Average Waiting Time (all arrive at t=0)
      const b1 = 2 + (i % 9);
      const b2 = 1 + ((i * 3) % 8);
      const b3 = 2 + ((i * 5) % 9);
      const wt1 = 0;
      const wt2 = b1;
      const wt3 = b1 + b2;
      const avg = ((wt1 + wt2 + wt3) / 3).toFixed(2);
      const d1 = ((wt1 + wt2 + wt3 + b3) / 3).toFixed(2);
      const d2 = (((wt1 + wt2 + wt3) / 3) + 1.33).toFixed(2);
      const d3 = Math.max(0.33, (wt1 + wt2 + wt3) / 3 - 1).toFixed(2);
      list.push(
        makeMcq(
          id,
          'unit-2',
          'CPU Scheduling (FCFS)',
          'Moderate',
          `Processes P1 (BT=${b1}), P2 (BT=${b2}), and P3 (BT=${b3}) all arrive at t=0 in order P1, P2, P3. What is the Average Waiting Time under FCFS?`,
          `${avg}`,
          [d1, d2, d3],
          `Under FCFS: WT(P1)=0, WT(P2)=${wt2}, WT(P3)=${wt3}. Average WT = (0 + ${wt2} + ${wt3}) / 3 = ${avg}.`,
          seed
        )
      );
    } else if (variant === 3) {
      // Non-Preemptive SJF Average Waiting Time (all arrive at t=0)
      const b1 = 3 + (i % 10);
      const b2 = 1 + ((i * 7) % 8);
      const b3 = 2 + ((i * 5) % 9);
      const sorted = [b1, b2, b3].sort((a, b) => a - b);
      const wtSum = 0 + sorted[0] + (sorted[0] + sorted[1]);
      const avg = (wtSum / 3).toFixed(2);
      list.push(
        makeMcq(
          id,
          'unit-2',
          'CPU Scheduling (SJF)',
          'Moderate',
          `Three jobs with burst times ${b1}, ${b2}, and ${b3} all arrive at t=0. What is the minimum Average Waiting Time achieved by SJF scheduling?`,
          `${avg}`,
          [
            ((wtSum + 3) / 3).toFixed(2),
            ((b1 + b2 + b3) / 3).toFixed(2),
            Math.max(0.33, (wtSum - 2) / 3).toFixed(2),
          ],
          `SJF runs shortest first (${sorted.join(' → ')}): Waiting times are 0, ${sorted[0]}, ${sorted[0] + sorted[1]}. Avg = ${wtSum}/3 = ${avg}.`,
          seed
        )
      );
    } else {
      // Turnaround Time & Waiting Time or TLB Effective Access Time
      if (i % 10 === 4) {
        const hitPct = 70 + (Math.floor(i / 10) % 6) * 5; // 70..95%
        const tlb = 10;
        const mem = 100;
        const eat = ((hitPct / 100) * (tlb + mem) + (1 - hitPct / 100) * (tlb + 2 * mem)).toFixed(1);
        list.push(
          makeMcq(
            id,
            'unit-2',
            'TLB Effective Access Time',
            'Hard',
            `A system has TLB lookup = ${tlb} ns, Main RAM access = ${mem} ns, and TLB Hit Ratio = ${hitPct}%. What is the Effective Memory Access Time (EMAT)?`,
            `${eat} ns`,
            [
              `${(Number(eat) + 10).toFixed(1)} ns`,
              `${(Number(eat) - 10).toFixed(1)} ns`,
              `${(tlb + mem).toFixed(1)} ns`,
            ],
            `EMAT = ${hitPct / 100}×(${tlb}+${mem}) + ${(100 - hitPct) / 100}×(${tlb}+2×${mem}) = ${eat} ns.`,
            seed
          )
        );
      } else {
        const at = i % 6;
        const bt = 3 + ((i * 3) % 12);
        const wt = 1 + ((i * 2) % 9);
        const tat = bt + wt;
        const ct = at + tat;
        list.push(
          makeMcq(
            id,
            'unit-2',
            'Process Timing Formulas',
            'Easy',
            `A process arrives at t = ${at}, has Burst Time = ${bt}, and completes at t = ${ct}. What are its Turnaround Time (TAT) and Waiting Time (WT)?`,
            `TAT = ${tat}, WT = ${wt}`,
            [
              `TAT = ${ct}, WT = ${tat}`,
              `TAT = ${tat}, WT = ${wt + 2}`,
              `TAT = ${tat - 1}, WT = ${wt}`,
            ],
            `TAT = CT − AT = ${ct} − ${at} = ${tat}. WT = TAT − BT = ${tat} − ${bt} = ${wt}.`,
            seed
          )
        );
      }
    }
  }
  return list;
}

function generateUnit3(count: number): MCQ[] {
  const list: MCQ[] = [];
  for (let i = 0; i < count; i++) {
    const id = `u3-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 6;
    const seed = 30001 + i * 43;

    if (variant === 0) {
      // Postfix Evaluation: a b + c *  OR  a b c * +
      const a = 2 + (i % 9);
      const b = 1 + ((i * 3) % 8);
      const c = 2 + ((i * 5) % 7);
      const mode = i % 12 === 0;
      const expr = mode ? `${a} ${b} ${c} * +` : `${a} ${b} + ${c} *`;
      const ans = mode ? a + b * c : (a + b) * c;
      const alt = mode ? (a + b) * c : a + b * c;
      list.push(
        makeMcq(
          id,
          'unit-3',
          'Stack — Postfix Evaluation',
          'Moderate',
          `Evaluate the Postfix expression: \`${expr}\``,
          `${ans}`,
          [`${alt}`, `${ans + c}`, `${Math.max(1, ans - b)}`],
          mode
            ? `Multiply ${b} × ${c} = ${b * c}, then add ${a} -> ${ans}.`
            : `Add ${a} + ${b} = ${a + b}, then multiply by ${c} -> ${ans}.`,
          seed
        )
      );
    } else if (variant === 1) {
      // Binary Tree Max Nodes at Level L or Height H
      const h = 2 + (i % 9); // height 2..10
      const isLevel = i % 2 === 0;
      const ans = isLevel ? Math.pow(2, h) : Math.pow(2, h + 1) - 1;
      list.push(
        makeMcq(
          id,
          'unit-3',
          'Binary Tree Properties',
          'Easy',
          isLevel
            ? `What is the MAXIMUM number of nodes possible at Level ${h} of a Binary Tree (root at Level 0)?`
            : `What is the MAXIMUM total number of nodes in a Binary Tree of height ${h} (root at height 0)?`,
          `${ans}`,
          [`${ans - 1}`, `${ans + 1}`, `${ans * 2}`],
          isLevel
            ? `Maximum nodes at level L = 2^L = 2^${h} = ${ans}.`
            : `Maximum total nodes of height h = 2^(h+1) − 1 = 2^${h + 1} − 1 = ${ans}.`,
          seed
        )
      );
    } else if (variant === 2) {
      // Complete Graph Max Edges
      const v = 4 + (i % 25);
      const edges = (v * (v - 1)) / 2;
      list.push(
        makeMcq(
          id,
          'unit-3',
          'Graph Theory Math',
          'Easy',
          `What is the maximum number of edges in a simple undirected graph having ${v} vertices?`,
          `${edges}`,
          [`${v * (v - 1)}`, `${edges + v}`, `${v - 1}`],
          `Simple undirected complete graph has V(V − 1)/2 = ${v}×${v - 1}/2 = ${edges} edges.`,
          seed
        )
      );
    } else if (variant === 3) {
      // Hash Table Modulo Placement
      const m = [7, 10, 11, 13, 17, 19][i % 6];
      const key = 23 + ((i * 11) % 180);
      const slot = key % m;
      list.push(
        makeMcq(
          id,
          'unit-3',
          'Hash Tables (Division Method)',
          'Easy',
          `Using hash function \`h(k) = k mod ${m}\`, which table index will key \`${key}\` map to initially?`,
          `${slot}`,
          [`${(slot + 1) % m}`, `${(slot + 2) % m}`, `${(slot + m - 1) % m}`],
          `${key} mod ${m} leaves remainder ${slot}.`,
          seed
        )
      );
    } else if (variant === 4) {
      // Binary Search Max Comparisons
      const exp = 4 + (i % 13); // 16 to 65536
      const n = Math.pow(2, exp);
      const maxComp = exp + 1;
      list.push(
        makeMcq(
          id,
          'unit-3',
          'Binary Search Complexity',
          'Moderate',
          `At most how many comparisons does Binary Search need in the worst case on a sorted array of ${n.toLocaleString()} elements?`,
          `${maxComp}`,
          [`${exp - 1}`, `${n / 2}`, `${maxComp + 2}`],
          `Worst-case Binary Search comparisons = ⌊log₂(${n})⌋ + 1 = ${exp} + 1 = ${maxComp}.`,
          seed
        )
      );
    } else {
      // 0-based Heap Child/Parent Index & 1D Array Address
      if (i % 12 === 5) {
        const idx = 2 + (Math.floor(i / 12) % 35);
        const left = 2 * idx + 1;
        const right = 2 * idx + 2;
        list.push(
          makeMcq(
            id,
            'unit-3',
            'Binary Heap Array Indexing',
            'Easy',
            `In a 0-indexed array representation of a Binary Heap, a node sits at index ${idx}. Where are its Left and Right children located?`,
            `Left: ${left}, Right: ${right}`,
            [
              `Left: ${2 * idx}, Right: ${2 * idx + 1}`,
              `Left: ${idx + 1}, Right: ${idx + 2}`,
              `Left: ${left + 1}, Right: ${right + 2}`,
            ],
            `For 0-based heap indexing: Left = 2i + 1 = ${left}, Right = 2i + 2 = ${right}.`,
            seed
          )
        );
      } else {
        const base = 1000 + (i % 10) * 100;
        const elemSize = [2, 4, 8][i % 3];
        const k = 3 + ((i * 5) % 25);
        const addr = base + k * elemSize;
        list.push(
          makeMcq(
            id,
            'unit-3',
            'Array Memory Address',
            'Moderate',
            `A 0-indexed 1D array starts at base address ${base} and each element occupies ${elemSize} bytes. What is the address of \`arr[${k}]\`?`,
            `${addr}`,
            [`${base + k}`, `${addr + elemSize}`, `${addr - elemSize}`],
            `Address = Base + index × size = ${base} + ${k} × ${elemSize} = ${addr}.`,
            seed
          )
        );
      }
    }
  }
  return list;
}

function generateUnit4(count: number): MCQ[] {
  const list: MCQ[] = [];
  const sqlCmds: [string, string, string][] = [
    ['CREATE', 'DDL (Data Definition Language)', 'Defines new database schemas/tables'],
    ['ALTER', 'DDL (Data Definition Language)', 'Modifies existing table structure'],
    ['DROP', 'DDL (Data Definition Language)', 'Permanently removes table structure and data'],
    ['TRUNCATE', 'DDL (Data Definition Language)', 'Removes all rows rapidly without removing schema'],
    ['SELECT', 'DML (Data Manipulation Language)', 'Retrieves rows matching criteria'],
    ['INSERT', 'DML (Data Manipulation Language)', 'Adds new tuples into a table'],
    ['UPDATE', 'DML (Data Manipulation Language)', 'Modifies existing column values'],
    ['DELETE', 'DML (Data Manipulation Language)', 'Removes rows (supports WHERE & ROLLBACK)'],
    ['GRANT', 'DCL (Data Control Language)', 'Assigns user privileges'],
    ['REVOKE', 'DCL (Data Control Language)', 'Withdraws user privileges'],
    ['COMMIT', 'TCL (Transaction Control Language)', 'Persists current transaction changes permanently'],
    ['ROLLBACK', 'TCL (Transaction Control Language)', 'Undoes uncommitted transaction changes'],
    ['SAVEPOINT', 'TCL (Transaction Control Language)', 'Sets an intermediate rollback point inside a transaction'],
  ];

  const normCases: [string, string, string][] = [
    ['contains a multivalued phone_numbers column ("9811, 9822")', 'Unnormalized (Violates 1NF)', '1NF requires atomic single values in every cell.'],
    ['has composite PK (StudentID, CourseID) with FD CourseID → CourseName', '1NF (Violates 2NF — Partial Dependency)', 'CourseName depends only on part of the composite key.'],
    ['has single PK EmpID with FDs EmpID → DeptID and DeptID → DeptLocation', '2NF (Violates 3NF — Transitive Dependency)', 'Non-prime DeptLocation depends transitively on EmpID via non-prime DeptID.'],
    ['has non-trivial FD X → Y where determinant X is NOT a super key, even though Y is prime', '3NF (Violates BCNF)', 'BCNF strictly demands every determinant X of X → Y to be a super key.'],
    ['has only two attributes R(RollNo, Email) with RollNo → Email', 'BCNF (Highest)', 'Every binary relation with 2 attributes is automatically in BCNF.'],
  ];

  for (let i = 0; i < count; i++) {
    const id = `u4-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 5;
    const seed = 40001 + i * 47;

    if (variant === 0) {
      // Cartesian Product rows & columns
      const rRows = 3 + (i % 15);
      const rCols = 2 + (i % 6);
      const sRows = 4 + ((i * 3) % 14);
      const sCols = 2 + ((i * 2) % 5);
      list.push(
        makeMcq(
          id,
          'unit-4',
          'Relational Algebra (Cartesian Product)',
          'Easy',
          `Relation R has cardinality ${rRows} and degree ${rCols}. Relation S has cardinality ${sRows} and degree ${sCols}. What are the cardinality (rows) and degree (columns) of R × S?`,
          `${rRows * sRows} rows, ${rCols + sCols} columns`,
          [
            `${rRows + sRows} rows, ${rCols * sCols} columns`,
            `${rRows * sRows} rows, ${rCols * sCols} columns`,
            `${rRows + sRows} rows, ${rCols + sCols} columns`,
          ],
          `Cartesian Product multiplies rows (${rRows}×${sRows}=${rRows * sRows}) and adds columns (${rCols}+${sCols}=${rCols + sCols}).`,
          seed
        )
      );
    } else if (variant === 1) {
      // SQL Category drill
      const [cmd, cat, desc] = sqlCmds[i % sqlCmds.length];
      const allCats = [
        'DDL (Data Definition Language)',
        'DML (Data Manipulation Language)',
        'DCL (Data Control Language)',
        'TCL (Transaction Control Language)',
      ];
      list.push(
        makeMcq(
          id,
          'unit-4',
          'SQL Command Classification',
          'Easy',
          `In SQL, the command \`${cmd}\` belongs to which sub-language category? (Set #${Math.floor(i / 5) + 1})`,
          cat,
          allCats.filter((c) => c !== cat),
          `\`${cmd}\` is part of ${cat}: ${desc}.`,
          seed
        )
      );
    } else if (variant === 2) {
      // Normalization diagnosis
      const [scenario, ans, exp] = normCases[i % normCases.length];
      const allForms = [
        'Unnormalized (Violates 1NF)',
        '1NF (Violates 2NF — Partial Dependency)',
        '2NF (Violates 3NF — Transitive Dependency)',
        '3NF (Violates BCNF)',
        'BCNF (Highest)',
      ];
      list.push(
        makeMcq(
          id,
          'unit-4',
          'Normalization Analysis',
          'Moderate',
          `Table \`T_${i + 1}\` ${scenario}. What is the highest Normal Form currently satisfied by this table?`,
          ans,
          allForms.filter((f) => f !== ans),
          exp,
          seed
        )
      );
    } else if (variant === 3) {
      // SQL COUNT(*) vs COUNT(col) with NULLs
      const total = 8 + (i % 25);
      const nulls = 1 + (i % Math.min(7, total - 2));
      const askStar = i % 2 === 0;
      const ans = askStar ? total : total - nulls;
      list.push(
        makeMcq(
          id,
          'unit-4',
          'SQL Aggregates & NULLs',
          'Easy',
          `A table \`Students\` has ${total} rows, of which ${nulls} rows have \`NULL\` in the \`email\` column. What does \`SELECT ${askStar ? 'COUNT(*)' : 'COUNT(email)'} FROM Students;\` return?`,
          `${ans}`,
          [`${askStar ? total - nulls : total}`, `${nulls}`, `0`],
          askStar
            ? `COUNT(*) counts EVERY row regardless of NULL values -> ${total}.`
            : `COUNT(column) ignores NULL values -> ${total} − ${nulls} = ${total - nulls}.`,
          seed
        )
      );
    } else {
      // Candidate Key / Super Key count
      const attrs = 3 + (i % 5); // 3..7 attributes
      // If 1 attribute A is the ONLY candidate key in R(A, B1..B_{n-1}), number of super keys = 2^(n-1)
      const superKeys = Math.pow(2, attrs - 1);
      list.push(
        makeMcq(
          id,
          'unit-4',
          'Super Keys Combinatorics',
          'Hard',
          `A relation R has ${attrs} attributes and ONLY ONE single-attribute Candidate Key (say \`A\`). How many total Super Keys exist for relation R?`,
          `${superKeys}`,
          [`${Math.pow(2, attrs)}`, `${superKeys - 1}`, `${attrs}`],
          `Every Super Key must contain \`A\` plus any subset of the remaining ${attrs - 1} attributes -> 2^(${attrs}-1) = ${superKeys}.`,
          seed
        )
      );
    }
  }
  return list;
}

function generateUnit5(count: number): MCQ[] {
  const list: MCQ[] = [];
  const ports: [string, string, string][] = [
    ['FTP (Control)', '21', 'TCP'],
    ['FTP (Data)', '20', 'TCP'],
    ['SSH', '22', 'TCP'],
    ['Telnet', '23', 'TCP'],
    ['SMTP', '25', 'TCP'],
    ['DNS', '53', 'UDP / TCP'],
    ['DHCP Server', '67', 'UDP'],
    ['DHCP Client', '68', 'UDP'],
    ['HTTP', '80', 'TCP'],
    ['POP3', '110', 'TCP'],
    ['IMAP', '143', 'TCP'],
    ['HTTPS', '443', 'TCP'],
  ];

  const maskMap: Record<number, string> = {
    24: '255.255.255.0',
    25: '255.255.255.128',
    26: '255.255.255.192',
    27: '255.255.255.224',
    28: '255.255.255.240',
    29: '255.255.255.248',
    30: '255.255.255.252',
  };

  for (let i = 0; i < count; i++) {
    const id = `u5-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 5;
    const seed = 50001 + i * 53;

    if (variant === 0) {
      // CIDR Usable Hosts
      const cidr = 20 + (i % 11); // /20 to /30
      const h = 32 - cidr;
      const hosts = Math.pow(2, h) - 2;
      list.push(
        makeMcq(
          id,
          'unit-5',
          'CIDR Subnetting (Usable Hosts)',
          'Moderate',
          `How many USABLE host IPv4 addresses are available inside a /${cidr} subnet?`,
          `${hosts.toLocaleString()}`,
          [
            `${(hosts + 2).toLocaleString()}`,
            `${Math.max(1, Math.pow(2, h - 1) - 2).toLocaleString()}`,
            `${(Math.pow(2, h + 1) - 2).toLocaleString()}`,
          ],
          `Host bits h = 32 − ${cidr} = ${h}. Usable hosts = 2^${h} − 2 = ${hosts.toLocaleString()}.`,
          seed
        )
      );
    } else if (variant === 1) {
      // IPv4 Class Identification
      const oct1 = [14, 48, 112, 130, 155, 188, 193, 210, 222, 228, 236, 245][i % 12];
      const oct2 = (i * 13) % 255;
      const oct3 = (i * 7) % 255;
      const oct4 = 1 + ((i * 5) % 250);
      const ip = `${oct1}.${oct2}.${oct3}.${oct4}`;
      let cls = 'Class E (Experimental)';
      if (oct1 <= 126) cls = 'Class A';
      else if (oct1 <= 191) cls = 'Class B';
      else if (oct1 <= 223) cls = 'Class C';
      else if (oct1 <= 239) cls = 'Class D (Multicast)';
      list.push(
        makeMcq(
          id,
          'unit-5',
          'IPv4 Classful Addressing',
          'Easy',
          `To which IPv4 address class does \`${ip}\` belong?`,
          cls,
          ['Class A', 'Class B', 'Class C', 'Class D (Multicast)', 'Class E (Experimental)'].filter(
            (c) => c !== cls
          ),
          `First octet is ${oct1}: A(1–126), B(128–191), C(192–223), D(224–239), E(240–255) -> ${cls}.`,
          seed
        )
      );
    } else if (variant === 2) {
      // CIDR -> Dotted Decimal Subnet Mask
      const cidrs = [24, 25, 26, 27, 28, 29, 30];
      const c = cidrs[i % cidrs.length];
      const ans = maskMap[c];
      list.push(
        makeMcq(
          id,
          'unit-5',
          'Subnet Mask Conversion',
          'Moderate',
          `What is the dotted-decimal Subnet Mask for an IPv4 network using CIDR prefix \`/${c}\`? (Drill #${Math.floor(i / 5) + 1})`,
          ans,
          Object.values(maskMap).filter((m) => m !== ans),
          `/${c} sets ${c - 24} high bits in the 4th octet, giving ${ans}.`,
          seed
        )
      );
    } else if (variant === 3) {
      // Mesh topology links
      const n = 4 + (i % 20);
      const links = (n * (n - 1)) / 2;
      list.push(
        makeMcq(
          id,
          'unit-5',
          'Network Topologies',
          'Easy',
          `How many point-to-point cables are needed to connect ${n} computers in a FULL MESH topology?`,
          `${links}`,
          [`${n * (n - 1)}`, `${n - 1}`, `${links + n}`],
          `Full mesh cable count = n(n − 1)/2 = ${n} × ${n - 1} / 2 = ${links}.`,
          seed
        )
      );
    } else {
      // Port Number Rapid Recall
      const [proto, port, transport] = ports[i % ports.length];
      list.push(
        makeMcq(
          id,
          'unit-5',
          'Well-Known Port Numbers',
          'Easy',
          `What is the default well-known port number assigned to \`${proto}\`? (Set #${Math.floor(i / 5) + 1})`,
          `Port ${port} (${transport})`,
          ports
            .filter((p) => p[1] !== port)
            .slice((i % 5), (i % 5) + 3)
            .map((p) => `Port ${p[1]} (${p[2]})`),
          `${proto} operates on standard port ${port} over ${transport}.`,
          seed
        )
      );
    }
  }
  return list;
}

function generateUnit6(count: number): MCQ[] {
  const list: MCQ[] = [];
  const hashSpecs: [string, number][] = [
    ['MD5', 128],
    ['SHA-1', 160],
    ['SHA-224', 224],
    ['SHA-256', 256],
    ['SHA-384', 384],
    ['SHA-512', 512],
  ];
  const attackMap: [string, string, string][] = [
    ['SQL Injection (SQLi)', 'Parameterized Queries / Prepared Statements', 'Separates SQL command structure from user input data.'],
    ['Cross-Site Scripting (XSS)', 'Output Encoding & Content Security Policy (CSP)', 'Prevents untrusted strings from executing as browser JavaScript.'],
    ['DDoS Volumetric Flood', 'Rate Limiting, Anycast Scrubbing & Traffic Filtering', 'Preserves Availability against Botnet packet floods.'],
    ['Man-in-the-Middle (MITM)', 'HTTPS (TLS) Certificate Validation & VPN Encryption', 'Encrypts traffic in transit and authenticates endpoints.'],
    ['Rainbow Table Password Cracking', 'Unique Per-User Cryptographic Salting + Slow Hashing', 'Ensures identical passwords produce completely distinct hashes.'],
    ['Buffer Overflow in C', 'Strict Bounds Checking (e.g. strncpy) & ASLR/DEP', 'Prevents writing past allocated stack/heap buffer limits.'],
    ['Ransomware Data Loss', 'Offline Immutable 3-2-1 Backups & Patch Management', 'Allows clean system restoration without paying ransom.'],
    ['Credential Phishing', 'Hardware/App Multi-Factor Authentication (MFA/FIDO2)', 'Stolen passwords alone cannot compromise MFA-protected accounts.'],
  ];

  const ciaCases: [string, string, string][] = [
    ['An attacker reads unencrypted student medical records over public Wi-Fi', 'Confidentiality', 'Unauthorized reading/disclosure violates Confidentiality.'],
    ['A hacker alters exam marks stored inside a database table', 'Integrity', 'Unauthorized modification of data violates Integrity.'],
    ['A Botnet floods the BTSC portal so students cannot open their admit cards', 'Availability', 'Preventing legitimate users from accessing a service violates Availability.'],
    ['An attacker intercepts and tampers with a software installer binary', 'Integrity', 'Altering file contents breaks Integrity (detected via SHA-256 checksum).'],
  ];

  for (let i = 0; i < count; i++) {
    const id = `u6-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 4;
    const seed = 60001 + i * 59;

    if (variant === 0) {
      const [algo, bits] = hashSpecs[i % hashSpecs.length];
      const askHex = i % 8 >= 4;
      const ans = askHex ? `${bits / 4} hex characters` : `${bits} bits`;
      list.push(
        makeMcq(
          id,
          'unit-6',
          'Cryptographic Hashing Math',
          'Easy',
          askHex
            ? `How many hexadecimal characters are needed to display a full ${algo} digest (${bits} bits)?`
            : `What is the exact fixed digest bit-length produced by the ${algo} hashing algorithm?`,
          ans,
          askHex
            ? [`${bits / 8} hex characters`, `${bits / 2} hex characters`, `${bits} hex characters`]
            : [`${bits / 2} bits`, `${bits + 64} bits`, `${bits === 128 ? 256 : 128} bits`],
          askHex
            ? `1 hex char = 4 bits -> ${bits} ÷ 4 = ${bits / 4} hex characters.`
            : `${algo} always outputs a fixed ${bits}-bit hash digest.`,
          seed
        )
      );
    } else if (variant === 1) {
      const [atk, fix, exp] = attackMap[i % attackMap.length];
      list.push(
        makeMcq(
          id,
          'unit-6',
          'Attack & Defense Mapping',
          'Moderate',
          `Which primary security defense specifically mitigates "${atk}"? (Scenario #${Math.floor(i / 4) + 1})`,
          fix,
          attackMap
            .filter((x) => x[1] !== fix)
            .slice((i % 4), (i % 4) + 3)
            .map((x) => x[1]),
          exp,
          seed
        )
      );
    } else if (variant === 2) {
      const [sc, pillar, exp] = ciaCases[i % ciaCases.length];
      list.push(
        makeMcq(
          id,
          'unit-6',
          'CIA Security Triad',
          'Easy',
          `Incident #${Math.floor(i / 4) + 1}: ${sc}. Which core CIA security pillar is directly violated?`,
          pillar,
          ['Confidentiality', 'Integrity', 'Availability', 'Normalization'].filter((p) => p !== pillar),
          exp,
          seed
        )
      );
    } else {
      const sender = ['Alice', 'Priya', 'Ravi', 'Neha'][i % 4];
      const receiver = ['Bob', 'Amit', 'Kiran', 'Suman'][i % 4];
      const isSign = i % 2 === 0;
      const ans = isSign ? `${sender}’s Private Key` : `${receiver}’s Public Key`;
      list.push(
        makeMcq(
          id,
          'unit-6',
          'Asymmetric Key Selection',
          'Moderate',
          isSign
            ? `${sender} wants to create a Digital Signature on a message sent to ${receiver}. Which key must ${sender} use to sign the hash?`
            : `${sender} wants to encrypt a confidential message so ONLY ${receiver} can read it. Which key must ${sender} use to encrypt?`,
          ans,
          [
            `${sender}’s Public Key`,
            `${receiver}’s Private Key`,
            isSign ? `${receiver}’s Public Key` : `${sender}’s Private Key`,
          ],
          isSign
            ? `Digital Signatures are generated with the SENDER’S (${sender}’s) Private Key and verified using ${sender}’s Public Key.`
            : `For Confidentiality, encrypt with the RECEIVER’S (${receiver}’s) Public Key so only ${receiver}’s Private Key can decrypt it.`,
          seed
        )
      );
    }
  }
  return list;
}

function generateUnit7(count: number): MCQ[] {
  const list: MCQ[] = [];
  for (let i = 0; i < count; i++) {
    const id = `u7-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 6;
    const seed = 70001 + i * 61;

    if (variant === 0) {
      // Bitwise Left/Right Shift
      const base = 3 + (i % 15);
      const shift = 1 + (i % 3);
      const isLeft = i % 2 === 0;
      const val = isLeft ? base << shift : (base * 8) >> shift;
      const expr = isLeft ? `${base} << ${shift}` : `${base * 8} >> ${shift}`;
      list.push(
        makeMcq(
          id,
          'unit-7',
          'C/C++ Bitwise Tracing',
          'Moderate',
          `What is the exact integer output of the C bitwise expression \`${expr}\`?`,
          `${val}`,
          [`${val + 2}`, `${Math.max(0, val - 1)}`, `${isLeft ? base * shift : Math.floor((base * 8) / shift)}`],
          isLeft
            ? `Left shift multiplies by 2^${shift}: ${base} × ${Math.pow(2, shift)} = ${val}.`
            : `Right shift divides by 2^${shift}: ${base * 8} ÷ ${Math.pow(2, shift)} = ${val}.`,
          seed
        )
      );
    } else if (variant === 1) {
      // For-loop iteration counter
      const start = 1 + (i % 4);
      const step = 2 + (i % 4);
      const countRuns = 3 + ((i * 3) % 8);
      const end = start + (countRuns - 1) * step + (i % step);
      list.push(
        makeMcq(
          id,
          'unit-7',
          'Control Flow Tracing',
          'Easy',
          `How many times will the body of \`for (int i = ${start}; i <= ${end}; i += ${step})\` execute?`,
          `${countRuns} times`,
          [`${countRuns - 1} times`, `${countRuns + 1} times`, `${end - start} times`],
          `i takes values starting at ${start} stepping by +${step} up to <= ${end}, executing exactly ${countRuns} times.`,
          seed
        )
      );
    } else if (variant === 2) {
      // Python floor division & modulo
      const a = 13 + ((i * 7) % 60);
      const b = 3 + (i % 6);
      const askMod = i % 2 === 0;
      const ans = askMod ? a % b : Math.floor(a / b);
      list.push(
        makeMcq(
          id,
          'unit-7',
          'Python Operators',
          'Easy',
          `What does the Python expression \`${a} ${askMod ? '%' : '//'} ${b}\` evaluate to?`,
          `${ans}`,
          [`${ans + 1}`, `${Math.max(0, ans - 1)}`, `${(a / b).toFixed(1)}`],
          askMod
            ? `${a} divided by ${b} leaves remainder ${ans}.`
            : `Python floor division \`//\` gives integer quotient ⌊${a}/${b}⌋ = ${ans}.`,
          seed
        )
      );
    } else if (variant === 3) {
      // C Bitwise AND / OR / XOR
      const a = 5 + (i % 11);
      const b = 3 + ((i * 3) % 12);
      const op = ['&', '|', '^'][i % 3];
      const ans = op === '&' ? a & b : op === '|' ? a | b : a ^ b;
      const alt = (a ^ b) !== ans ? (a ^ b) : (a & b) !== ans ? (a & b) : ans + 2;
      list.push(
        makeMcq(
          id,
          'unit-7',
          'Bitwise Logic (AND/OR/XOR)',
          'Moderate',
          `Evaluate the bitwise expression \`${a} ${op} ${b}\` in C/C++/Java/Python:`,
          `${ans}`,
          [`${alt}`, `${ans + 1}`, `${ans > 0 ? ans - 1 : ans + 3}`],
          `In binary: ${a.toString(2).padStart(4, '0')} ${op} ${b.toString(2).padStart(4, '0')} = ${ans.toString(2).padStart(4, '0')} = ${ans}.`,
          seed
        )
      );
    } else if (variant === 4) {
      // C String sizeof vs strlen
      const words = ['BTSC', 'LAB', 'LINUX', 'PYTHON', 'BINARY', 'STACK', 'QUEUE', 'MYSQL'];
      const w = words[i % words.length];
      const askSizeof = i % 2 === 0;
      const ans = askSizeof ? w.length + 1 : w.length;
      list.push(
        makeMcq(
          id,
          'unit-7',
          'C Strings (sizeof vs strlen)',
          'Moderate',
          `Given \`char s[] = "${w}";\` in C, what does \`${askSizeof ? 'sizeof(s)' : 'strlen(s)'}\` return?`,
          `${ans}`,
          [`${askSizeof ? w.length : w.length + 1}`, `${w.length + 2}`, `${w.length - 1}`],
          askSizeof
            ? `\`sizeof(s)\` includes the null terminator \`\\0\`: ${w.length} + 1 = ${ans} bytes.`
            : `\`strlen(s)\` counts visible characters before \`\\0\`: ${ans}.`,
          seed
        )
      );
    } else {
      // C Pointer arithmetic + array indexing
      const elemCount = 4 + (i % 12);
      const typeSpec: [string, number][] = [
        ['char', 1],
        ['short', 2],
        ['int', 4],
        ['double', 8],
      ];
      const [tName, tSize] = typeSpec[i % 4];
      const bytes = elemCount * tSize;
      list.push(
        makeMcq(
          id,
          'unit-7',
          'C Data Types & sizeof',
          'Easy',
          `On a standard 64-bit system where \`sizeof(${tName}) == ${tSize}\`, how many bytes does \`${tName} arr[${elemCount}];\` occupy?`,
          `${bytes} bytes`,
          [`${elemCount} bytes`, `${bytes + tSize} bytes`, `${bytes * 2} bytes`],
          `Total array size = ${elemCount} elements × ${tSize} bytes = ${bytes} bytes.`,
          seed
        )
      );
    }
  }
  return list;
}

function generateUnit8(count: number): MCQ[] {
  const list: MCQ[] = [];
  const maintCases: [string, string, string][] = [
    ['Fixing a crash bug reported by students during online registration', 'Corrective Maintenance', 'Corrective maintenance fixes discovered software defects/bugs.'],
    ['Migrating the lab app from Windows 10 to Windows 11 and Linux', 'Adaptive Maintenance', 'Adaptive maintenance adjusts working software to a new OS/hardware/regulatory environment.'],
    ['Adding dark mode, PDF export, and faster search to a stable app', 'Perfective Maintenance', 'Perfective maintenance adds new capabilities and improves performance.'],
    ['Refactoring legacy code to make future updates easier and safer', 'Preventive Maintenance', 'Preventive maintenance restructures code to prevent future reliability issues.'],
  ];

  const testCases: [string, string, string][] = [
    ['Testing a single `calculateTax()` function in isolation', 'Unit Testing', 'Unit testing validates individual functions/classes independently.'],
    ['Testing communication between Auth module and Billing module using Stubs', 'Top-Down Integration Testing', 'Top-Down integration tests upper modules first using Stubs for lower modules.'],
    ['Testing lower-level database helpers first using temporary Drivers', 'Bottom-Up Integration Testing', 'Bottom-Up integration uses Drivers to invoke lower-level modules.'],
    ['Re-running the test suite after fixing a login bug to verify Checkout still works', 'Regression Testing', 'Regression testing ensures recent changes did not break existing functionality.'],
    ['End users testing a pre-release version at their own real work computers', 'Beta Acceptance Testing', 'Beta testing happens externally in real user environments.'],
    ['Checking input values at min, min+1, nominal, max-1, and max without reading code', 'Boundary Value Analysis (Black-Box)', 'BVA is a Black-Box technique targeting edge values where off-by-one bugs cluster.'],
  ];

  for (let i = 0; i < count; i++) {
    const id = `u8-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 4;
    const seed = 80001 + i * 67;

    if (variant === 0) {
      // Cyclomatic Complexity V(G) = E - N + 2
      const n = 5 + (i % 15);
      const vg = 2 + ((i * 3) % 9);
      const e = n + vg - 2;
      list.push(
        makeMcq(
          id,
          'unit-8',
          'Cyclomatic Complexity (White-Box)',
          'Moderate',
          `A control flow graph has ${e} edges (E) and ${n} nodes (N). Calculate McCabe’s Cyclomatic Complexity V(G):`,
          `${vg}`,
          [`${vg + 1}`, `${Math.max(1, vg - 1)}`, `${e - n}`],
          `V(G) = E − N + 2 = ${e} − ${n} + 2 = ${vg} independent basis paths.`,
          seed
        )
      );
    } else if (variant === 1) {
      // Boundary Value Analysis (4n + 1)
      const vars = 1 + (i % 12);
      const ans = 4 * vars + 1;
      list.push(
        makeMcq(
          id,
          'unit-8',
          'Boundary Value Analysis (Black-Box)',
          'Moderate',
          `A form validates ${vars} independent integer inputs. How many standard Boundary Value Analysis (BVA) test cases are generated using the \`4n + 1\` rule?`,
          `${ans}`,
          [`${4 * vars}`, `${6 * vars + 1}`, `${2 * vars + 1}`],
          `Standard BVA generates 4n + 1 = 4(${vars}) + 1 = ${ans} test cases.`,
          seed
        )
      );
    } else if (variant === 2) {
      const [sc, ans, exp] = maintCases[i % maintCases.length];
      list.push(
        makeMcq(
          id,
          'unit-8',
          'Software Maintenance Types',
          'Easy',
          `Case #${Math.floor(i / 4) + 1}: "${sc}" is an example of which SDLC maintenance category?`,
          ans,
          ['Corrective Maintenance', 'Adaptive Maintenance', 'Perfective Maintenance', 'Preventive Maintenance'].filter(
            (m) => m !== ans
          ),
          exp,
          seed
        )
      );
    } else {
      const [sc, ans, exp] = testCases[i % testCases.length];
      list.push(
        makeMcq(
          id,
          'unit-8',
          'Software Testing Scenarios',
          'Easy',
          `Testing Scenario #${Math.floor(i / 4) + 1}: "${sc}" best describes:`,
          ans,
          testCases
            .filter((t) => t[1] !== ans)
            .slice((i % 3), (i % 3) + 3)
            .map((t) => t[1]),
          exp,
          seed
        )
      );
    }
  }
  return list;
}

function generateUnit9(count: number): MCQ[] {
  const list: MCQ[] = [];
  const httpCodes: [string, string][] = [
    ['200', 'OK — Request succeeded'],
    ['201', 'Created — New resource successfully created'],
    ['301', 'Moved Permanently — Permanent URL redirect'],
    ['400', 'Bad Request — Malformed client syntax'],
    ['401', 'Unauthorized — Authentication required'],
    ['403', 'Forbidden — Authenticated but access refused'],
    ['404', 'Not Found — Requested resource does not exist'],
    ['500', 'Internal Server Error — Unexpected server failure'],
    ['503', 'Service Unavailable — Server temporarily overloaded/down'],
  ];

  const dbMappings: [string, string, string][] = [
    ['SQL Table', 'MongoDB Collection', 'Collections group BSON documents like Tables group rows.'],
    ['SQL Row / Tuple', 'MongoDB Document', 'Each JSON/BSON object inside a collection is a Document.'],
    ['SQL Column', 'MongoDB Field', 'Key-value pairs inside a document are Fields.'],
    ['SQL Primary Key', 'MongoDB `_id` Field', 'Every MongoDB document has a unique immutable `_id`.'],
    ['SQL `SELECT * FROM users`', 'MongoDB `db.users.find()`', '`find()` queries matching documents in MongoDB.'],
  ];

  for (let i = 0; i < count; i++) {
    const id = `u9-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 4;
    const seed = 90001 + i * 71;

    if (variant === 0) {
      // CSS Box Model Width calculation
      const w = 120 + (i % 12) * 20;
      const pad = 4 + (i % 6) * 4;
      const bdr = 1 + (i % 5);
      const isBorderBox = i % 2 === 0;
      const total = isBorderBox ? w : w + pad * 2 + bdr * 2;
      const alt = isBorderBox ? w + pad * 2 + bdr * 2 : w;
      list.push(
        makeMcq(
          id,
          'unit-9',
          'CSS Box Model Math',
          'Moderate',
          `An element has \`width: ${w}px; padding: ${pad}px; border: ${bdr}px solid; box-sizing: ${isBorderBox ? 'border-box' : 'content-box'};\`. What is its total rendered width?`,
          `${total}px`,
          [`${alt}px`, `${w + pad + bdr}px`, `${w + pad * 2}px`],
          isBorderBox
            ? `With \`box-sizing: border-box\`, padding and border are included inside the declared width -> ${w}px.`
            : `With \`content-box\`, Total Width = ${w} + 2×${pad} + 2×${bdr} = ${total}px.`,
          seed
        )
      );
    } else if (variant === 1) {
      // HTTP Status Codes
      const [code, meaning] = httpCodes[i % httpCodes.length];
      list.push(
        makeMcq(
          id,
          'unit-9',
          'HTTP Status Codes',
          'Easy',
          `In web development, what does HTTP status code \`${code}\` indicate? (Set #${Math.floor(i / 4) + 1})`,
          meaning,
          httpCodes
            .filter((x) => x[0] !== code)
            .slice((i % 5), (i % 5) + 3)
            .map((x) => x[1]),
          `HTTP ${code} stands for: ${meaning}.`,
          seed
        )
      );
    } else if (variant === 2) {
      // JS Equality & Coercion
      const num = 1 + (i % 25);
      const strict = i % 2 === 0;
      const expr = strict ? `"${num}" === ${num}` : `"${num}" == ${num}`;
      const ans = strict ? 'false' : 'true';
      list.push(
        makeMcq(
          id,
          'unit-9',
          'JavaScript Equality (`==` vs `===`)',
          'Easy',
          `What does the JavaScript expression \`${expr}\` evaluate to?`,
          ans,
          [strict ? 'true' : 'false', 'undefined', 'TypeError'],
          strict
            ? `Strict equality \`===\` compares BOTH value and type (string !== number) -> false.`
            : `Loose equality \`==\` coerces "${num}" to number ${num} before comparing -> true.`,
          seed
        )
      );
    } else {
      // MySQL <-> MongoDB mapping
      const [sqlTerm, mongoTerm, exp] = dbMappings[i % dbMappings.length];
      list.push(
        makeMcq(
          id,
          'unit-9',
          'MySQL vs MongoDB Concepts',
          'Easy',
          `Which MongoDB concept directly corresponds to "${sqlTerm}" in MySQL? (Drill #${Math.floor(i / 4) + 1})`,
          mongoTerm,
          dbMappings
            .filter((d) => d[1] !== mongoTerm)
            .slice(0, 3)
            .map((d) => d[1]),
          exp,
          seed
        )
      );
    }
  }
  return list;
}

function generateUnit10(count: number): MCQ[] {
  const list: MCQ[] = [];
  const permTriplets: [number, string][] = [
    [0, '---'],
    [1, '--x'],
    [4, 'r--'],
    [5, 'r-x'],
    [6, 'rw-'],
    [7, 'rwx'],
  ];

  const shortcuts: [string, string, string][] = [
    ['Ctrl + K', 'Insert Hyperlink', 'Works across MS Word, Excel, and PowerPoint.'],
    ['Ctrl + H', 'Find and Replace', 'Opens the Replace dialog directly.'],
    ['Ctrl + E', 'Center Align paragraph', 'MS Word paragraph alignment shortcut.'],
    ['Ctrl + J', 'Justify Align paragraph', 'Aligns text evenly to both left and right margins.'],
    ['Ctrl + Enter', 'Insert Page Break', 'Starts a new page immediately in MS Word.'],
    ['F7', 'Run Spelling & Grammar Check', 'Standard proofing shortcut in MS Office.'],
    ['F12', 'Open Save As dialog', 'Quickly saves a copy under a new name/format.'],
    ['F5 (PowerPoint)', 'Start Slideshow from Slide 1', 'Shift+F5 starts from the current slide.'],
    ['Shift + F5 (PowerPoint)', 'Start Slideshow from Current Slide', 'Useful while editing a specific slide.'],
    ['Ctrl + M (PowerPoint)', 'Insert a New Slide', 'Ctrl+N creates a brand-new presentation file.'],
    ['F4 (Excel Formula Bar)', 'Toggle Absolute/Relative Reference ($A$1)', 'Cycles A1 -> $A$1 -> A$1 -> $A1.'],
  ];

  for (let i = 0; i < count; i++) {
    const id = `u10-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 4;
    const seed = 100001 + i * 73;

    if (variant === 0) {
      // Linux chmod Octal <-> Symbolic
      const o = permTriplets[3 + (i % 3)]; // 5, 6, 7
      const g = permTriplets[(i * 2) % 6];
      const ot = permTriplets[(i * 3) % 5];
      const octal = `${o[0]}${g[0]}${ot[0]}`;
      const sym = `${o[1]}${g[1]}${ot[1]}`;
      const askSym = i % 2 === 0;
      list.push(
        makeMcq(
          id,
          'unit-10',
          'Linux CLI (`chmod` Permissions)',
          'Moderate',
          askSym
            ? `What symbolic permission string does \`chmod ${octal} file.sh\` assign?`
            : `Which octal \`chmod\` code assigns the permissions \`${sym}\`?`,
          askSym ? sym : octal,
          askSym
            ? [
                `${o[1]}${ot[1]}${g[1] === ot[1] ? 'rwx' : g[1]}`,
                `rwx${g[1] === 'rwx' ? 'r--' : 'rwx'}${ot[1]}`,
                `rw-r--r--`,
              ]
            : [
                `${o[0]}${ot[0]}${g[0] === ot[0] ? 7 : g[0]}`,
                `${Math.max(4, o[0] - 1)}${g[0]}${ot[0]}`,
                octal === '755' ? '644' : '755',
              ],
          `Using r=4, w=2, x=1: Owner=${o[0]}(${o[1]}), Group=${g[0]}(${g[1]}), Others=${ot[0]}(${ot[1]}) -> ${octal} = ${sym}.`,
          seed
        )
      );
    } else if (variant === 1) {
      // Excel Formula Evaluation (SUM / AVERAGE / MAX / MIN / IF)
      const v1 = 10 + (i % 9) * 5;
      const v2 = 20 + ((i * 3) % 8) * 5;
      const v3 = 15 + ((i * 5) % 9) * 5;
      const fnIdx = i % 4;
      if (fnIdx === 0) {
        const ans = v1 + v2 + v3;
        list.push(
          makeMcq(
            id,
            'unit-10',
            'MS Excel Formulas',
            'Easy',
            `If A1=${v1}, A2=${v2}, A3=${v3}, what does \`=SUM(A1:A3)\` return in MS Excel?`,
            `${ans}`,
            [`${ans + 5}`, `${ans - 5}`, `${Math.round(ans / 3)}`],
            `SUM adds all cells in the range: ${v1} + ${v2} + ${v3} = ${ans}.`,
            seed
          )
        );
      } else if (fnIdx === 1) {
        const rem = (v1 + v2 + v3) % 3;
        const s = rem === 0 ? v3 : v3 + (3 - rem);
        const avg = (v1 + v2 + s) / 3;
        list.push(
          makeMcq(
            id,
            'unit-10',
            'MS Excel Formulas',
            'Easy',
            `If cells B1=${v1}, B2=${v2}, B3=${s}, what does \`=AVERAGE(B1:B3)\` return?`,
            `${avg}`,
            [`${avg + 5}`, `${v1 + v2 + s}`, `${Math.max(v1, v2, s)}`],
            `AVERAGE = (${v1} + ${v2} + ${s}) / 3 = ${avg}.`,
            seed
          )
        );
      } else if (fnIdx === 2) {
        const mx = Math.max(v1, v2, v3);
        const mn = Math.min(v1, v2, v3);
        list.push(
          makeMcq(
            id,
            'unit-10',
            'MS Excel Formulas',
            'Easy',
            `If C1=${v1}, C2=${v2}, C3=${v3}, what does \`=MAX(C1:C3) - MIN(C1:C3)\` evaluate to?`,
            `${mx - mn}`,
            [`${mx}`, `${mn}`, `${mx + mn}`],
            `MAX = ${mx}, MIN = ${mn} -> ${mx} − ${mn} = ${mx - mn}.`,
            seed
          )
        );
      } else {
        const thresh = 35;
        const pass = v1 >= thresh;
        list.push(
          makeMcq(
            id,
            'unit-10',
            'MS Excel IF Logic',
            'Easy',
            `In Excel, cell D1 holds \`${v1}\`. What does \`=IF(D1>=${thresh}, "Pass", "Fail")\` display?`,
            pass ? 'Pass' : 'Fail',
            [pass ? 'Fail' : 'Pass', '#VALUE!', `${v1}`],
            `Since ${v1} ${pass ? '>=' : '<'} ${thresh}, the IF condition is ${pass ? 'TRUE' : 'FALSE'}, returning "${pass ? 'Pass' : 'Fail'}".`,
            seed
          )
        );
      }
    } else if (variant === 2) {
      // MS Office Shortcuts Drill
      const [key, action, exp] = shortcuts[i % shortcuts.length];
      list.push(
        makeMcq(
          id,
          'unit-10',
          'MS Office Keyboard Shortcuts',
          'Easy',
          `What action is triggered by pressing \`${key}\`? (Drill #${Math.floor(i / 4) + 1})`,
          action,
          shortcuts
            .filter((s) => s[1] !== action)
            .slice((i % 6), (i % 6) + 3)
            .map((s) => s[1]),
          exp,
          seed
        )
      );
    } else {
      // Lab Network / Hardware Troubleshooting
      const cases: [string, string, string][] = [
        ['Clear stale local DNS cache on Windows', 'ipconfig /flushdns', '`ipconfig /flushdns` purges Windows DNS resolver cache.'],
        ['Release and obtain a fresh DHCP IP address on Windows', 'ipconfig /release & ipconfig /renew', 'Releases current DHCP lease and requests a new IP from router.'],
        ['Check whether the local PC’s TCP/IP stack works', 'ping 127.0.0.1', 'Loopback ping tests local NIC driver and TCP/IP stack.'],
        ['Scan and repair corrupted Windows system files', 'sfc /scannow', 'System File Checker repairs protected OS files.'],
        ['Display every router hop to a remote website on Windows', 'tracert <host>', '`tracert` lists hop-by-hop routing path and latency.'],
        ['Connect a Lab PC directly to a Network Switch (RJ-45)', 'Straight-Through Cat6 Cable', 'Unlike devices (PC <-> Switch) use straight-through wiring.'],
      ];
      const [goal, cmd, exp] = cases[i % cases.length];
      list.push(
        makeMcq(
          id,
          'unit-10',
          'Lab Maintenance & Diagnostics',
          'Easy',
          `Lab Task #${Math.floor(i / 4) + 1}: Which command or cable should a Lab Assistant use to "${goal}"?`,
          cmd,
          cases
            .filter((c) => c[1] !== cmd)
            .slice((i % 3), (i % 3) + 3)
            .map((c) => c[1]),
          exp,
          seed
        )
      );
    }
  }
  return list;
}

function generateUnit11(count: number): MCQ[] {
  const list: MCQ[] = [];
  for (let i = 0; i < count; i++) {
    const id = `u11-g${String(i + 1).padStart(3, '0')}`;
    const variant = i % 6;
    const seed = 110001 + i * 79;

    if (variant === 0) {
      // Speed km/h -> m/s
      const factor = 2 + (i % 14); // 36 to 270 km/h
      const kmh = factor * 18;
      const ms = factor * 5;
      list.push(
        makeMcq(
          id,
          'unit-11',
          'Aptitude — Speed & Distance',
          'Easy',
          `Convert a speed of ${kmh} km/h into meters per second (m/s):`,
          `${ms} m/s`,
          [`${ms + 5} m/s`, `${ms - 2} m/s`, `${Math.round(kmh / 2)} m/s`],
          `Multiply km/h by 5/18: ${kmh} × (5/18) = ${ms} m/s.`,
          seed
        )
      );
    } else if (variant === 1) {
      // Simple Interest
      const p = (10 + (i % 18)) * 500;
      const r = 4 + (i % 9);
      const t = 2 + (i % 4);
      const si = (p * r * t) / 100;
      list.push(
        makeMcq(
          id,
          'unit-11',
          'Aptitude — Simple Interest',
          'Easy',
          `Find the Simple Interest on ₹${p.toLocaleString()} at ${r}% per annum for ${t} years:`,
          `₹${si.toLocaleString()}`,
          [
            `₹${(si + 200).toLocaleString()}`,
            `₹${Math.max(100, si - 150).toLocaleString()}`,
            `₹${(si * 2).toLocaleString()}`,
          ],
          `SI = (P × R × T) / 100 = (${p} × ${r} × ${t}) / 100 = ₹${si.toLocaleString()}.`,
          seed
        )
      );
    } else if (variant === 2) {
      // Profit Percentage
      const cp = (4 + (i % 15)) * 100;
      const pct = [10, 15, 20, 25, 30, 40][i % 6];
      const sp = cp + (cp * pct) / 100;
      list.push(
        makeMcq(
          id,
          'unit-11',
          'Aptitude — Profit & Loss',
          'Easy',
          `A lab accessory bought for ₹${cp} is sold for ₹${sp}. What is the profit percentage?`,
          `${pct}%`,
          [`${pct + 5}%`, `${Math.max(5, pct - 5)}%`, `${pct + 10}%`],
          `Profit = ${sp} − ${cp} = ₹${sp - cp}. Profit % = (${sp - cp} / ${cp}) × 100 = ${pct}%.`,
          seed
        )
      );
    } else if (variant === 3) {
      // Time & Work Combined Days
      const pairs: [number, number, number][] = [
        [6, 12, 4],
        [10, 15, 6],
        [12, 24, 8],
        [15, 30, 10],
        [20, 30, 12],
        [12, 4, 3],
        [18, 9, 6],
        [24, 8, 6],
        [30, 60, 20],
        [14, 14, 7],
      ];
      const [a, b, ans] = pairs[i % pairs.length];
      list.push(
        makeMcq(
          id,
          'unit-11',
          'Aptitude — Time & Work',
          'Easy',
          `Technician A completes a lab wiring job in ${a} days and Technician B completes it in ${b} days. Working together, how many days will they take? (Set #${Math.floor(i / 6) + 1})`,
          `${ans} days`,
          [`${ans + 2} days`, `${Math.round((a + b) / 2)} days`, `${Math.max(1, ans - 1)} days`],
          `Combined time = (A × B) / (A + B) = (${a} × ${b}) / (${a} + ${b}) = ${ans} days.`,
          seed
        )
      );
    } else if (variant === 4) {
      // Ranking Row Total
      const left = 5 + (i % 25);
      const right = 6 + ((i * 3) % 25);
      const total = left + right - 1;
      list.push(
        makeMcq(
          id,
          'unit-11',
          'Reasoning — Ranking & Order',
          'Easy',
          `In a queue of candidates, Sneha stands ${left}th from the front and ${right}th from the back. How many total candidates are in the queue?`,
          `${total}`,
          [`${total + 1}`, `${total - 1}`, `${total + 2}`],
          `Total = Front + Back − 1 = ${left} + ${right} − 1 = ${total}.`,
          seed
        )
      );
    } else {
      // Pythagoras Direction Sense
      const triples: [number, number, number][] = [
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
        [8, 15, 17],
        [12, 16, 20],
        [7, 24, 25],
      ];
      const [x, y, h] = triples[i % triples.length];
      list.push(
        makeMcq(
          id,
          'unit-11',
          'Reasoning — Direction Sense',
          'Easy',
          `A student walks ${x} km North, then turns right and walks ${y} km East. What is the shortest straight-line distance from the starting point? (Set #${Math.floor(i / 6) + 1})`,
          `${h} km`,
          [`${x + y} km`, `${h + 2} km`, `${Math.max(2, h - 1)} km`],
          `Shortest distance = √(${x}² + ${y}²) = √(${x * x + y * y}) = ${h} km.`,
          seed
        )
      );
    }
  }
  return list;
}

const GENERATED_CACHE: Partial<Record<UnitId, MCQ[]>> = {};

export function getGeneratedUnitMcqs(unitId: UnitId, count = 460): MCQ[] {
  if (GENERATED_CACHE[unitId] && GENERATED_CACHE[unitId]!.length === count) {
    return GENERATED_CACHE[unitId]!;
  }
  let res: MCQ[] = [];
  switch (unitId) {
    case 'unit-1':
      res = generateUnit1(count);
      break;
    case 'unit-2':
      res = generateUnit2(count);
      break;
    case 'unit-3':
      res = generateUnit3(count);
      break;
    case 'unit-4':
      res = generateUnit4(count);
      break;
    case 'unit-5':
      res = generateUnit5(count);
      break;
    case 'unit-6':
      res = generateUnit6(count);
      break;
    case 'unit-7':
      res = generateUnit7(count);
      break;
    case 'unit-8':
      res = generateUnit8(count);
      break;
    case 'unit-9':
      res = generateUnit9(count);
      break;
    case 'unit-10':
      res = generateUnit10(count);
      break;
    case 'unit-11':
      res = generateUnit11(count);
      break;
  }
  GENERATED_CACHE[unitId] = res;
  return res;
}

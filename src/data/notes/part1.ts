import { UnitNotes } from '../../types/exam';

export const NOTES_PART_1: UnitNotes[] = [
  // ==================== UNIT 1: BASICS OF COMPUTER SCIENCE ====================
  {
    unitId: 'unit-1',
    sections: [
      {
        id: 'u1-s1',
        title: 'CPU Architecture, Buses & Instruction Execution Cycle',
        summary:
          'Deep dive into Von Neumann architecture, internal CPU registers, system buses, and the Fetch-Decode-Execute-Store pipeline.',
        keyPoints: [
          'Von Neumann Architecture stores both program instructions and data in the SAME main memory (RAM), leading to the "Von Neumann Bottleneck" on the shared bus. Harvard Architecture separates instruction and data memory/buses (used in microcontrollers & L1 CPU caches).',
          'ALU (Arithmetic Logic Unit) executes arithmetic (+, -, ×, ÷), bitwise (AND, OR, XOR, shifts), and comparison ops, updating Flag/Status Register bits (Zero, Carry, Sign, Overflow).',
          'Control Unit (CU) generates timing and control signals coordinating ALU, registers, memory, and I/O. Two designs: Hardwired CU (faster, RISC) vs Microprogrammed CU (flexible, CISC).',
          'Essential CPU Registers: PC (Program Counter — holds address of NEXT instruction), IR (Instruction Register — holds CURRENT instruction being decoded), MAR (Memory Address Register), MDR/MBR (Memory Data/Buffer Register), Accumulator (AC), and Stack Pointer (SP).',
          'System Buses: Address Bus (unidirectional, CPU -> RAM/I/O; k address lines can address 2^k memory locations), Data Bus (bidirectional; determines word size e.g. 32-bit/64-bit), Control Bus (carries Read/Write, Clock, Interrupt signals).',
          'Instruction Cycle: Fetch (MAR <- PC; MDR <- M[MAR]; IR <- MDR; PC <- PC + 1) -> Decode (CU decodes opcode) -> Execute (ALU/Memory op) -> Write-back/Store.',
        ],
        table: {
          headers: ['Register / Bus', 'Direction / Role', 'Key Exam Fact'],
          rows: [
            ['Program Counter (PC)', 'CPU Internal', 'Always points to NEXT instruction address'],
            ['Instruction Register (IR)', 'CPU Internal', 'Holds instruction CURRENTLY being decoded'],
            ['MAR & MDR', 'CPU <-> RAM Interface', 'MAR holds address; MDR holds fetched/written data'],
            ['Address Bus', 'Unidirectional', 'n bits = 2^n addressable memory locations'],
            ['Data Bus', 'Bidirectional', 'Carries actual data/instructions (32/64 bits)'],
          ],
        },
        workedExamples: [
          {
            problem: 'A computer has a 24-bit Address Bus and byte-addressable memory. What is the maximum RAM it can address?',
            solution: 'Maximum locations = 2^24 bytes = 2^4 × 2^20 bytes = 16 × 1 MB = 16 MB.',
          },
          {
            problem: 'How many address lines are required to uniquely address 4 GB of byte-addressable RAM?',
            solution: '4 GB = 4 × 2^30 bytes = 2^2 × 2^30 = 2^32 bytes -> 32 address lines.',
          },
        ],
        commonTraps: [
          'Do NOT confuse PC with IR: PC holds the NEXT instruction address, IR holds the CURRENT instruction itself.',
          'Address Bus is unidirectional (CPU outward); Data Bus is bidirectional.',
        ],
        examTip:
          'Memorize powers of 2: 2^10 = 1 KB, 2^20 = 1 MB, 2^30 = 1 GB, 2^40 = 1 TB.',
      },
      {
        id: 'u1-s2',
        title: 'Memory Hierarchy: Cache, RAM, ROM & Secondary Storage',
        summary:
          'Volatile vs non-volatile memory technologies, SRAM vs DRAM internals, ROM variants, HDD geometry vs NVMe SSDs, and I/O devices.',
        keyPoints: [
          'Memory Hierarchy balances Speed, Cost per Bit, and Capacity: Registers (fastest, ~0.3 ns) -> L1/L2/L3 Cache -> Main RAM -> SSD -> HDD -> Optical/Magnetic Tape (cheapest, slowest).',
          'Locality of Reference makes Cache work: Temporal Locality (recently accessed data will be accessed again soon, e.g. loop counters) and Spatial Locality (nearby addresses will be accessed soon, e.g. array elements).',
          'SRAM (Static RAM): Built with 6-transistor flip-flops; no refresh needed; ultra-fast, low density, expensive -> used for CPU Cache.',
          'DRAM (Dynamic RAM): Built with 1 transistor + 1 capacitor per bit; capacitor leaks charge so requires periodic refresh every few milliseconds; high density, cheaper -> used for Main RAM (DDR4/DDR5).',
          'ROM Family (Non-Volatile): Mask ROM (factory fixed), PROM (fuse-blown once), EPROM (erased by UV light through quartz window), EEPROM (erased byte-by-byte electrically), Flash Memory (block-erased EEPROM used in USB drives & SSDs).',
          'HDD vs SSD: HDD stores bits magnetically on spinning platters (RPM: 5400/7200) with Seek Time + Rotational Latency + Transfer Time. SSD uses NAND Flash with zero mechanical latency (SATA III tops at ~600 MB/s; PCIe NVMe M.2 hits 3,500–7,000+ MB/s).',
          'Input Devices: MICR (Magnetic Ink on bank cheques), OMR (Optical Mark Reader for exam sheets), OCR (converts scanned text image into editable text), Barcode/QR scanners, Digitizer/Light Pen. Output Devices: Monitors (LCD/LED/OLED), Plotters (vector CAD drawings), Printers. Dual I/O: Touchscreen, Modem, NIC, Sound Card.',
        ],
        table: {
          headers: ['Feature', 'SRAM (Cache)', 'DRAM (Main RAM)', 'SSD (NAND Flash)', 'HDD (Magnetic)'],
          rows: [
            ['Volatility', 'Volatile', 'Volatile', 'Non-Volatile', 'Non-Volatile'],
            ['Storage Cell', 'Flip-Flop (6T)', 'Capacitor + 1T', 'Floating-Gate NAND', 'Magnetic Platter'],
            ['Needs Refresh?', 'No', 'Yes (periodic)', 'No', 'No'],
            ['Moving Parts?', 'No', 'No', 'No', 'Yes (Motor + Head)'],
          ],
        },
        examTip:
          'Effective Access Time (EAT) with Cache: EAT = (Hit_Ratio × Cache_Time) + ((1 - Hit_Ratio) × (Cache_Time + RAM_Time)).',
      },
      {
        id: 'u1-s3',
        title: 'Number Systems: Binary, Octal, Decimal & Hexadecimal',
        summary:
          'Positional base notation, fast radix conversions for integers and fractions, and direct bit-grouping shortcuts.',
        keyPoints: [
          'Any number in base r has value Σ (d_i × r^i), where digits satisfy 0 <= d_i <= r - 1. Invalid digit check is a classic BTSC MCQ (e.g., 382 cannot be Octal because 8 >= 8).',
          'Decimal Integer to Base-r: Repeatedly divide by r, record remainders, and read from BOTTOM to TOP (MSB first).',
          'Decimal Fraction to Base-r: Repeatedly multiply fractional part by r, record integer carry parts, and read from TOP to BOTTOM.',
          'Direct Grouping Rules: 1 Octal digit = 3 binary bits (2^3 = 8); 1 Hex digit = 4 binary bits (2^4 = 16). Pad integer part with leading zeros on the LEFT and fractional part with trailing zeros on the RIGHT.',
          'Octal <-> Hexadecimal Conversion: Never convert via Decimal! Always expand Octal -> 3-bit Binary -> regroup into 4-bit nibbles -> Hexadecimal.',
          'BCD (Binary Coded Decimal, 8421 code) encodes each decimal digit 0–9 separately in 4 bits (1010–1111 are invalid BCD codes). ASCII uses 7 bits (128 chars: A=65, a=97, 0=48); Unicode UTF-8 supports global scripts.',
        ],
        workedExamples: [
          {
            problem: 'Convert (45.625)₁₀ to Binary.',
            solution: 'Integer 45: 45/2=22 R1, 22/2=11 R0, 11/2=5 R1, 5/2=2 R1, 2/2=1 R0, 1/2=0 R1 -> (101101)₂. Fraction .625: 0.625×2=1.25 (1), 0.25×2=0.50 (0), 0.50×2=1.00 (1) -> (.101)₂. Result = (101101.101)₂.',
          },
          {
            problem: 'Convert Octal (572)₈ to Hexadecimal.',
            solution: '5=101, 7=111, 2=010 -> Binary 101111010 -> Pad left to 12 bits: 0001 0111 1010 -> 1, 7, A -> (17A)₁₆.',
          },
        ],
        examTip:
          'Memorize ASCII anchors: "0" = 48, "A" = 65, "a" = 97. Difference between lowercase and uppercase is always +32.',
      },
      {
        id: 'u1-s4',
        title: 'Binary Arithmetic, Complements & Basic Logic Gates',
        summary:
          'Binary addition/subtraction, 1s vs 2s complement signed number representation, overflow rules, and Boolean logic gates.',
        keyPoints: [
          'Binary Addition: 0+0=0, 0+1=1, 1+0=1, 1+1=10 (sum 0, carry 1), 1+1+1=11 (sum 1, carry 1).',
          'Signed Representations for n bits: Sign-Magnitude & 1s Complement range is -(2^(n-1)-1) to +(2^(n-1)-1) and BOTH suffer from two zeros (+0 and -0).',
          '2s Complement (universal computer standard): Range is -2^(n-1) to +(2^(n-1)-1) (for 8-bit: -128 to +127) with a SINGLE unique zero (00000000).',
          'Shortcut for 2s Complement: Copy bits from right to left up to and INCLUDING the first "1", then invert all remaining bits to the left.',
          'Subtraction A - B using 2s Complement: Compute A + (2s comp of B). If final carry-out = 1, discard carry -> answer is positive. If carry-out = 0 -> answer is negative (take 2s complement again to find magnitude).',
          'Universal Logic Gates: NAND and NOR — any Boolean function (AND, OR, NOT, XOR) can be constructed using ONLY NAND gates or ONLY NOR gates.',
          'De Morgan’s Laws: (A · B)’ = A’ + B’ and (A + B)’ = A’ · B’. XOR outputs 1 when inputs DIFFER (A ⊕ B = A’B + AB’); XNOR outputs 1 when inputs are EQUAL.',
        ],
        workedExamples: [
          {
            problem: 'Find the 8-bit 2’s complement representation of -28.',
            solution: '+28 in 8-bit binary = 00011100. 1’s complement = 11100011. Add 1 -> 11100100. (Check via shortcut: copy rightmost "100", flip left "00011" -> "11100" -> 11100100).',
          },
        ],
        examTip:
          'NAND and NOR are the ONLY two Universal Logic Gates. Half Adder has Sum = A ⊕ B and Carry = A · B.',
      },
    ],
  },

  // ==================== UNIT 2: OPERATING SYSTEMS ====================
  {
    unitId: 'unit-2',
    sections: [
      {
        id: 'u2-s1',
        title: 'OS Architecture, Types & System Calls',
        summary:
          'Kernel modes, OS categories (Batch, Multiprogramming, Time-Sharing, RTOS, Distributed), booting, and system calls.',
        keyPoints: [
          'An Operating System is a Resource Manager and Extended Machine acting between user applications and hardware. The Kernel stays resident in RAM running in privileged Kernel Mode (Ring 0), while user apps run in User Mode (Ring 3).',
          'System Calls (e.g. fork(), exec(), open(), read(), write(), wait()) trigger a Software Interrupt (Trap) switching CPU from User Mode to Kernel Mode safely.',
          'Batch OS executes grouped jobs sequentially without user interaction (high turnaround, idle CPU during I/O). Spooling (Simultaneous Peripheral Operations On-Line) buffers slow I/O like printing onto disk.',
          'Multiprogramming OS loads multiple processes in RAM to MAXIMIZE CPU UTILIZATION whenever one waits for I/O.',
          'Time-Sharing (Multitasking) OS assigns short CPU time slices to all active jobs to MINIMIZE RESPONSE TIME for interactive users.',
          'Real-Time OS (RTOS): Hard RTOS (zero deadline misses tolerated — airbags, avionics, pacemakers) vs Soft RTOS (occasional lag tolerable — video streaming, gaming).',
          'Distributed OS links autonomous networked nodes into a single unified system image offering transparency, scalability, and fault tolerance.',
        ],
        examTip:
          'Multiprogramming -> Maximize CPU Utilization. Time-Sharing -> Minimize Response Time. Hard RTOS -> Strict deterministic deadlines.',
      },
      {
        id: 'u2-s2',
        title: 'Process States, PCB, Threads & CPU Scheduling',
        summary:
          'Complete 5-state and 7-state process lifecycles, scheduler tiers, thread sharing rules, and step-by-step CPU scheduling formulas.',
        keyPoints: [
          'Process Lifecycle: New -> Ready -> Running -> Terminated; Running -> Waiting/Blocked (on I/O) -> Ready (on I/O completion). Waiting can NEVER jump directly to Running.',
          'PCB (Process Control Block) stores PID, Process State, Program Counter, CPU Registers, Scheduling Priority, Memory Pointers, and Open File Table. Context Switching saves/loads PCBs (pure overhead).',
          'Three Schedulers: Long-Term (Job) controls degree of multiprogramming (New -> Ready); Short-Term (CPU) picks next Ready process (fastest, milliseconds); Medium-Term handles Swapping (suspend/resume).',
          'Threads (Lightweight Processes): Multiple threads in one process SHARE Code, Data, Heap, and Open Files, but each thread has its OWN private Stack, Registers, and Program Counter.',
          'User-Level Threads (fast switch, OS unaware — 1 blocking call blocks all threads) vs Kernel-Level Threads (OS scheduled, true multicore parallelism, slower switch).',
          'CPU Scheduling Formulas: Turnaround Time (TAT) = Completion Time (CT) - Arrival Time (AT). Waiting Time (WT) = TAT - Burst Time (BT). Response Time = First CPU Start - AT.',
          'Algorithm Comparison: FCFS (non-preemptive, Convoy Effect); SJF/SRTF (provably minimum avg WT, suffers from Starvation); Priority (starvation solved via Aging); Round Robin (preemptive Time Quantum q; no starvation; if q -> ∞ becomes FCFS).',
        ],
        table: {
          headers: ['Algorithm', 'Preemptive?', 'Starvation?', 'Best Feature / Drawback'],
          rows: [
            ['FCFS', 'No', 'No', 'Simple FIFO; suffers from Convoy Effect'],
            ['SJF', 'No', 'Yes', 'Optimal min Avg WT; burst time hard to predict'],
            ['SRTF', 'Yes', 'Yes', 'Preemptive SJF; lowest possible Avg WT'],
            ['Priority', 'Either', 'Yes (Fix: Aging)', 'Urgent jobs prioritized'],
            ['Round Robin', 'Yes (Quantum q)', 'No', 'Best response time; small q = high context switch overhead'],
          ],
        },
        workedExamples: [
          {
            problem: 'P1(AT=0, BT=5), P2(AT=1, BT=3), P3(AT=2, BT=1). Find Average Waiting Time using Non-Preemptive SJF.',
            solution: 'At t=0 only P1 has arrived -> P1 runs 0..5 (CT=5, TAT=5, WT=0). At t=5 both P2(BT=3) & P3(BT=1) are ready -> P3 runs 5..6 (CT=6, TAT=4, WT=3). Then P2 runs 6..9 (CT=9, TAT=8, WT=5). Avg WT = (0 + 3 + 5)/3 = 2.67.',
          },
        ],
        examTip:
          'In Unix/Linux, `n` consecutive calls to `fork()` create `2^n` total processes (`2^n - 1` new child processes).',
      },
      {
        id: 'u2-s3',
        title: 'Process Synchronization & Deadlock Management',
        summary:
          'Critical section requirements, Semaphores & Mutexes, classic sync problems, 4 Coffman deadlock conditions, and Banker’s Algorithm.',
        keyPoints: [
          'Race Condition occurs when concurrent processes access shared state and final outcome depends on execution timing.',
          'Critical Section Solution MUST satisfy 3 rules: (1) Mutual Exclusion (at most 1 process inside CS), (2) Progress (no outside process blocks entry), (3) Bounded Waiting (limit on how long a waiting process is bypassed).',
          'Semaphore (Dijkstra): Integer S accessed only via atomic wait(P) [decrements S; blocks if S <= 0] and signal(V) [increments S; wakes waiting process]. Binary Semaphore (0/1) enforces mutual exclusion; Counting Semaphore manages N identical resource instances.',
          'Classic Synchronization Problems: Producer-Consumer (Bounded Buffer), Readers-Writers, Dining Philosophers (classic deadlock scenario).',
          'Deadlock occurs ONLY when ALL 4 Coffman Conditions hold simultaneously: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, (4) Circular Wait.',
          'Deadlock Strategies: Prevention (structurally break >=1 Coffman condition, e.g., impose linear resource ordering to break Circular Wait), Avoidance (Banker’s Algorithm checks Safe State before allocation), Detection (cycle in Resource Allocation Graph = definite deadlock for single-instance resources), Ignorance (Ostrich Algorithm used in Windows/Linux).',
        ],
        workedExamples: [
          {
            problem: '4 processes each require a maximum of 3 identical printers. What is the minimum number of printers to guarantee NO deadlock?',
            solution: 'Worst-case hold without completing = (3 - 1) × 4 = 8 printers. Adding 1 more guarantees at least one process finishes and releases all its printers -> 8 + 1 = 9 printers.',
          },
        ],
        commonTraps: [
          'A cycle in a Resource Allocation Graph guarantees deadlock ONLY when every resource type has a SINGLE instance. With multi-instance resources, a cycle is necessary but NOT sufficient.',
        ],
        examTip:
          'Minimum Deadlock-Free Resources Formula: R_min = Σ(Max_i - 1) + 1.',
      },
      {
        id: 'u2-s4',
        title: 'Memory Management: Paging, Segmentation & Virtual Memory',
        summary:
          'Logical vs physical addressing, fragmentation analysis, Page Tables, TLB acceleration, Demand Paging, Page Replacement, and Thrashing.',
        keyPoints: [
          'MMU (Memory Management Unit) translates CPU-generated Logical (Virtual) Addresses into Physical RAM Addresses at runtime.',
          'Internal Fragmentation = wasted unused memory INSIDE an allocated fixed block (occurs in Fixed Partitioning & last page of Paging). External Fragmentation = scattered free holes BETWEEN allocations (occurs in Variable Partitioning & Segmentation; fixed by Compaction or Paging).',
          'Paging divides Logical space into fixed Pages and Physical RAM into equal-sized Frames. Logical address splits into [Page Number p | Offset d]. Eliminates External Fragmentation completely.',
          'TLB (Translation Lookaside Buffer) is an associative hardware cache holding recent (Page -> Frame) pairs. On TLB Hit -> 1 RAM access; on TLB Miss -> 2 RAM accesses (Page Table + Data).',
          'Segmentation divides memory into variable-sized logical segments (Code, Stack, Heap) using Segment Table (Base + Limit check).',
          'Virtual Memory uses Demand Paging (load pages from disk only on first reference). Missing page triggers a Page Fault trap -> OS fetches page from disk -> restarts instruction.',
          'Page Replacement Policies: FIFO (replaces oldest loaded page; suffers from Belady’s Anomaly where MORE frames cause MORE faults!), Optimal/OPT (replaces page unused longest in future — theoretical minimum), LRU (replaces least recently used — never has Belady’s anomaly).',
          'Thrashing happens when active processes lack enough frames for their Working Set, causing continuous page faults and collapsing CPU utilization.',
        ],
        workedExamples: [
          {
            problem: 'Logical Address Space = 4 GB, Page Size = 4 KB, Physical RAM = 1 GB. Find Page Number bits, Offset bits, and Frame Number bits.',
            solution: 'Page Size = 4 KB = 2^12 -> Offset d = 12 bits. Logical space = 4 GB = 2^32 -> Page bits p = 32 - 12 = 20 bits. Physical RAM = 1 GB = 2^30 -> Frame bits f = 30 - 12 = 18 bits.',
          },
        ],
        examTip:
          'Belady’s Anomaly ONLY occurs in non-stack algorithms like FIFO — NEVER in LRU or Optimal!',
      },
    ],
  },

  // ==================== UNIT 3: DATA STRUCTURES & ALGORITHMS ====================
  {
    unitId: 'unit-3',
    sections: [
      {
        id: 'u3-s1',
        title: 'Arrays, Linked Lists, Stacks & Queues',
        summary:
          'Memory representation, address formulas, LIFO/FIFO operations, expression evaluation, and circular/priority queue variants.',
        keyPoints: [
          'Arrays occupy contiguous RAM: Element address in 1D array = Base + (i - lower_bound) × element_size -> O(1) random access, O(n) middle insert/delete. 2D Row-Major vs Column-Major storage.',
          'Linked Lists store dynamic nodes (Data + Pointer): Singly (1 pointer), Doubly (prev + next — O(1) deletion given node pointer), Circular (tail points to head). O(1) insert/delete at head, O(n) search (no binary search).',
          'Stack (LIFO): Operations push(), pop(), peek() all O(1). Core applications: Function Call Stack & Recursion, Expression Conversion (Infix <-> Postfix/Prefix), Postfix Evaluation, Balanced Brackets, Undo/Redo, Backtracking & DFS.',
          'Infix -> Postfix Precedence (High to Low): () > ^ (Right-to-Left associative) > * / % (Left-to-Right) > + - (Left-to-Right).',
          'Queue (FIFO): enqueue at Rear, dequeue at Front in O(1). Circular Queue solves false-overflow using modulo `(rear + 1) % N == front`.',
          'Deque (Double-Ended Queue) allows insert/delete at both ends; Priority Queue (implemented via Binary Heap) dequeues highest-priority element in O(log n).',
        ],
        workedExamples: [
          {
            problem: 'Convert Infix `A + B * (C - D)` to Postfix.',
            solution: '(C - D) -> CD-. Multiply by B -> BCD-*. Add A -> ABCD-*+.',
          },
          {
            problem: 'Evaluate Postfix `6 2 3 + - 3 8 2 / + *`.',
            solution: '2+3=5 -> 6-5=1. Next: 8/2=4 -> 3+4=7. Finally: 1*7 = 7.',
          },
        ],
        examTip:
          'Minimum queues needed to implement a Stack = 2 (or 1 with rotation). Minimum stacks needed to implement a Queue = 2.',
      },
      {
        id: 'u3-s2',
        title: 'Trees: Binary Trees, BST, AVL, Heaps & Traversals',
        summary:
          'Tree mathematical properties, DFS/BFS traversals, Binary Search Tree invariants, AVL rotations, and Binary Heap indexing.',
        keyPoints: [
          'Tree with N nodes ALWAYS has exactly N - 1 edges and a unique path between any two nodes.',
          'Binary Tree Formulas (root at level 0, height h): Max nodes at level L = 2^L; Max total nodes = 2^(h+1) - 1; Min height for N nodes = ⌊log₂ N⌋; In a Full/Strict Binary Tree (0 or 2 children), Leaf nodes L = Internal nodes I + 1.',
          'Traversals: Preorder (Root-Left-Right -> Prefix), Inorder (Left-Root-Right -> Infix; SORTED in BST), Postorder (Left-Right-Root -> Postfix, deleting tree), Level-Order (BFS using Queue).',
          'Unique Tree Reconstruction requires Inorder + (Preorder OR Postorder). Preorder + Postorder alone CANNOT uniquely reconstruct a general binary tree.',
          'BST (Binary Search Tree): Left < Root < Right. Average search/insert/delete = O(log n), Worst (skewed chain) = O(n).',
          'AVL Tree: Self-balancing BST keeping Balance Factor = height(L) - height(R) in {-1, 0, +1} via LL, RR, LR, RL rotations -> guaranteed O(log n) worst-case.',
          'Binary Heap: Complete Binary Tree stored in array. For 0-based index i: Left = 2i+1, Right = 2i+2, Parent = ⌊(i-1)/2⌋. Build-Heap takes O(n); Insert/Extract-Max takes O(log n); Heap Sort = O(n log n) in-place, unstable.',
        ],
        table: {
          headers: ['Tree Type', 'Search (Avg)', 'Search (Worst)', 'Key Property'],
          rows: [
            ['BST', 'O(log n)', 'O(n) skewed', 'Inorder traversal yields sorted order'],
            ['AVL Tree', 'O(log n)', 'O(log n)', 'Strict balance factor ∈ {-1, 0, +1}'],
            ['Max-Heap', 'O(n) arbitrary', 'O(1) get-max', 'Parent >= Children; Priority Queue'],
            ['B+ Tree', 'O(log n)', 'O(log n)', 'Disk-optimized DB indexing; linked leaves'],
          ],
        },
        examTip:
          'You MUST have Inorder + either Preorder or Postorder to uniquely build a Binary Tree!',
      },
      {
        id: 'u3-s3',
        title: 'Graphs & Hash Tables',
        summary:
          'Graph representations, BFS/DFS traversals, Shortest Path & Minimum Spanning Trees, and Hash collision resolution.',
        keyPoints: [
          'Graph G = (V, E): Max edges in simple undirected graph = V(V-1)/2; in directed graph = V(V-1). Handshaking Lemma: Sum of degrees of all vertices = 2|E|.',
          'Representations: Adjacency Matrix takes O(V²) space and O(1) edge check (best for dense graphs). Adjacency List takes O(V + E) space (best for sparse graphs).',
          'BFS (Queue): Time O(V + E); finds Shortest Path in UNWEIGHTED graphs and checks bipartiteness.',
          'DFS (Stack / Recursion): Time O(V + E); used for Cycle Detection, Topological Sorting (DAGs), and Strongly Connected Components.',
          'Minimum Spanning Tree (MST — connects all V vertices with V-1 edges & min total weight): Prim’s Algorithm (Greedy, grows tree from vertex) & Kruskal’s Algorithm (Greedy, sorts edges + Union-Find).',
          'Shortest Path: Dijkstra’s Algorithm (Greedy, non-negative weights only); Bellman-Ford (handles negative weights, detects negative cycles); Floyd-Warshall (All-Pairs Shortest Path, O(V³)).',
          'Hash Tables map keys via h(k) = k mod m -> Average O(1), Worst O(n). Load Factor α = n / m. Collision Resolution: Separate Chaining (linked list per slot) vs Open Addressing (Linear Probing -> primary clustering; Quadratic Probing -> secondary clustering; Double Hashing -> best open addressing).',
        ],
        examTip:
          'Dijkstra FAILS on negative edge weights (use Bellman-Ford instead). Prim’s & Kruskal’s are BOTH Greedy MST algorithms.',
      },
      {
        id: 'u3-s4',
        title: 'Searching, Sorting & Asymptotic Complexity (Big-O)',
        summary:
          'Master comparison of all sorting/searching algorithms, Divide & Conquer recurrences, stability, and in-place behavior.',
        keyPoints: [
          'Asymptotic Notations: Big-O (Upper bound / worst case), Big-Omega Ω (Lower bound / best case), Big-Theta Θ (Tight bound).',
          'Complexity Hierarchy: O(1) < O(log n) < O(√n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2^n) < O(n!).',
          'Binary Search: Works ONLY on sorted random-access arrays; T(n) = T(n/2) + O(1) = O(log n). Max comparisons for n elements = ⌊log₂ n⌋ + 1.',
          'Quick Sort: Divide & Conquer via partition(); Avg O(n log n), Worst O(n²) when sorted/reverse-sorted with first/last pivot; Space O(log n) recursion stack; In-place; UNSTABLE.',
          'Merge Sort: Divide & Conquer; T(n) = 2T(n/2) + O(n) = O(n log n) in ALL cases; Space O(n); STABLE; ideal for Linked Lists & External Sorting.',
          'Bubble Sort: Swaps adjacent pairs; Worst/Avg O(n²), Best O(n) with swap flag; STABLE, In-place. Insertion Sort: Best O(n) on nearly sorted data; STABLE. Selection Sort: Always O(n²), UNSTABLE, minimum number of swaps O(n).',
          'Comparison-based sorting lower bound is Ω(n log n). Non-comparison linear sorts (Counting Sort, Radix Sort, Bucket Sort) run in O(n + k) under range constraints.',
        ],
        table: {
          headers: ['Algorithm', 'Best', 'Average', 'Worst', 'Extra Space', 'Stable?'],
          rows: [
            ['Bubble Sort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'],
            ['Insertion Sort', 'O(n)', 'O(n²)', 'O(n²)', 'O(1)', 'Yes'],
            ['Selection Sort', 'O(n²)', 'O(n²)', 'O(n²)', 'O(1)', 'No'],
            ['Merge Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
            ['Quick Sort', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'No'],
            ['Heap Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'No'],
          ],
        },
        examTip:
          'Selection Sort uses minimum swaps (at most n-1). Insertion Sort is fastest for tiny or nearly-sorted arrays.',
      },
    ],
  },

  // ==================== UNIT 4: DBMS ====================
  {
    unitId: 'unit-4',
    sections: [
      {
        id: 'u4-s1',
        title: 'DBMS Architecture, ER Modeling, Keys & Integrity Rules',
        summary:
          'ANSI/SPARC 3-level architecture, data independence, ER diagram notation, key hierarchy, and relational integrity constraints.',
        keyPoints: [
          'ANSI/SPARC 3-Schema Architecture: External Level (User Views) -> Conceptual Level (Logical tables & constraints) -> Internal Level (Physical storage & indexes).',
          'Data Independence: Logical Data Independence (change conceptual schema without changing user views — harder); Physical Data Independence (change storage/indexes without changing conceptual schema).',
          'Relational Terminology: Table = Relation, Row = Tuple, Column = Attribute, Number of Columns = Degree, Number of Rows = Cardinality, Allowed Values = Domain.',
          'ER Diagram Symbols: Entity (Rectangle), Weak Entity (Double Rectangle — needs identifying owner & Double Diamond relationship), Attribute (Oval), Key Attribute (Underlined), Multivalued (Double Oval), Derived (Dashed Oval), Relationship (Diamond: 1:1, 1:N, M:N).',
          'Key Hierarchy: Super Key (any unique set) -> Candidate Key (minimal super key) -> Primary Key (chosen candidate key: UNIQUE + NOT NULL) -> Alternate Key (unchosen candidate keys) -> Foreign Key (references PK of parent table; permits NULLs & duplicates).',
          'Integrity Constraints: Domain Constraint (valid type/range), Entity Integrity (PK cannot be NULL), Referential Integrity (FK must match existing parent PK or be NULL; maintained via ON DELETE CASCADE / SET NULL / RESTRICT).',
        ],
        examTip:
          'Degree = Columns, Cardinality = Rows. M:N relationships ALWAYS convert into a separate junction/bridge table in SQL.',
      },
      {
        id: 'u4-s2',
        title: 'SQL Commands, Clauses, Joins & Relational Algebra',
        summary:
          'Complete SQL command categories, logical query execution order, joins, subqueries, and Relational Algebra operators.',
        keyPoints: [
          'SQL Sub-Languages: DDL (CREATE, ALTER, DROP, TRUNCATE, RENAME), DML (SELECT, INSERT, UPDATE, DELETE), DCL (GRANT, REVOKE), TCL (COMMIT, ROLLBACK, SAVEPOINT).',
          'DELETE vs TRUNCATE vs DROP: DELETE is DML (supports WHERE, logs rows, can ROLLBACK); TRUNCATE is DDL (removes all rows rapidly, resets auto-increment, auto-commits); DROP is DDL (destroys table + data + schema).',
          'Logical Query Evaluation Order: FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.',
          'Aggregates & NULLs: COUNT(*) counts ALL rows including NULLs; COUNT(col), SUM(col), AVG(col) IGNORE NULLs. Never compare NULL with `= NULL` — always use `IS NULL` or `IS NOT NULL`.',
          'LIKE Wildcards: `%` matches 0 or more characters; `_` matches exactly 1 single character.',
          'SQL Joins: INNER JOIN (intersection), LEFT OUTER JOIN (all left + matched right), RIGHT OUTER JOIN (all right + matched left), FULL OUTER JOIN (union of both), SELF JOIN (table joined to itself), CROSS JOIN (Cartesian product).',
          'Relational Algebra (Procedural): Selection σ (filters rows), Projection π (picks columns & auto-removes duplicates), Union ∪, Intersection ∩, Set Difference −, Cartesian Product × (m×n rows, a+b cols), Rename ρ, Natural Join ⋈, Division ÷ ("for all" queries).',
        ],
        codeBlock: {
          label: 'High-Yield SQL Patterns (2nd Highest Salary & GROUP BY/HAVING)',
          code: `-- 1. Find 2nd Highest Salary
SELECT MAX(salary) FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- 2. Departments with more than 3 employees averaging > 50,000
SELECT dept_id, COUNT(*) AS cnt, AVG(salary) AS avg_sal
FROM employees
WHERE status = 'ACTIVE'
GROUP BY dept_id
HAVING COUNT(*) > 3 AND AVG(salary) > 50000
ORDER BY avg_sal DESC;`,
        },
        examTip:
          'Relational Algebra is PROCEDURAL (specifies HOW); Relational Calculus (TRC/DRC) is NON-PROCEDURAL (specifies WHAT).',
      },
      {
        id: 'u4-s3',
        title: 'Functional Dependencies & Normalization (1NF to BCNF)',
        summary:
          'Eliminating insertion, update, and deletion anomalies through Armstrong’s Axioms, lossless decomposition, and 1NF/2NF/3NF/BCNF.',
        keyPoints: [
          'Why Normalize? Unnormalized tables suffer from Data Redundancy and 3 Anomalies: Insertion Anomaly, Update Anomaly, and Deletion Anomaly.',
          'Functional Dependency X -> Y means if two rows agree on X, they MUST agree on Y. Prime Attribute = belongs to at least one Candidate Key; Non-Prime Attribute = belongs to NO Candidate Key.',
          '1NF: Every cell contains a single ATOMIC value (no repeating groups or comma-separated lists).',
          '2NF: In 1NF + ZERO Partial Dependencies (no non-prime attribute depends on a proper subset of a composite Candidate Key). Note: A table with a single-column Candidate Key is automatically in 2NF.',
          '3NF: In 2NF + ZERO Transitive Dependencies (for every non-trivial FD X -> Y, either X is a Super Key OR Y is a Prime Attribute). 3NF ALWAYS guarantees both Lossless-Join and Dependency Preservation.',
          'BCNF (Boyce-Codd NF): Strictest common form — for EVERY non-trivial FD X -> Y, X MUST be a Super Key. Every binary relation R(A,B) is ALWAYS in BCNF. BCNF guarantees Lossless-Join, but may NOT always preserve all dependencies.',
          '4NF eliminates Multivalued Dependencies (X ->> Y); 5NF eliminates Join Dependencies.',
        ],
        workedExamples: [
          {
            problem: 'Check the highest Normal Form of R(A, B, C, D) with Candidate Key AB and FDs: AB -> C, AB -> D, B -> D.',
            solution: 'Because B -> D has a non-prime attribute D depending on only PART (B) of composite key AB, it has a Partial Dependency -> violates 2NF! Highest Normal Form = 1NF.',
          },
          {
            problem: 'Check R(EmpID, DeptID, DeptName) with PK = EmpID and FDs: EmpID -> DeptID, DeptID -> DeptName.',
            solution: 'PK is single-attribute (so automatically 2NF). However, DeptName (non-prime) depends transitively on EmpID via DeptID (non-prime -> non-prime) -> violates 3NF! Highest Normal Form = 2NF.',
          },
        ],
        examTip:
          'BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF. Every BCNF table is automatically in 3NF, 2NF, and 1NF.',
      },
      {
        id: 'u4-s4',
        title: 'Transactions, ACID, Concurrency Control & Crash Recovery',
        summary:
          'Transaction states, serializability, concurrency read/write anomalies, 2PL locking protocols, and WAL/Checkpoint recovery.',
        keyPoints: [
          'Transaction States: Active -> Partially Committed -> Committed (or Active/Partially Committed -> Failed -> Aborted).',
          'ACID Properties: Atomicity (all or nothing — Recovery Mgr), Consistency (preserves DB invariants), Isolation (concurrent executions appear serial — Concurrency Control Mgr), Durability (committed writes survive crash — Recovery Mgr).',
          'Concurrency Anomalies: Dirty Read (W-R: reading uncommitted write), Unrepeatable Read (R-W: reading same row twice gets different value), Lost Update (W-W overwrite), Phantom Read (new rows appear in repeated range query).',
          'Conflict Serializability is tested using a Precedence (Serialization) Graph: draw edge Ti -> Tj for conflicting ops (same data item, >=1 Write). Acyclic graph <=> Conflict Serializable!',
          'Two-Phase Locking (2PL): Growing Phase (only acquire Shared S / Exclusive X locks) -> Shrinking Phase (only release locks). Guarantees Conflict Serializability, but can Deadlock and suffer Cascading Rollbacks.',
          'Strict 2PL holds ALL Exclusive (X) locks until COMMIT/ABORT -> prevents Dirty Reads & Cascading Rollbacks. Timestamp Ordering assigns timestamps to transactions -> Deadlock-Free!',
          'Recovery Methods: Write-Ahead Logging (WAL) writes log record to disk BEFORE updating DB pages. Deferred Update needs REDO only; Immediate Update needs UNDO + REDO. Checkpoints shorten crash recovery scans. Shadow Paging swaps page tables without a log.',
        ],
        examTip:
          'Precedence Graph has NO cycle = Conflict Serializable. Strict 2PL prevents Cascading Rollbacks. Timestamp Ordering is Deadlock-Free.',
      },
    ],
  },

  // ==================== UNIT 5: NETWORKING & INTERNET ====================
  {
    unitId: 'unit-5',
    sections: [
      {
        id: 'u5-s1',
        title: 'Network Types, Topologies, Devices & Media',
        summary:
          'PAN/LAN/MAN/WAN scopes, physical topologies, collision vs broadcast domains of Hubs/Switches/Routers, and transmission media.',
        keyPoints: [
          'Geographic Scope: PAN (~10m, Bluetooth) < LAN (Lab/Building, Ethernet/Wi-Fi, 100Mbps–10Gbps) < MAN (City) < WAN (Global, Internet).',
          'Topologies: Bus (single coax cable, terminator needed), Star (central Switch — dominant in modern labs; single cable break affects only 1 PC), Ring (token passing), Mesh (n(n-1)/2 links — highest reliability & cost), Hybrid.',
          'Hardware Devices & Domains: Repeater & Hub (Layer 1 — amplify/broadcast raw bits, SINGLE collision & broadcast domain); Bridge & Switch (Layer 2 — MAC table filtering, SEPARATE collision domain per port, single broadcast domain); Router (Layer 3 — IP routing table, SEPARATES BOTH collision and broadcast domains); Gateway (All 7 layers — protocol translator).',
          'Transmission Media: Guided (Twisted Pair Cat5e/Cat6 RJ-45 up to 100m, Coaxial, Fiber Optic — immune to EMI, uses Total Internal Reflection of light for long-distance multi-Gbps) vs Unguided (Radio, Microwave, Infrared).',
          'Switching Techniques: Circuit Switching (dedicated physical path — PSTN telephone), Packet Switching (Datagram/Virtual Circuit — Internet, efficient bandwidth sharing).',
        ],
        table: {
          headers: ['Device', 'OSI Layer', 'Address Table', 'Collision Domains', 'Broadcast Domains'],
          rows: [
            ['Hub / Repeater', 'Layer 1', 'None', '1 (Shared)', '1'],
            ['Switch / Bridge', 'Layer 2', 'MAC (48-bit)', '1 per Port', '1 (unless VLAN)'],
            ['Router', 'Layer 3', 'IP Routing Table', '1 per Interface', '1 per Interface'],
            ['Gateway', 'Layers 1–7', 'Protocol Maps', 'Separate', 'Separate'],
          ],
        },
        examTip:
          'Optical Fiber works on Total Internal Reflection (TIR) and is completely immune to Electromagnetic Interference (EMI).',
      },
      {
        id: 'u5-s2',
        title: 'IPv4 Classes, Private IPs, IPv6 & Subnetting Mastery',
        summary:
          '32-bit IPv4 vs 128-bit IPv6 architecture, class boundaries, RFC 1918 private ranges, NAT, and step-by-step CIDR subnetting.',
        keyPoints: [
          'IPv4 = 32 bits (4 dotted-decimal octets 0–255). IPv6 = 128 bits (8 colon-separated 16-bit hex blocks, e.g. 2001:db8::1; supports auto-config SLAAC, built-in IPsec, removes Broadcast in favor of Multicast/Anycast).',
          'IPv4 Classful Ranges (1st Octet): Class A = 1–126 (/8, 255.0.0.0); 127.0.0.0/8 = Loopback (127.0.0.1); Class B = 128–191 (/16, 255.255.0.0); Class C = 192–223 (/24, 255.255.255.0); Class D = 224–239 (Multicast); Class E = 240–255 (Reserved/Experimental).',
          'Private IPv4 Ranges (Non-routable on public Internet; translated via NAT): 10.0.0.0 – 10.255.255.255 (/8), 172.16.0.0 – 172.31.255.255 (/12), 192.168.0.0 – 192.168.255.255 (/16). APIPA (DHCP failure auto-IP) = 169.254.0.0/16.',
          'CIDR Subnetting Formulas: Prefix /n means n network bits and h = (32 - n) host bits. Total IPs in subnet = 2^h. Usable Host IPs = 2^h - 2 (minus Network ID and Broadcast ID).',
          'Block Size (Magic Number) Shortcut: For mask octet M, Block Size = 256 - M. Subnets jump by multiples of Block Size!',
        ],
        workedExamples: [
          {
            problem: 'Given IP 192.168.10.75/26, find Subnet Mask, Network ID, Broadcast ID, and Usable Host Range.',
            solution: '/26 -> 26 ones = 255.255.255.192 (since 11000000₂ = 192). Block size = 256 - 192 = 64. Subnets: .0, .64, .128, .192. Since 75 falls in 64..127 -> Network ID = 192.168.10.64, Broadcast = 192.168.10.127, Usable Range = .65 to .126 (62 usable hosts).',
          },
        ],
        examTip:
          'If a PC shows IP 169.254.x.x (APIPA), it means the client could NOT reach a DHCP server!',
      },
      {
        id: 'u5-s3',
        title: 'OSI 7-Layer Model & TCP/IP Protocol Suite',
        summary:
          'Complete OSI vs TCP/IP mapping, layer PDUs, TCP 3-way handshake, UDP vs TCP, and every high-frequency port number.',
        keyPoints: [
          'OSI 7 Layers (Bottom to Top): 1-Physical (Bits), 2-Data Link (Frames, MAC, CRC, CSMA/CD), 3-Network (Packets, IP, ICMP, ARP, Routing), 4-Transport (Segments, TCP/UDP, Ports, Flow & Congestion Control), 5-Session (Dialog control & Checkpoints), 6-Presentation (Encryption, Compression, ASCII/UTF-8 translation), 7-Application (HTTP, DNS, SMTP, FTP, DHCP).',
          'TCP/IP 4-Layer Model maps OSI as: Network Access (L1+L2), Internet (L3), Transport (L4), Application (L5+L6+L7).',
          'TCP (Connection-Oriented): Uses 3-Way Handshake (SYN -> SYN-ACK -> ACK) to connect and 4-Way Handshake (FIN/ACK) to close; guarantees ordered, error-free delivery via Sliding Window & Retransmissions.',
          'UDP (Connectionless): 8-byte minimal header (vs TCP’s 20-byte header); zero handshake, fast, ideal for DNS queries, DHCP, VoIP, live streaming, and SNMP.',
          'DHCP DORA Process (UDP 67/68): Discover (Client Broadcast) -> Offer (Server) -> Request (Client) -> Acknowledge (Server).',
          'Essential Protocols & Ports: FTP (20 Data / 21 Control), SSH (22), Telnet (23), SMTP (25 — Send Mail), DNS (53), DHCP (67/68), HTTP (80), POP3 (110 — Download & Delete Mail), IMAP (143 — Sync Mail on Server), HTTPS (443).',
        ],
        table: {
          headers: ['Feature', 'TCP', 'UDP'],
          rows: [
            ['Connection', 'Connection-Oriented (3-way)', 'Connectionless'],
            ['Reliability', 'Guaranteed (ACK + Retransmit)', 'Best-Effort (No ACK)'],
            ['Header Size', '20 – 60 bytes', '8 bytes (Fixed)'],
            ['Use Cases', 'HTTP, HTTPS, FTP, SMTP, SSH', 'DNS, DHCP, VoIP, Video, Gaming'],
          ],
        },
        examTip:
          'ARP = IP to MAC. RARP = MAC to IP. ICMP = ping & tracert error/diagnostic messages.',
      },
      {
        id: 'u5-s4',
        title: 'Wireless Networks: Wi-Fi, Bluetooth & 4G/5G Cellular',
        summary:
          'IEEE 802.11 Wi-Fi generations and security protocols, Bluetooth PAN, and 4G LTE vs 5G architecture.',
        keyPoints: [
          'Wi-Fi (IEEE 802.11): Uses CSMA/CA (Collision Avoidance — wired Ethernet 802.3 uses CSMA/CD Collision Detection).',
          'Wi-Fi Standards: 802.11b/g (2.4 GHz), 802.11n (Wi-Fi 4 — dual band MIMO), 802.11ac (Wi-Fi 5 — 5 GHz, MU-MIMO), 802.11ax (Wi-Fi 6 — OFDMA, dense labs/campuses).',
          '2.4 GHz vs 5 GHz: 2.4 GHz travels farther through walls (slower, crowded); 5 GHz delivers higher speed with less interference (shorter range).',
          'Wi-Fi Encryption Evolution: WEP (RC4, easily cracked) < WPA (TKIP) < WPA2 (AES-CCMP) < WPA3 (SAE handshake, forward secrecy, strongest).',
          'Bluetooth (IEEE 802.15.1): Short-range PAN (~10 m), 2.4 GHz ISM band using FHSS (Frequency Hopping Spread Spectrum); BLE (Bluetooth Low Energy) powers wearables/IoT.',
          'Cellular Evolution: 1G (Analog voice) -> 2G (GSM digital + SMS) -> 3G (Mobile data/UMTS) -> 4G LTE (All-IP, OFDMA, VoLTE, ~30–50 ms latency) -> 5G (Sub-6 + mmWave, up to 10–20 Gbps, ~1 ms ultra-low latency URLLC, Network Slicing, Massive IoT).',
        ],
        examTip:
          'Wired Ethernet (802.3) = CSMA/CD. Wireless Wi-Fi (802.11) = CSMA/CA. Bluetooth = IEEE 802.15.1.',
      },
    ],
  },
];

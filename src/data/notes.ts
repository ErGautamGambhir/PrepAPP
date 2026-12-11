// import { UnitNotes } from '../types/exam';

// export const UNIT_NOTES: UnitNotes[] = [
//   {
//     unitId: 'unit-1',
//     sections: [
//       {
//         id: 'u1-s1',
//         title: 'Computer Hardware: CPU, Memory Hierarchy & Storage',
//         summary:
//           'Core physical architecture of a computer system: CPU sub-units, primary vs secondary memory, and input/output peripherals.',
//         keyPoints: [
//           'CPU has three core blocks: ALU (arithmetic & logical ops), Control Unit (fetches/decodes instructions & generates control signals), and Registers (fastest on-chip storage: PC, IR, MAR, MDR, Accumulator).',
//           'Instruction Cycle: Fetch (from RAM via PC) -> Decode (in IR) -> Execute (in ALU) -> Store.',
//           'Memory Hierarchy (Fastest/Costliest to Slowest/Cheapest): Registers -> Cache (L1/L2/L3) -> Main Memory (RAM) -> Secondary Storage (SSD/HDD).',
//           'SRAM (Static RAM) uses flip-flops, needs no periodic refresh, is faster and expensive -> used in CPU Cache.',
//           'DRAM (Dynamic RAM) uses capacitors + transistors, requires periodic refreshing, is denser and cheaper -> used for Main Memory (DDR4/DDR5).',
//           'ROM is non-volatile firmware storage: PROM (one-time programmable), EPROM (erased via UV light), EEPROM (erased electrically; foundation of Flash memory).',
//           'HDD uses spinning magnetic platters & mechanical read/write heads; SSD uses NAND Flash with zero moving parts (NVMe M.2 is much faster than SATA).',
//           'Input devices: Keyboard, Mouse, Scanner, MICR (bank cheques), OMR (MCQ answer sheets), OCR (image to text), Barcode Reader. Output devices: Monitor, Printer, Plotter (CAD blueprints), Projector. Dual I/O: Touchscreen, Modem, NIC.',
//         ],
//         table: {
//           headers: ['Memory Type', 'Volatility', 'Speed', 'Typical Use'],
//           rows: [
//             ['CPU Registers', 'Volatile', 'Fastest (~0.3 ns)', 'Active operands, PC, IR'],
//             ['Cache (SRAM)', 'Volatile', 'Very Fast (1–10 ns)', 'Bridge CPU-RAM speed gap'],
//             ['Main RAM (DRAM)', 'Volatile', 'Fast (50–100 ns)', 'Running OS & active apps'],
//             ['ROM / EEPROM', 'Non-Volatile', 'Moderate', 'BIOS / UEFI firmware & POST'],
//             ['SSD (NVMe/SATA)', 'Non-Volatile', 'High Storage Speed', 'OS boot drive & fast apps'],
//             ['HDD (Magnetic)', 'Non-Volatile', 'Slowest (ms)', 'Bulk archival storage'],
//           ],
//         },
//         examTip:
//           'Exam Favorite: SRAM = Cache (no refresh needed); DRAM = Main RAM (needs refresh); EPROM = UV light erase; Program Counter (PC) always holds the address of the NEXT instruction.',
//       },
//       {
//         id: 'u1-s2',
//         title: 'Number Systems, Conversions & Binary Arithmetic',
//         summary:
//           'Positional base systems (Binary, Octal, Decimal, Hexadecimal), fast grouping conversions, and signed binary arithmetic using complements.',
//         keyPoints: [
//           'Radix / Base values: Binary = 2 (0–1), Octal = 8 (0–7), Decimal = 10 (0–9), Hexadecimal = 16 (0–9, A=10, B=11, C=12, D=13, E=14, F=15).',
//           'Decimal to Base-r: Repeatedly divide the integer part by r and read remainders bottom-to-top. Multiply fractional part by r and read integer parts top-to-bottom.',
//           'Fast Grouping Shortcut: 1 Octal digit = exactly 3 binary bits (2^3 = 8); 1 Hex digit = exactly 4 binary bits (2^4 = 16). To convert Octal <-> Hex, always pass through Binary.',
//           '1s Complement: Invert every bit (0 -> 1, 1 -> 0).',
//           '2s Complement: 1s Complement + 1 (or keep all bits up to and including the rightmost 1 unchanged, then flip all bits to its left). Computers store negative integers in 2s complement.',
//           'Range of n-bit signed 2s complement numbers: -2^(n-1) to +(2^(n-1) - 1). For 8-bit: -128 to +127.',
//           'Binary Subtraction (A - B via 2s complement): Compute A + (2s complement of B). If final carry-out = 1, discard carry (positive result). If carry-out = 0, result is negative in 2s complement.',
//         ],
//         table: {
//           headers: ['Decimal', '4-bit Binary', 'Octal', 'Hexadecimal'],
//           rows: [
//             ['0 – 7', '0000 – 0111', '0 – 7', '0 – 7'],
//             ['8', '1000', '10', '8'],
//             ['10', '1010', '12', 'A'],
//             ['12', '1100', '14', 'C'],
//             ['15', '1111', '17', 'F'],
//           ],
//         },
//         examTip:
//           'Watch out for 2s complement range: 8-bit signed 2s complement covers -128 to +127 (only ONE representation of zero, unlike 1s complement which has +0 and -0).',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-2',
//     sections: [
//       {
//         id: 'u2-s1',
//         title: 'Types of Operating Systems',
//         summary:
//           'How different OS architectures optimize CPU utilization, interactive response time, hard deadlines, or distributed nodes.',
//         keyPoints: [
//           'Batch OS: Groups similar jobs into batches and runs them sequentially without direct user interaction (e.g., payroll). Suffers from CPU idle time during I/O.',
//           'Multiprogramming OS: Holds multiple jobs in RAM simultaneously; when one waits for I/O, CPU switches to another -> maximizes CPU utilization.',
//           'Time-Sharing / Multitasking OS: Rapidly switches CPU among jobs using a time slice -> minimizes user response time.',
//           'Real-Time OS (RTOS): Strict timing constraints. Hard RTOS cannot miss a single deadline (airbags, pacemakers, avionics). Soft RTOS tolerates rare deadline misses (live video streaming).',
//           'Distributed OS: Manages multiple independent networked machines as a single transparent system for resource sharing and fault tolerance.',
//         ],
//         examTip:
//           'Primary goal of Multiprogramming = Maximize CPU utilization. Primary goal of Time-Sharing = Minimize response time.',
//       },
//       {
//         id: 'u2-s2',
//         title: 'Process Management, Scheduling, Threads & Deadlocks',
//         summary:
//           'Process states, PCB, CPU scheduling formulas, threads vs processes, synchronization primitives, and Coffman deadlock conditions.',
//         keyPoints: [
//           '5 Process States: New -> Ready -> Running -> Terminated (plus Running -> Waiting/Blocked -> Ready for I/O). PCB stores PID, state, PC, registers, memory limits, and open files.',
//           'Schedulers: Long-Term (Job) controls degree of multiprogramming; Short-Term (CPU) selects next Ready process to run; Medium-Term swaps processes between RAM and disk.',
//           'Key Formulas: Turnaround Time (TAT) = Completion Time - Arrival Time. Waiting Time (WT) = TAT - Burst Time.',
//           'FCFS: Non-preemptive FIFO; suffers from Convoy Effect. SJF/SRTF: Optimal minimum average waiting time, can cause starvation of long jobs. Priority: Starvation solved via Aging. Round Robin: Preemptive fixed Time Quantum (q); best for time-sharing.',
//           'Threads share Code, Data, Heap, and Open Files within a process, but each thread has its own private Stack, Registers, and Program Counter (PC).',
//           'Synchronization: Critical section solution needs Mutual Exclusion, Progress, and Bounded Waiting. Semaphores use atomic wait(P) and signal(V); binary semaphore (0/1) acts like a Mutex.',
//           'Deadlock requires ALL 4 Coffman Conditions simultaneously: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, (4) Circular Wait.',
//           'Deadlock Handling: Prevention breaks >=1 condition; Avoidance uses Banker’s Algorithm to guarantee Safe State; Detection checks cycles in Resource Allocation Graph.',
//         ],
//         table: {
//           headers: ['Algorithm', 'Preemptive?', 'Starvation?', 'Key Trait'],
//           rows: [
//             ['FCFS', 'No', 'No', 'Simple queue; Convoy Effect'],
//             ['SJF / SRTF', 'No / Yes', 'Yes', 'Minimum average waiting time'],
//             ['Priority', 'Optional', 'Yes (fix: Aging)', 'Urgent tasks run first'],
//             ['Round Robin', 'Yes (Quantum q)', 'No', 'Fair response time; time-sharing'],
//           ],
//         },
//         examTip:
//           'If Round Robin time quantum q becomes very large, it degenerates into FCFS. Always remember each thread has its own STACK and PC!',
//       },
//       {
//         id: 'u2-s3',
//         title: 'Memory Management: Paging & Virtual Memory',
//         summary:
//           'Non-contiguous memory allocation, page tables, TLB caching, demand paging, page replacement policies, and thrashing.',
//         keyPoints: [
//           'Internal Fragmentation = wasted space inside an allocated block (occurs in Paging & fixed partitions). External Fragmentation = scattered free holes outside allocated blocks (occurs in Segmentation & variable partitions).',
//           'Paging divides logical address space into fixed-size Pages and physical RAM into same-size Frames, mapped by a Page Table. Eliminates external fragmentation.',
//           'TLB (Translation Lookaside Buffer) is a fast associative hardware cache storing recent page-to-frame translations to speed up Effective Access Time (EAT).',
//           'Virtual Memory allows running programs larger than physical RAM via Demand Paging (pages loaded only when referenced).',
//           'Page Fault occurs when a referenced page is not present in RAM and must be fetched from secondary storage.',
//           'Page Replacement: FIFO (oldest page; suffers from Belady’s Anomaly where more frames can cause MORE page faults), Optimal (longest unused in future), LRU (least recently used; stack algorithm, no Belady’s anomaly).',
//           'Thrashing: High degree of multiprogramming causes excessive page faults where the CPU spends more time swapping pages than executing instructions.',
//         ],
//         examTip:
//           'Belady’s Anomaly happens in FIFO page replacement, NEVER in LRU or Optimal.',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-3',
//     sections: [
//       {
//         id: 'u3-s1',
//         title: 'Linear & Non-Linear Data Structures',
//         summary:
//           'Core memory layouts, operations, properties, and real-world applications of arrays, linked lists, stacks, queues, trees, graphs, and hash tables.',
//         keyPoints: [
//           'Arrays: Contiguous memory, O(1) indexed access, O(n) insertion/deletion in middle.',
//           'Linked Lists (Singly, Doubly, Circular): Non-contiguous dynamic nodes; O(1) insert/delete at known pointer, O(n) search; extra pointer overhead.',
//           'Stack (LIFO): push/pop/peek in O(1). Used for Recursion/Call Stack, Undo/Redo, Balanced Parentheses, Infix-to-Postfix conversion, and DFS.',
//           'Queue (FIFO): enqueue (rear) / dequeue (front) in O(1). Variants: Circular Queue (avoids wasted space), Priority Queue (Heap), Deque. Used for CPU RR Scheduling, Printer Spooling, and BFS.',
//           'Binary Tree: Max 2 children per node. Max nodes at level L (root=0) is 2^L; max total nodes for height h is 2^(h+1) - 1. Tree with N nodes always has N - 1 edges.',
//           'BST (Binary Search Tree): Left < Root < Right. Inorder traversal ALWAYS yields sorted ascending order. AVL Tree is a height-balanced BST (balance factor in {-1, 0, +1}).',
//           'Graph: Vertices V & Edges E. Represented via Adjacency Matrix O(V^2) or Adjacency List O(V+E). BFS uses Queue (shortest path in unweighted graph); DFS uses Stack/Recursion.',
//           'Hash Table: Maps key -> index via hash function; average O(1) lookup, worst O(n). Collisions resolved via Separate Chaining (linked lists) or Open Addressing (Linear/Quadratic Probing, Double Hashing).',
//         ],
//         table: {
//           headers: ['Tree Traversal', 'Visit Order', 'Primary Use Case'],
//           rows: [
//             ['Preorder', 'Root -> Left -> Right', 'Prefix notation, copying a tree'],
//             ['Inorder', 'Left -> Root -> Right', 'Infix notation, Sorted output in BST'],
//             ['Postorder', 'Left -> Right -> Root', 'Postfix notation, safely deleting a tree'],
//           ],
//         },
//         examTip:
//           'BFS = Queue (Level-order). DFS = Stack. BST Inorder = Sorted array. Minimum edges in a connected graph of N vertices = N - 1 (a Spanning Tree).',
//       },
//       {
//         id: 'u3-s2',
//         title: 'Searching, Sorting & Big-O Complexity',
//         summary:
//           'Asymptotic growth rates, Divide & Conquer sorting algorithms, stability, and space-time trade-offs.',
//         keyPoints: [
//           'Big-O Growth Order (Fastest to Slowest): O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!).',
//           'Big-O = Upper bound (worst case); Omega (Ω) = Lower bound (best case); Theta (Θ) = Tight bound.',
//           'Linear Search works on any array in O(n). Binary Search requires a SORTED array and divides search space in half each step -> O(log n).',
//           'Quick Sort: Divide & Conquer, pivot partitioning, average O(n log n), worst O(n^2) (already sorted input with bad pivot), In-place, Unstable.',
//           'Merge Sort: Divide & Conquer, ALWAYS O(n log n) in best/avg/worst cases, Stable, requires O(n) auxiliary space.',
//           'Bubble Sort: Repeatedly swaps adjacent out-of-order elements; worst/avg O(n^2), best O(n) with early-exit swap flag, Stable, In-place.',
//         ],
//         table: {
//           headers: ['Algorithm', 'Best', 'Average', 'Worst', 'Space', 'Stable?'],
//           rows: [
//             ['Linear Search', 'O(1)', 'O(n)', 'O(n)', 'O(1)', 'N/A'],
//             ['Binary Search', 'O(1)', 'O(log n)', 'O(log n)', 'O(1)', 'N/A'],
//             ['Bubble Sort', 'O(n)', 'O(n^2)', 'O(n^2)', 'O(1)', 'Yes'],
//             ['Merge Sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'Yes'],
//             ['Quick Sort', 'O(n log n)', 'O(n log n)', 'O(n^2)', 'O(log n)', 'No'],
//             ['Insertion Sort', 'O(n)', 'O(n^2)', 'O(n^2)', 'O(1)', 'Yes'],
//           ],
//         },
//         examTip:
//           'Merge Sort guarantees O(n log n) worst-case and is stable, whereas Quick Sort is faster in practice in-place but degrades to O(n^2) in worst case.',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-4',
//     sections: [
//       {
//         id: 'u4-s1',
//         title: 'SQL Commands, Clauses, Joins & Relational Algebra',
//         summary:
//           'Categorization of SQL statements, query evaluation order, relational joins, and procedural relational algebra operators.',
//         keyPoints: [
//           'DDL (Schema): CREATE, ALTER, DROP, TRUNCATE, RENAME (auto-committed).',
//           'DML (Data rows): SELECT, INSERT, UPDATE, DELETE.',
//           'DCL (Access): GRANT, REVOKE. TCL (Transactions): COMMIT, ROLLBACK, SAVEPOINT.',
//           'DELETE vs TRUNCATE vs DROP: DELETE (DML, supports WHERE, can rollback); TRUNCATE (DDL, removes all rows fast, no rollback); DROP (DDL, destroys table structure + data).',
//           'WHERE filters individual rows BEFORE grouping; HAVING filters grouped results AFTER GROUP BY (works with COUNT, SUM, AVG, MIN, MAX).',
//           'Relational Algebra Operators: Selection σ (rows), Projection π (columns, removes duplicates), Union ∪, Set Difference −, Cartesian Product ×, Rename ρ, Natural Join ⋈.',
//         ],
//         codeBlock: {
//           label: 'SQL Clause Execution Order & Example',
//           code: `-- Logical Execution Order: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY
// SELECT dept, COUNT(*) AS emp_count, AVG(salary) AS avg_sal
// FROM employees
// WHERE status = 'ACTIVE'
// GROUP BY dept
// HAVING COUNT(*) >= 5
// ORDER BY avg_sal DESC;`,
//         },
//         examTip:
//           'In Relational Algebra, Selection (σ) acts like SQL WHERE (horizontal filtering), and Projection (π) acts like SQL SELECT DISTINCT (vertical filtering).',
//       },
//       {
//         id: 'u4-s2',
//         title: 'ER Model, Keys, Integrity Constraints & Normalization',
//         summary:
//           'Database schema architecture, candidate/primary/foreign keys, integrity rules, and normal forms from 1NF through BCNF.',
//         keyPoints: [
//           '3-Schema Architecture: External (Views) -> Conceptual (Logical Schema) -> Internal (Physical Disk). Enables Logical & Physical Data Independence.',
//           'Keys: Super Key (any unique identifier set) -> Candidate Key (minimal super key) -> Primary Key (chosen candidate key: UNIQUE + NOT NULL) -> Foreign Key (references PK of another table; allows NULL & duplicates).',
//           'Integrity Constraints: Entity Integrity (Primary Key cannot be NULL); Referential Integrity (Foreign Key must match an existing parent PK or be NULL).',
//           '1NF: Atomic (indivisible) values only; no repeating groups or multivalued columns.',
//           '2NF: In 1NF + No Partial Dependency (non-prime attribute cannot depend on only part of a composite candidate key).',
//           '3NF: In 2NF + No Transitive Dependency (non-prime attribute cannot depend on another non-prime attribute).',
//           'BCNF (Boyce-Codd NF): Stricter than 3NF; for EVERY non-trivial functional dependency X -> Y, the determinant X MUST be a Super Key.',
//         ],
//         table: {
//           headers: ['Normal Form', 'Eliminates', 'Formal Condition'],
//           rows: [
//             ['1NF', 'Multivalued / nested attributes', 'All column values are atomic'],
//             ['2NF', 'Partial dependency', '1NF + full dependency on whole candidate key'],
//             ['3NF', 'Transitive dependency', '2NF + in X -> Y, X is super key OR Y is prime'],
//             ['BCNF', 'Anomalies from overlapping keys', 'For every non-trivial X -> Y, X is a super key'],
//           ],
//         },
//         examTip:
//           'Every binary relation (2 attributes) is ALWAYS in BCNF. Entity Integrity = PK cannot be NULL.',
//       },
//       {
//         id: 'u4-s3',
//         title: 'Transactions, ACID, Concurrency & Recovery',
//         summary:
//           'Guaranteeing reliable multi-user database operations using ACID properties, locking protocols, and log-based recovery.',
//         keyPoints: [
//           'ACID: Atomicity (all or nothing), Consistency (valid state transitions), Isolation (concurrent transactions appear serial), Durability (committed data survives crashes).',
//           'Concurrency Anomalies: Dirty Read (reading uncommitted change), Lost Update, Unrepeatable Read, Phantom Read.',
//           '2PL (Two-Phase Locking): Growing Phase (acquire Shared/Exclusive locks) followed by Shrinking Phase (release locks). Guarantees Conflict Serializability, though deadlocks remain possible.',
//           'Strict 2PL holds all Exclusive (X) locks until COMMIT/ABORT -> prevents Dirty Reads and Cascading Rollbacks.',
//           'Log-Based Recovery (Write-Ahead Logging / WAL): Log entry written to stable disk BEFORE modifying DB pages. Deferred update requires only REDO; Immediate update requires UNDO + REDO.',
//           'Checkpoints flush dirty buffers periodically so crash recovery scans only log entries after the last checkpoint.',
//         ],
//         examTip:
//           'Atomicity & Durability are handled by the Recovery Manager; Isolation is handled by the Concurrency Control Manager.',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-5',
//     sections: [
//       {
//         id: 'u5-s1',
//         title: 'Network Types, Devices, IPv4/IPv6 & Subnetting',
//         summary:
//           'LAN/MAN/WAN topologies, OSI-layer mapping of hardware devices, IPv4 classes, private ranges, and CIDR host calculations.',
//         keyPoints: [
//           'Scope: PAN (Bluetooth, ~10m) < LAN (Lab/Building, Ethernet) < MAN (City) < WAN (Countries/Internet).',
//           'Hardware Devices: Hub & Repeater = Layer 1 (Physical, single collision domain); Switch & Bridge = Layer 2 (Data Link, forwards via 48-bit MAC, separates collision domains); Router = Layer 3 (Network, forwards via IP, separates broadcast domains); Gateway = All Layers.',
//           'IPv4 is 32-bit (4 dotted-decimal octets, ~4.3B addresses). IPv6 is 128-bit (8 colon-separated hex groups, built-in IPsec, no broadcast).',
//           'IPv4 Classes: Class A (1–126, /8), Loopback (127.0.0.1), Class B (128–191, /16), Class C (192–223, /24), Class D (224–239 Multicast), Class E (240–255 Experimental).',
//           'Private IPv4 Ranges (RFC 1918): 10.0.0.0/8, 172.16.0.0–172.31.255.255 (/12), and 192.168.0.0/16.',
//           'CIDR Subnetting Formula: Given /n, host bits h = 32 - n. Usable Hosts = 2^h - 2 (minus Network ID & Broadcast ID). Example: /26 -> h=6 -> 62 usable hosts, mask 255.255.255.192.',
//         ],
//         table: {
//           headers: ['Device', 'OSI Layer', 'Address Used', 'Broadcast Domain?'],
//           rows: [
//             ['Hub / Repeater', 'Layer 1 (Physical)', 'None (Raw bits)', 'Single'],
//             ['Switch / Bridge', 'Layer 2 (Data Link)', 'MAC (48-bit)', 'Single (Splits collision)'],
//             ['Router', 'Layer 3 (Network)', 'IP (32/128-bit)', 'Separates Broadcasts'],
//             ['Gateway', 'Layers 1 – 7', 'Protocol Translation', 'Connects dissimilar nets'],
//           ],
//         },
//         examTip:
//           'Always subtract 2 for usable hosts in subnetting (2^(32-n) - 2). 127.0.0.1 is Loopback (not Class A usable host).',
//       },
//       {
//         id: 'u5-s2',
//         title: 'OSI 7-Layer Model, TCP/IP Protocols & Wireless',
//         summary:
//           'Layer-by-layer PDUs and responsibilities, essential port numbers, TCP vs UDP, and Wi-Fi/Bluetooth/4G/5G fundamentals.',
//         keyPoints: [
//           'OSI Layers (1 to 7): Physical (Bits) -> Data Link (Frames, MAC, CRC) -> Network (Packets, IP, Routing) -> Transport (Segments, TCP/UDP, Ports) -> Session (Dialog/Sync) -> Presentation (Encryption, Compression, Translation) -> Application (User Protocols).',
//           'TCP: Connection-oriented (3-way handshake SYN -> SYN-ACK -> ACK), reliable, ordered, flow control. UDP: Connectionless, fast, unreliable (DNS, DHCP, VoIP, Video).',
//           'Must-Know Ports: FTP (20 Data, 21 Control), SSH (22), Telnet (23), SMTP (25), DNS (53), DHCP (67/68 — DORA), HTTP (80), POP3 (110), IMAP (143), HTTPS (443).',
//           'ARP resolves IP -> MAC address. ICMP powers ping and tracert diagnostics.',
//           'Wi-Fi (IEEE 802.11, CSMA/CA): 2.4 GHz (longer range) vs 5 GHz (faster throughput); WPA3 > WPA2 > WEP. Bluetooth = IEEE 802.15.1 (PAN).',
//           '4G LTE (all-IP, VoLTE, ~30–50ms latency) vs 5G (Sub-6 + mmWave, up to 10–20 Gbps, ~1ms ultra-low latency, massive IoT & Network Slicing).',
//         ],
//         table: {
//           headers: ['Protocol', 'Port(s)', 'Transport', 'Primary Function'],
//           rows: [
//             ['FTP', '20 / 21', 'TCP', 'File transfer (Data / Control)'],
//             ['SSH / Telnet', '22 / 23', 'TCP', 'Encrypted vs Plain remote shell'],
//             ['SMTP', '25', 'TCP', 'Sending email'],
//             ['DNS', '53', 'UDP / TCP', 'Domain name to IP resolution'],
//             ['DHCP', '67 / 68', 'UDP', 'Dynamic IP assignment (DORA)'],
//             ['HTTP / HTTPS', '80 / 443', 'TCP', 'Web traffic / Encrypted web'],
//           ],
//         },
//         examTip:
//           'Presentation Layer (Layer 6) handles Encryption & Compression. Transport Layer (Layer 4) handles Process-to-Process delivery via Port numbers.',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-6',
//     sections: [
//       {
//         id: 'u6-s1',
//         title: 'Threats, Malware, Phishing & DoS Attacks',
//         summary:
//           'CIA security triad, key differences among malware families, social engineering vectors, and denial-of-service mechanisms.',
//         keyPoints: [
//           'CIA Triad: Confidentiality (prevent unauthorized reading), Integrity (prevent unauthorized modification), Availability (ensure uptime/access).',
//           'Virus: Attaches to a host file/executable and requires human execution to spread.',
//           'Worm: Standalone malware that self-replicates automatically across networks WITHOUT needing a host file.',
//           'Trojan Horse: Disguises itself as legitimate software to trick users; does NOT self-replicate; opens backdoors.',
//           'Ransomware encrypts victim files and demands payment; Spyware/Keylogger secretly steals credentials.',
//           'Phishing deceives users via fake emails/websites (Spear Phishing = targeted; Vishing = voice call; Smishing = SMS).',
//           'DoS / DDoS floods a target server (e.g., SYN Flood, Botnet traffic) to violate Availability.',
//         ],
//         examTip:
//           'Classic MCQ distinction: Virus needs a host file; Worm self-replicates across networks independently; Trojan looks benign and does not self-replicate.',
//       },
//       {
//         id: 'u6-s2',
//         title: 'Cryptography, Firewalls, SSL/TLS, PKI & Hashing',
//         summary:
//           'Symmetric vs asymmetric encryption, digital certificates, TLS handshakes, secure coding, and cryptographic hash bit lengths.',
//         keyPoints: [
//           'Symmetric Encryption: Single shared key for encrypt & decrypt; very fast; key distribution challenge. Examples: AES (128/192/256-bit standard), DES (56-bit obsolete).',
//           'Asymmetric Encryption: Public Key + Private Key pair; slower; solves key exchange. Examples: RSA, ECC, Diffie-Hellman.',
//           'Digital Signature: Sender hashes message and encrypts hash with Sender’s PRIVATE key -> guarantees Authentication, Integrity, and Non-Repudiation.',
//           'SSL/TLS (HTTPS): Uses Asymmetric encryption during handshake to securely share a session key, then Symmetric encryption for fast data transfer.',
//           'PKI (Public Key Infrastructure): Certificate Authorities (CA) issue X.509 Digital Certificates verifying website/user public keys.',
//           'Cryptographic Hashing (One-way, fixed output for Integrity): MD5 = 128-bit (broken), SHA-1 = 160-bit (deprecated), SHA-256 = 256-bit (secure standard).',
//           'Firewalls filter traffic by IP/port/state; Secure Programming uses Parameterized Queries (stops SQL Injection), Output Encoding (stops XSS), and Bounds Checking (stops Buffer Overflow).',
//         ],
//         table: {
//           headers: ['Algorithm', 'Type', 'Key / Output Size', 'Security Status'],
//           rows: [
//             ['DES', 'Symmetric', '56-bit key', 'Broken / Legacy'],
//             ['AES', 'Symmetric', '128 / 192 / 256-bit', 'Current Standard'],
//             ['RSA', 'Asymmetric', '2048 – 4096-bit', 'Widely Used (PKI)'],
//             ['MD5', 'Hash Function', '128-bit digest', 'Broken (Collisions)'],
//             ['SHA-1', 'Hash Function', '160-bit digest', 'Deprecated'],
//             ['SHA-256', 'Hash Function', '256-bit digest', 'Secure Standard'],
//           ],
//         },
//         examTip:
//           'Hashing is ONE-WAY (cannot be decrypted). Memorize MD5 = 128-bit, SHA-1 = 160-bit, SHA-256 = 256-bit.',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-7',
//     sections: [
//       {
//         id: 'u7-s1',
//         title: 'C, C++, Java & Python Fundamentals',
//         summary:
//           'Language paradigms, data type sizes, operator traps, control loops, pointers, and C storage classes.',
//         keyPoints: [
//           'C (Procedural, compiled, pointers), C++ (Procedural + OOP, compiled, STL), Java (OOP, Bytecode + JVM = Platform Independent, auto Garbage Collection), Python (Interpreted, dynamically typed, indentation blocks).',
//           'Typical C sizes (32/64-bit): char = 1B, short = 2B, int = 4B, float = 4B, double = 8B.',
//           'Pre-increment (++x) increments first, then evaluates; Post-increment (x++) evaluates first, then increments.',
//           'Bitwise shifts: x << n multiplies by 2^n; x >> n divides by 2^n (for unsigned/positive integers). XOR (^) of a number with itself is always 0.',
//           'Loops: for & while are entry-controlled (can run 0 times); do-while is exit-controlled (always runs AT LEAST ONCE).',
//           'C Storage Classes: auto (local, garbage default), static (persists across calls, default 0), extern (global across files, default 0), register (CPU register hint, cannot take & address).',
//           'Call by Value passes a copy; Call by Reference passes memory address (pointers in C) allowing modification of the original variable.',
//         ],
//         codeBlock: {
//           label: 'Classic C Pointer & Static Variable Output Trace',
//           code: `void count() {
//   static int x = 0; // Initialized ONCE, retains value across calls
//   x++;
//   printf("%d ", x);
// }
// // Calling count() 3 times prints: 1 2 3`,
//         },
//         examTip:
//           'In Python, Lists [ ] are mutable, Tuples ( ) are immutable, and Sets { } store unique unordered items.',
//       },
//       {
//         id: 'u7-s2',
//         title: 'Object-Oriented Programming (OOP) Pillars',
//         summary:
//           'Classes, objects, constructors, encapsulation, abstraction, inheritance models, and compile-time vs run-time polymorphism.',
//         keyPoints: [
//           'Class is a blueprint/template; Object is a concrete instance occupying memory.',
//           'Encapsulation: Binding data & methods together + hiding data via access specifiers (private, protected, public).',
//           'Abstraction: Exposing essential behavior while hiding implementation details (via Abstract Classes & Interfaces).',
//           'Inheritance: Child class acquires properties of Parent class for code reuse (Single, Multilevel, Hierarchical, Multiple, Hybrid). Java achieves multiple inheritance via Interfaces (avoids Diamond Problem).',
//           'Polymorphism: Compile-time (Static Binding) = Method Overloading & Operator Overloading. Run-time (Dynamic Binding) = Method Overriding (using virtual functions in C++).',
//           'Constructor: Same name as class, no return type (not even void), auto-called on object creation. Destructor (~Class in C++) cleans up resources on destruction.',
//         ],
//         examTip:
//           'Overloading = same class, same name, different parameter list (Compile-time). Overriding = parent/child class, exact same signature (Run-time).',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-8',
//     sections: [
//       {
//         id: 'u8-s1',
//         title: 'SDLC Phases, Waterfall vs Agile & Process Models',
//         summary:
//           'End-to-end software lifecycle phases, cost distribution, and choosing between Waterfall, Agile, V-Model, and Spiral.',
//         keyPoints: [
//           'SDLC Order: Planning & Feasibility -> Requirement Analysis (produces SRS) -> System Design -> Coding -> Testing -> Deployment -> Maintenance.',
//           'Maintenance is the LONGEST and MOST EXPENSIVE phase (~60%+ of total lifecycle cost): Corrective (bug fix), Adaptive (new OS/hardware), Perfective (new features), Preventive (refactoring).',
//           'Waterfall Model: Linear & sequential; rigid to change; works best when requirements are crystal-clear and fixed upfront.',
//           'Agile Model (Scrum, XP): Iterative & incremental delivery in short 1–4 week Sprints; welcomes changing requirements; continuous customer collaboration.',
//           'Spiral Model (Boehm): Combines iterative development with explicit RISK ANALYSIS at every loop.',
//           'Verification ("Are we building the product right?" — static reviews) vs Validation ("Are we building the right product?" — dynamic testing against user needs).',
//         ],
//         table: {
//           headers: ['Criterion', 'Waterfall Model', 'Agile (Scrum)'],
//           rows: [
//             ['Workflow', 'Sequential phases', 'Iterative Sprints (1–4 wks)'],
//             ['Requirement Changes', 'Very difficult / costly', 'Welcomed at any sprint'],
//             ['Testing Timing', 'Only after full coding', 'Continuous every sprint'],
//             ['Customer Feedback', 'Start and final delivery', 'Continuous sprint demos'],
//           ],
//         },
//         examTip:
//           'SRS (Software Requirements Specification) is the output of the Requirement Analysis phase. Spiral Model = Risk Analysis.',
//       },
//       {
//         id: 'u8-s2',
//         title: 'Software Testing Levels & Techniques',
//         summary:
//           'Unit, integration, system, and acceptance testing hierarchies plus black-box vs white-box strategies.',
//         keyPoints: [
//           'Unit Testing: Tests individual functions/classes in isolation (performed by developers).',
//           'Integration Testing: Tests interfaces between combined modules. Top-Down integration uses STUBS (dummy called modules); Bottom-Up uses DRIVERS (dummy calling modules).',
//           'System Testing: Validates the complete integrated software against SRS.',
//           'Acceptance Testing: Alpha Testing (at developer site by internal staff/users) vs Beta Testing (at real customer environments before public release).',
//           'Regression Testing: Re-running tests after bug fixes/changes to verify existing features did not break.',
//           'Black-Box Testing (Functional): No visibility into internal source code; uses Equivalence Partitioning & Boundary Value Analysis (BVA).',
//           'White-Box Testing (Structural/Glass-Box): Inspects internal code paths; uses Statement Coverage, Branch Coverage, Path Coverage & Cyclomatic Complexity V(G) = E - N + 2.',
//         ],
//         examTip:
//           'Top-Down Integration = Stubs. Bottom-Up Integration = Drivers. Boundary Value Analysis (BVA) = Black-Box testing.',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-9',
//     sections: [
//       {
//         id: 'u9-s1',
//         title: 'HTML5 Structure, CSS Box Model & Responsive Layouts',
//         summary:
//           'Semantic markup, block vs inline behavior, CSS specificity hierarchy, box model geometry, Flexbox, and Grid.',
//         keyPoints: [
//           '<!DOCTYPE html> instructs browsers to render in HTML5 standards mode. Semantic tags (<header>, <nav>, <main>, <article>, <section>, <footer>) improve SEO & accessibility.',
//           'Block elements (<div>, <p>, <h1>–<h6>) start on a new line & span full width. Inline elements (<span>, <a>, <img>) flow within text lines.',
//           'HTML Forms: GET appends data to URL (bookmarkable, visible, limited size); POST sends data in HTTP request body (secure for passwords/uploads).',
//           'CSS Specificity (Highest to Lowest): !important > Inline style > #id selector > .class / :pseudo-class / [attr] > element tag.',
//           'CSS Box Model (Innermost to Outermost): Content -> Padding -> Border -> Margin. Setting box-sizing: border-box includes padding & border inside declared width/height.',
//           'Flexbox (display: flex) excels at 1D layouts (single row or column); CSS Grid (display: grid) handles 2D layouts (rows AND columns). @media queries drive responsive breakpoints.',
//         ],
//         examTip:
//           'Always remember CSS Box Model order from inside out: Content -> Padding -> Border -> Margin.',
//       },
//       {
//         id: 'u9-s2',
//         title: 'JavaScript DOM, Events & MySQL vs MongoDB',
//         summary:
//           'Client-side scripting semantics, strict equality, DOM manipulation, event propagation, and relational vs document databases.',
//         keyPoints: [
//           'JS Variable Scope: var (function-scoped, hoisted), let (block-scoped, reassignable), const (block-scoped, constant binding).',
//           'Equality: == performs type coercion ("5" == 5 is true); === (Strict Equality) checks BOTH value and type ("5" === 5 is false).',
//           'DOM (Document Object Model) represents HTML as a live tree. Common selectors: getElementById(), querySelector(), querySelectorAll(). Use textContent (safer against XSS) vs innerHTML (parses HTML).',
//           'Event Handling: element.addEventListener("click", fn). Event Propagation flows Capturing (outer -> inner) -> Target -> Bubbling (inner -> outer; halted by event.stopPropagation()).',
//           'MySQL (RDBMS / SQL): Structured tables/rows/columns, fixed schema, JOINs, ACID transactions, vertical scaling.',
//           'MongoDB (NoSQL / Document DB): Stores flexible JSON/BSON Documents inside Collections, schema-less, horizontal scaling via Sharding.',
//         ],
//         table: {
//           headers: ['Feature', 'MySQL (Relational)', 'MongoDB (NoSQL)'],
//           rows: [
//             ['Storage Unit', 'Tables & Rows', 'Collections & BSON Documents'],
//             ['Schema', 'Rigid / Predefined', 'Dynamic / Flexible'],
//             ['Primary Scaling', 'Vertical (Scale-Up)', 'Horizontal (Sharding)'],
//             ['Best Fit', 'Banking, ERP, Joins', 'Catalogs, Logs, Rapidly evolving JSON'],
//           ],
//         },
//         examTip:
//           'In MongoDB, a "Collection" corresponds to a SQL "Table", and a "Document" corresponds to a SQL "Row".',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-10',
//     sections: [
//       {
//         id: 'u10-s1',
//         title: 'Microsoft Office Suite (Word, Excel, PowerPoint)',
//         summary:
//           'High-frequency lab assistant exam questions covering keyboard shortcuts, Excel formulas, cell references, and presentation controls.',
//         keyPoints: [
//           'MS Word (.docx): Mail Merge merges Main Document + Data Source for bulk personalized letters. Shortcuts: Ctrl+K (Hyperlink), Ctrl+H (Find & Replace), Ctrl+E (Center), Ctrl+J (Justify), Ctrl+Enter (Page Break), F7 (Spell Check), F12 (Save As).',
//           'MS Excel (.xlsx): Max 1,048,576 rows and 16,384 columns (A to XFD). Every formula begins with "=".',
//           'Cell Referencing: Relative (A1), Absolute ($A$1 — toggled with F4 key), Mixed ($A1 or A$1).',
//           'Core Excel Functions: SUM(), AVERAGE(), COUNT() (counts numeric cells only), COUNTA() (counts all non-empty cells), MAX(), MIN(), IF(cond, true_val, false_val), VLOOKUP(key, range, col_idx, FALSE).',
//           'MS PowerPoint (.pptx): Transition applies between slides; Animation applies to objects inside a slide. Slide Master edits global layout/logo. F5 starts slideshow from Slide 1; Shift+F5 starts from current slide; Ctrl+M adds a new slide.',
//         ],
//         table: {
//           headers: ['Shortcut', 'App', 'Action Performed'],
//           rows: [
//             ['Ctrl + K', 'Word / Excel / PPT', 'Insert Hyperlink'],
//             ['Ctrl + H', 'Word / Excel', 'Find and Replace'],
//             ['F4', 'Excel Formula Bar', 'Toggle Absolute Reference ($A$1)'],
//             ['F5 / Shift+F5', 'PowerPoint', 'Start Slideshow (Start / Current Slide)'],
//             ['Ctrl + M', 'PowerPoint', 'Insert New Slide'],
//             ['F7 / F12', 'MS Office', 'Spell Check / Save As'],
//           ],
//         },
//         examTip:
//           'COUNT() only counts cells containing NUMBERS; COUNTA() counts ALL non-empty cells (text + numbers).',
//       },
//       {
//         id: 'u10-s2',
//         title: 'Linux & Windows CLI, Scripting & Maintenance',
//         summary:
//           'Essential terminal commands, octal file permissions, bash/batch scripting, BIOS/UEFI booting, BSOD troubleshooting, networking & peripherals.',
//         keyPoints: [
//           'Linux CLI: pwd, ls -la, cd, mkdir, cp, mv, rm -rf, cat, grep (text search), chmod (permissions: r=4, w=2, x=1; 755 = rwxr-xr-x, 644 = rw-r--r--), chown, ps/top, kill, df -h (disk free), sudo.',
//           'Windows CLI: dir, cls, copy/xcopy, del, tasklist, chkdsk (disk check), sfc /scannow (repair corrupt Windows system files).',
//           'Scripting: Linux Bash (.sh) starts with #!/bin/bash and runs after chmod +x. Windows Batch (.bat/.cmd) uses @echo off and %variable%.',
//           'Boot Process: Power ON -> BIOS/UEFI executes POST (beep codes signal RAM/GPU faults) -> Bootloader loads OS Kernel. UEFI supports GPT disks (>2 TB) & Secure Boot; Legacy BIOS uses MBR (max 2 TB, 4 primary partitions).',
//           'File Systems: NTFS (Windows default, >4GB files, permissions), FAT32 (max single file 4 GB), ext4 (Linux default).',
//           'Network Diagnostics: ping 127.0.0.1 (tests local TCP/IP stack), ipconfig /all (shows MAC & DNS), ipconfig /release & /renew (DHCP), ipconfig /flushdns (clears DNS cache), tracert (hop-by-hop route), nslookup (DNS test).',
//           'Cabling & Peripherals: Straight-Through RJ-45 connects unlike devices (PC <-> Switch); Crossover connects like devices (PC <-> PC). Laser Printers use toner powder + drum + fuser (fastest/crispest); Dot Matrix is an impact printer. Always use ESD grounding strap before handling RAM/motherboard.',
//         ],
//         codeBlock: {
//           label: 'Linux Permissions & Windows Network Troubleshooting Reference',
//           code: `# Linux octal permissions: r=4, w=2, x=1
// chmod 755 deploy.sh   # Owner: rwx (7), Group: r-x (5), Others: r-x (5)
// grep -rn "ERROR" /var/log/

// :: Windows Lab Network Reset Commands
// ipconfig /release
// ipconfig /renew
// ipconfig /flushdns
// ping 127.0.0.1`,
//         },
//         examTip:
//           'FAT32 max single file size = 4 GB. sfc /scannow repairs corrupted Windows OS files. Straight-through cable connects PC to Switch.',
//       },
//     ],
//   },
//   {
//     unitId: 'unit-11',
//     sections: [
//       {
//         id: 'u11-s1',
//         title: 'Bihar General Knowledge & State Administration',
//         summary:
//           'High-yield Bihar history, geography, rivers, administrative divisions, and cultural landmarks frequently tested in BTSC/BPSC exams.',
//         keyPoints: [
//           'Bihar Diwas is celebrated on 22 March (separated from Bengal Presidency on 22 March 1912; Jharkhand carved out on 15 November 2000).',
//           'Administrative Structure: 38 Districts, 9 Divisions (Patna, Tirhut, Saran, Darbhanga, Kosi, Purnia, Bhagalpur, Munger, Magadh). Largest district by area = West Champaran; Smallest = Sheohar. Most populous = Patna.',
//           'Rivers: Ganga flows west-to-east dividing Bihar into North & South Bihar (enters at Chausa, Buxar). Kosi River is famously known as the "Sorrow of Bihar" due to frequent course shifts and floods. Other key rivers: Gandak, Bagmati, Son, Punpun, Phalgu (Gaya).',
//           'Ancient Heritage: Magadha Empire (Patliputra/Rajgir), Nalanda Mahavihara (founded by Kumaragupta I, UNESCO World Heritage Site), Mahabodhi Temple at Bodh Gaya (UNESCO site where Buddha attained enlightenment), Vikramshila University (founded by Dharmapala at Bhagalpur).',
//           'Modern Freedom Struggle: Champaran Satyagraha (1917 — Mahatma Gandhi’s first Satyagraha in India, invited by Raj Kumar Shukla against Tinkathia indigo system); Kunwar Singh of Jagdishpur led the 1857 revolt in Bihar; Dr. Rajendra Prasad (first President of India, born in Siwan).',
//           'State Symbols: Animal = Gaur (Ox), Bird = House Sparrow, Tree = Peepal, Flower = Marigold, Fish = Walking Catfish (Mangur). Valmiki National Park (West Champaran) is Bihar’s only National Park & Tiger Reserve.',
//         ],
//         examTip:
//           'Bihar GK regulars: 38 districts, 9 divisions, Bihar Diwas (22 March), Valmiki National Park (West Champaran), Champaran Satyagraha (1917), Kosi = Sorrow of Bihar.',
//       },
//       {
//         id: 'u11-s2',
//         title: 'Indian Polity, Science & Aptitude Quick Formulas',
//         summary:
//           'Constitutional articles, everyday science facts, and quantitative aptitude / reasoning shortcuts for the 25-mark General Studies section.',
//         keyPoints: [
//           'Indian Constitution: Adopted on 26 Nov 1949, enforced on 26 Jan 1950. Fundamental Rights = Part III (Articles 12–35; Art. 14 Equality, Art. 17 Abolition of Untouchability, Art. 21 Right to Life, Art. 32 Constitutional Remedies — "Heart & Soul" per Dr. Ambedkar).',
//           'Directive Principles (DPSP) = Part IV (borrowed from Ireland); Fundamental Duties = Part IVA, Art. 51A (added by 42nd Amendment 1976, Swaran Singh Committee).',
//           'Parliament: Lok Sabha (max 550, min age 25, term 5 yrs), Rajya Sabha (max 250, min age 30, permanent house, 1/3 retire every 2 yrs). President min age = 35.',
//           'Aptitude Shortcuts: Profit % = (Profit / CP) × 100. Simple Interest = (P × R × T) / 100. Speed = Distance / Time (multiply km/h by 5/18 to get m/s).',
//           'Work & Time: If A takes x days and B takes y days, together they take (x × y) / (x + y) days.',
//           'Average Speed for equal distances at speeds u and v = (2uv) / (u + v).',
//         ],
//         examTip:
//           'Multiply km/h by 5/18 to get m/s; multiply m/s by 18/5 to get km/h. Article 32 = Right to Constitutional Remedies.',
//       },
//     ],
//   },
// ];

import { UnitNotes } from '../types/exam';
import { NOTES_PART_1 } from './notes/part1';
import { NOTES_PART_2 } from './notes/part2';

export const UNIT_NOTES: UnitNotes[] = [...NOTES_PART_1, ...NOTES_PART_2];

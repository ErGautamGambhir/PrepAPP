import { UnitNotes } from '../../types/exam';

export const NOTES_PART_2: UnitNotes[] = [
  // ==================== UNIT 6: CYBER SECURITY BASICS ====================
  {
    unitId: 'unit-6',
    sections: [
      {
        id: 'u6-s1',
        title: 'CIA Triad, Malware Taxonomy & Social Engineering',
        summary:
          'Core security objectives, structural differences across malware families, and human-targeted attacks.',
        keyPoints: [
          'CIA Triad: Confidentiality (prevent unauthorized disclosure -> Encryption, Access Control), Integrity (prevent unauthorized alteration -> Hashing, Digital Signatures), Availability (guarantee uptime -> Redundancy, Backups, DDoS Mitigation).',
          'Virus: Attaches malicious code to an executable/document host file; requires user action (opening/running file) to replicate.',
          'Worm: Standalone self-replicating malware that spreads automatically across network vulnerabilities WITHOUT needing a host file or human clicks.',
          'Trojan Horse: Disguises itself as legitimate useful software; does NOT self-replicate; installs hidden backdoors or steals data.',
          'Ransomware encrypts victim files (using AES+RSA) and demands ransom; Rootkit hides deep inside OS kernel/boot sector; Spyware/Keylogger silently logs keystrokes; Logic Bomb triggers on a specific date or condition.',
          'Social Engineering: Phishing (mass fraudulent emails/fake login sites), Spear Phishing (targeted at specific employee/org), Whaling (targets CEOs/executives), Vishing (voice phone calls), Smishing (SMS texts), Pretexting & Shoulder Surfing.',
        ],
        table: {
          headers: ['Malware', 'Needs Host File?', 'Self-Replicates?', 'Primary Behavior'],
          rows: [
            ['Virus', 'Yes', 'Yes (on execution)', 'Infects files/boot sectors'],
            ['Worm', 'No', 'Yes (auto over net)', 'Consumes bandwidth, spreads rapidly'],
            ['Trojan Horse', 'No (masquerades)', 'No', 'Tricks user into opening backdoor'],
            ['Ransomware', 'No', 'Sometimes (worm-like)', 'Encrypts files for extortion'],
          ],
        },
        examTip:
          'If a question asks which malware spreads across a network WITHOUT a host file -> Worm. Looks legitimate + no self-replication -> Trojan.',
      },
      {
        id: 'u6-s2',
        title: 'Network Attacks, Firewalls, Antivirus & Secure Coding',
        summary:
          'DoS/DDoS mechanics, MITM, OWASP web vulnerabilities (SQLi, XSS, Buffer Overflow), firewall types, and defensive coding.',
        keyPoints: [
          'DoS (Denial of Service) floods a server to exhaust CPU/bandwidth/sockets (e.g., SYN Flood fills half-open TCP queue; Ping of Death; Smurf Attack). DDoS coordinates thousands of compromised zombies in a Botnet to break Availability.',
          'MITM (Man-in-the-Middle) intercepts communication between two endpoints (e.g., Evil Twin Wi-Fi, ARP Spoofing). Prevented by HTTPS/TLS certificate verification and VPNs.',
          'SQL Injection (SQLi): Attacker injects SQL syntax (e.g. `\' OR 1=1 --`) into unvalidated inputs. #1 Fix: Parameterized Queries / Prepared Statements.',
          'Cross-Site Scripting (XSS): Attacker injects malicious JavaScript into web pages viewed by victims to steal cookies/sessions. Fix: Output Encoding, `textContent` instead of `innerHTML`, HttpOnly cookies, and CSP.',
          'Buffer Overflow: Writing past the end of a fixed-size C buffer overwrites adjacent stack return addresses. Fix: Bounds checking (`strncpy` instead of `strcpy`), ASLR, DEP/NX bit.',
          'Firewalls: Packet-Filtering (stateless L3/L4 IP/Port checks), Stateful Inspection (tracks active TCP sessions), Application/Proxy Firewall (inspects L7 HTTP payloads), IDS (detects & alerts) vs IPS (detects & actively blocks).',
          'Antivirus Detection: Signature-Based (matches known malware byte signatures/hashes — fast, misses new threats) vs Heuristic/Behavioral (flags suspicious runtime actions — catches Zero-Day threats).',
        ],
        examTip:
          'SQLi -> Parameterized Queries. XSS -> Output Encoding. Zero-Day = Vulnerability with NO vendor patch yet.',
      },
      {
        id: 'u6-s3',
        title: 'Cryptography, SSL/TLS, PKI & Hashing Algorithms',
        summary:
          'Symmetric vs asymmetric encryption, key-usage matrix for confidentiality vs signing, hybrid TLS, X.509 certificates, and salted hashing.',
        keyPoints: [
          'Symmetric Encryption (Secret Key): Same key encrypts & decrypts -> ultra-fast for bulk data, but requires secure key exchange. Algorithms: AES (128/192/256-bit, modern standard), DES (56-bit, obsolete), 3DES, ChaCha20.',
          'Asymmetric Encryption (Public-Key): Mathematically paired Public Key + Private Key -> slower, solves key distribution. Algorithms: RSA (based on prime factorization), ECC (smaller keys, strong security), Diffie-Hellman (key exchange).',
          'Key Selection Rule (HIGH YIELD!): Confidentiality = Encrypt with RECEIVER’S PUBLIC KEY -> Decrypt with RECEIVER’S PRIVATE KEY. Digital Signature = Sign hash with SENDER’S PRIVATE KEY -> Verify with SENDER’S PUBLIC KEY (proves Authentication, Integrity, Non-Repudiation).',
          'SSL/TLS (HTTPS): Hybrid Cryptography! During the TLS Handshake, server sends its X.509 Digital Certificate (signed by a trusted CA in PKI); Asymmetric crypto securely establishes a shared session key; then Symmetric AES encrypts all web traffic rapidly.',
          'Hashing (One-Way Digest for Integrity): Fixed-size output regardless of file size; Avalanche Effect (1-bit input change flips ~50% output bits); Collision Resistant. Always add a unique random SALT before hashing passwords to defeat Rainbow Tables.',
          'Hash Bit Sizes: MD5 = 128 bits (32 hex chars — broken), SHA-1 = 160 bits (40 hex chars — deprecated), SHA-256 = 256 bits (64 hex chars — secure standard), SHA-512 = 512 bits.',
        ],
        workedExamples: [
          {
            problem: 'How many hexadecimal characters are in a SHA-256 hash digest?',
            solution: 'Each hexadecimal character represents 4 bits. 256 bits ÷ 4 bits/char = 64 hexadecimal characters.',
          },
        ],
        examTip:
          'Encryption is TWO-WAY (reversible with key). Hashing is ONE-WAY (irreversible). Digital Signatures provide Non-Repudiation.',
      },
    ],
  },

  // ==================== UNIT 7: PROGRAMMING FUNDAMENTALS ====================
  {
    unitId: 'unit-7',
    sections: [
      {
        id: 'u7-s1',
        title: 'Languages Overview: C, C++, Java & Python',
        summary:
          'Compilation vs interpretation, JVM bytecode architecture, memory management models, and Python built-in collections.',
        keyPoints: [
          'C: Procedural, compiled directly to native machine code, manual memory (`malloc`/`calloc`/`realloc`/`free`), pointers, fastest execution — powers OS kernels & embedded systems.',
          'C++: Superset of C adding OOP (classes, templates, STL, operator overloading, multiple inheritance, namespaces like `std`).',
          'Java: Pure OOP; `javac` compiles `.java` into platform-neutral `.class` Bytecode executed by OS-specific JVM ("Write Once, Run Anywhere"). Automatic Garbage Collection on Heap; no raw pointer arithmetic.',
          'Python: Interpreted, dynamically typed, indentation-delimited blocks. Built-in collections: `list` `[1,2]` (ordered, mutable), `tuple` `(1,2)` (ordered, IMMUTABLE), `set` `{1,2}` (unordered, unique), `dict` `{"k":"v"}` (key-value). Division: `/` gives float, `//` gives floor integer division, `**` is exponent.',
          'C Compilation Pipeline: Preprocessor (`#include`, `#define`) -> Compiler (Assembly) -> Assembler (Object `.o`) -> Linker (links libraries into executable).',
        ],
        examTip:
          'Java is BOTH compiled (to Bytecode) and interpreted/JIT-compiled (by JVM). In Python, Tuples and Strings are immutable.',
      },
      {
        id: 'u7-s2',
        title: 'Data Types, Operators, Control Flow, Pointers & Storage Classes',
        summary:
          'Exact operator precedence traps, bitwise shortcuts, loop execution counts, pointer arithmetic, recursion, and C storage classes.',
        keyPoints: [
          'Standard C Type Sizes (32/64-bit): `char` = 1 B (guaranteed by standard), `short` = 2 B, `int` = 4 B, `float` = 4 B, `double` = 8 B. C strings end with null character `\\0` (so `"LAB"` occupies 4 bytes).',
          'Pre vs Post Increment: `++x` increments first, returns new value; `x++` returns current value first, then increments.',
          'Bitwise Shortcuts: `x << n` multiplies x by `2^n`; `x >> n` divides x by `2^n`; `x & 1` checks odd (1) vs even (0); `x ^ x == 0`; `x ^ 0 == x`.',
          'Short-Circuit Logic: In `A && B`, if A is false, B is NOT evaluated. In `A || B`, if A is true, B is NOT evaluated.',
          'Loops: `for` and `while` are Entry-Controlled (0 or more runs); `do-while` is Exit-Controlled (AT LEAST 1 run). `break` exits loop/switch; `continue` skips to next iteration.',
          'Pointers & Dynamic Memory: `&x` = address of x; `*p` = value at address p. Incrementing `int *p` advances address by `sizeof(int)` (4 bytes). `calloc(n, size)` zero-initializes memory; `malloc(bytes)` leaves garbage.',
          'C Storage Classes: `auto` (local stack, garbage default), `static` (retains value across function calls, default 0), `extern` (global across files, default 0), `register` (CPU register hint, `&` address-of forbidden).',
        ],
        workedExamples: [
          {
            problem: 'Trace: `int a = 12; printf("%d", (a >> 2) + (3 << 1));`',
            solution: '12 >> 2 = 12 / 4 = 3. 3 << 1 = 3 × 2 = 6. Sum = 3 + 6 = 9.',
          },
          {
            problem: 'How many times does `for(int i = 2; i <= 20; i += 4)` run?',
            solution: 'Values of i: 2, 6, 10, 14, 18 (next is 22 > 20) -> exactly 5 iterations.',
          },
        ],
        examTip:
          'Always watch for `switch` cases missing `break` (causes Fall-Through execution into subsequent cases!).',
      },
      {
        id: 'u7-s3',
        title: 'Object-Oriented Programming (OOP) Deep Dive',
        summary:
          'Classes, constructors/destructors, access control, all 5 inheritance types, Diamond Problem, and static vs dynamic polymorphism.',
        keyPoints: [
          'Class vs Object: Class is a logical blueprint (occupies no object memory); Object is a runtime instance allocated in memory.',
          '4 Pillars of OOP: (1) Encapsulation (bundling data + methods + hiding via `private`/`protected`/`public`), (2) Abstraction (hiding internal complexity via Abstract Classes & Interfaces), (3) Inheritance (IS-A reusability), (4) Polymorphism (many forms).',
          'C++ Default Access: `class` defaults to `private`; `struct` defaults to `public`. `protected` members are accessible in the same class and derived subclasses, NOT outside.',
          '5 Types of Inheritance: Single, Multilevel (A->B->C), Hierarchical (A->B, A->C), Multiple (A,B->C — C++ uses `virtual` inheritance to fix Diamond Problem; Java uses Interfaces), Hybrid.',
          'Polymorphism: Compile-Time / Static Binding = Method Overloading (same name, different parameter types/count) & Operator Overloading. Run-Time / Dynamic Binding = Method Overriding (derived class redefines parent’s `virtual` method; resolved via vtable).',
          'Constructors & Destructors: Constructor shares class name, has NO return type (not even void), can be overloaded (Default, Parameterized, Copy). Destructor (`~ClassName()`) takes NO arguments and CANNOT be overloaded.',
          'Abstract Class has >=1 Pure Virtual Function (`virtual void f() = 0;`) and cannot be instantiated directly.',
        ],
        table: {
          headers: ['Feature', 'Method Overloading', 'Method Overriding'],
          rows: [
            ['Binding Time', 'Compile-Time (Static)', 'Run-Time (Dynamic)'],
            ['Location', 'Same Class', 'Parent & Child Classes'],
            ['Parameters', 'Must DIFFER', 'Must be IDENTICAL'],
            ['Keyword (C++)', 'None required', '`virtual` in Base class'],
          ],
        },
        examTip:
          'Constructors CAN be overloaded, Destructors CANNOT be overloaded. A class with a pure virtual function (`= 0`) is Abstract.',
      },
    ],
  },

  // ==================== UNIT 8: SOFTWARE ENGINEERING ====================
  {
    unitId: 'unit-8',
    sections: [
      {
        id: 'u8-s1',
        title: 'SDLC Phases, Requirements, Design & Maintenance',
        summary:
          'Complete software lifecycle, SRS specification, Cohesion vs Coupling design quality, and the 4 types of maintenance.',
        keyPoints: [
          'SDLC Sequence: Planning & Feasibility (Technical, Economic, Operational, Schedule) -> Requirement Analysis (Output: SRS Document) -> System Design (HLD & LLD) -> Coding -> Testing -> Deployment -> Maintenance.',
          'Functional Requirements specify WHAT the system must do (features/workflows); Non-Functional Requirements specify HOW WELL it operates (latency, security, reliability, usability).',
          'Structured & UML Diagrams: DFD (Data Flow Diagram — shows data movement), ER Diagram (database structure), UML Use Case (Actors + system goals), Class Diagram (static OOP structure), Sequence Diagram (time-ordered object messages).',
          'Modular Design Golden Rule: HIGH COHESION (elements inside a module strongly serve one single purpose) + LOW COUPLING (minimal interdependence between separate modules). Best cohesion = Functional; Worst = Coincidental. Best coupling = Data; Worst = Content.',
          'Maintenance (~60%+ of lifecycle cost): Corrective (fixing bugs), Adaptive (updating for new OS/hardware/laws), Perfective (adding new features & performance tuning — largest share!), Preventive (refactoring to prevent future failures).',
          'Error -> Fault -> Failure: Programmer makes an Error -> creates a Fault (Bug/Defect) in code -> executing it causes a runtime Failure.',
        ],
        examTip:
          'Good design = High Cohesion, Low Coupling. Maintenance is the longest and costliest SDLC phase.',
      },
      {
        id: 'u8-s2',
        title: 'SDLC Models: Waterfall, Agile Scrum, Spiral & V-Model',
        summary:
          'Comparative analysis of plan-driven vs iterative process models and Agile Scrum roles/ceremonies.',
        keyPoints: [
          'Waterfall Model: Strict sequential stages; easy to manage when requirements are 100% fixed upfront; disastrous if requirements change late because working software appears only at the end.',
          'V-Model (Verification & Validation): Pairs every left-side dev phase directly with its right-side test phase (Requirements <-> Acceptance Test, Design <-> Integration/System Test, Coding <-> Unit Test).',
          'Iterative / Prototyping Model: Quickly builds a working mockup to clarify ambiguous user requirements early.',
          'Spiral Model (Barry Boehm): Combines iterative development with explicit RISK ANALYSIS on every loop; ideal for large, complex, high-risk systems.',
          'Agile Model (Manifesto): Values (1) Individuals & interactions over processes/tools, (2) Working software over comprehensive documentation, (3) Customer collaboration over contract negotiation, (4) Responding to change over following a plan.',
          'Scrum Framework: Time-boxed Sprints (1–4 weeks); 3 Roles: Product Owner (prioritizes Product Backlog), Scrum Master (facilitates & removes blockers), Dev Team; Ceremonies: Sprint Planning, 15-min Daily Stand-up, Sprint Review (Demo), Sprint Retrospective.',
        ],
        examTip:
          'Spiral Model = Risk Analysis. Scrum Product Owner = Backlog Priority. Daily Stand-up = 15 minutes.',
      },
      {
        id: 'u8-s3',
        title: 'Software Testing: Levels, Black-Box & White-Box Mastery',
        summary:
          'Unit/Integration/System/Acceptance testing, Stubs vs Drivers, Verification vs Validation, BVA, and Cyclomatic Complexity.',
        keyPoints: [
          'Verification ("Are we building the product RIGHT?" — static reviews, walkthroughs, inspections without running code) vs Validation ("Are we building the RIGHT product?" — dynamic execution testing against user expectations).',
          '4 Testing Levels: (1) Unit Testing (individual functions by devs), (2) Integration Testing (Top-Down uses STUBS; Bottom-Up uses DRIVERS), (3) System Testing (full integrated app against SRS), (4) Acceptance Testing (Alpha = at developer site; Beta = at real customer site).',
          'Specialized Testing: Regression Testing (re-test after bug fix to ensure old features still work), Smoke Testing (quick build stability check), Sanity Testing (narrow check of specific fix), Load/Stress Testing (behavior beyond peak load).',
          'Black-Box Testing (Functional — ignores internal code): Equivalence Partitioning (group valid/invalid input classes) & Boundary Value Analysis (BVA — tests min, min+1, nominal, max-1, max -> 4n + 1 test cases for n variables).',
          'White-Box Testing (Structural/Glass-Box — inspects internal source code): Statement Coverage, Branch/Decision Coverage, Path Coverage, Basis Path Testing.',
          'McCabe’s Cyclomatic Complexity V(G) = E - N + 2 = P + 1 (where E = edges, N = nodes, P = predicate/decision nodes like if/while). Gives minimum test cases needed for 100% basis path coverage.',
        ],
        workedExamples: [
          {
            problem: 'A program control flow graph has 11 edges and 9 nodes. Calculate its Cyclomatic Complexity V(G).',
            solution: 'V(G) = E - N + 2 = 11 - 9 + 2 = 4 independent basis paths.',
          },
          {
            problem: 'How many Boundary Value Analysis (BVA) test cases are generated for a function with 3 independent numeric input variables?',
            solution: 'Standard BVA formula = 4n + 1 = 4(3) + 1 = 13 test cases.',
          },
        ],
        examTip:
          'Top-Down Integration -> STUBS. Bottom-Up Integration -> DRIVERS. BVA -> 4n + 1 test cases.',
      },
    ],
  },

  // ==================== UNIT 9: WEB DEVELOPMENT BASICS ====================
  {
    unitId: 'unit-9',
    sections: [
      {
        id: 'u9-s1',
        title: 'HTML5 Structure, Forms & CSS Layout Architecture',
        summary:
          'Semantic HTML5, GET vs POST forms, CSS specificity math, Box Model width calculations, Flexbox, and Grid.',
        keyPoints: [
          'HTML5 Basics: `<!DOCTYPE html>` activates standards mode. Semantic elements (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<footer>`) improve accessibility & SEO vs generic `<div>`/`<span>`.',
          'Block elements (`<div>`, `<p>`, `<h1>`, `<ul>`, `<table>`) force line breaks & take 100% available width; Inline elements (`<span>`, `<a>`, `<img>`, `<strong>`) stay inside text flow.',
          'HTML Tables use `<table>`, `<tr>`, `<th>`, `<td>` with `colspan` (horizontal merge) and `rowspan` (vertical merge). Forms use `GET` (appends params to URL, cacheable, size-limited) vs `POST` (sends data in HTTP request body — required for passwords & file uploads).',
          'CSS Specificity Order (High to Low): `!important` > Inline `style=""` (1000) > `#id` (100) > `.class` / `:hover` / `[attr]` (10) > Element `p`, `div` (1).',
          'CSS Box Model (Inner -> Outer): Content -> Padding -> Border -> Margin. Under default `box-sizing: content-box`, Total Width = `width + left/right padding + left/right border`. Under `box-sizing: border-box`, padding and border fit INSIDE `width`!',
          'Positioning: `static` (default flow), `relative` (offset from normal spot), `absolute` (relative to nearest non-static ancestor), `fixed` (pinned to viewport), `sticky` (toggles between relative & fixed on scroll).',
          'Layouts: Flexbox (`display: flex`, `justify-content` main axis, `align-items` cross axis) for 1D layouts; CSS Grid (`display: grid`, `grid-template-columns`) for 2D layouts; `@media` queries for responsive design.',
        ],
        workedExamples: [
          {
            problem: 'A div has `width: 200px; padding: 15px; border: 5px solid; box-sizing: content-box;`. What is its total rendered box width?',
            solution: 'Total Width = 200 + (15 × 2) + (5 × 2) = 200 + 30 + 10 = 240px. (If `border-box`, total width remains exactly 200px.)',
          },
        ],
        examTip:
          'External CSS (`<link rel="stylesheet">`) is best for maintainability; Inline CSS overrides both Internal and External styles.',
      },
      {
        id: 'u9-s2',
        title: 'JavaScript DOM, Events, HTTP Status Codes & Databases',
        summary:
          'Client-side JS scoping/equality, DOM manipulation, event propagation, browser storage, HTTP codes, and MySQL vs MongoDB.',
        keyPoints: [
          'JavaScript Scope: `var` is function-scoped and hoisted (initialized `undefined`); `let` and `const` are block-scoped `{}` (Temporal Dead Zone until declared; `const` prevents reassignment).',
          'Equality & Quirks: `==` coerces types (`"5" == 5` is `true`; `null == undefined` is `true`); `===` checks BOTH type & value (`"5" === 5` is `false`). `typeof null` returns `"object"`; `NaN === NaN` is `false`.',
          'DOM Manipulation: `document.getElementById()`, `querySelector()` (first match), `querySelectorAll()` (NodeList), `createElement()`, `appendChild()`. Prefer `textContent` over `innerHTML` for untrusted text to stop XSS.',
          'Events: `el.addEventListener("click", fn)`. Event Propagation: Capturing (window -> target) -> Target -> Bubbling (target -> window). `event.preventDefault()` cancels default browser action (like form reload); `event.stopPropagation()` halts bubbling.',
          'JSON & Storage: `JSON.parse(str)` converts JSON string -> JS Object; `JSON.stringify(obj)` converts Object -> JSON string. `localStorage` persists across browser restarts; `sessionStorage` clears on tab close; Cookies get sent with HTTP headers.',
          'HTTP Status Codes: 200 OK, 201 Created, 301 Permanent Redirect, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error, 503 Service Unavailable.',
          'MySQL (RDBMS) vs MongoDB (NoSQL Document DB): MySQL Table <-> MongoDB Collection; Row <-> BSON Document; Fixed Schema + JOINs + Vertical Scaling <-> Dynamic Schema + Embedded Docs + Horizontal Sharding. MongoDB commands: `db.col.find()`, `insertOne()`, `updateOne()`, `deleteOne()`.',
        ],
        examTip:
          'HTTP 401 = Unauthorized (not logged in); HTTP 403 = Forbidden (logged in, lacks permission); HTTP 404 = Not Found; HTTP 500 = Server Error.',
      },
    ],
  },

  // ==================== UNIT 10: SOFTWARE & HARDWARE LAB TOOLS ====================
  {
    unitId: 'unit-10',
    sections: [
      {
        id: 'u10-s1',
        title: 'Microsoft Office Suite: Word, Excel & PowerPoint Mastery',
        summary:
          'Complete exam checklist of MS Office file formats, shortcuts, Mail Merge, Excel cell referencing, formulas, and PowerPoint controls.',
        keyPoints: [
          'File Extensions: Word = `.docx` (legacy `.doc`), Excel = `.xlsx` (legacy `.xls`), PowerPoint = `.pptx` (legacy `.ppt`), Macro-enabled end in `m` (`.docm`, `.xlsm`).',
          'MS Word Essentials: Mail Merge combines Main Document + Data Source; Header/Footer repeat on every page; Track Changes logs edits; Gutter Margin reserves extra binding space. Key shortcuts: `Ctrl+B/I/U`, `Ctrl+E` (Center), `Ctrl+J` (Justify), `Ctrl+K` (Hyperlink), `Ctrl+H` (Replace), `Ctrl+Enter` (Page Break), `F7` (Spell Check), `F12` (Save As).',
          'MS Excel Essentials: 1,048,576 rows × 16,384 columns (`A` to `XFD`). Formulas ALWAYS start with `=`. Cell References: Relative (`A1`), Absolute (`$A$1` — press `F4`), Mixed (`$A1` locks column, `A$1` locks row).',
          'Must-Know Excel Functions: `=SUM()`, `=AVERAGE()`, `=MAX()`, `=MIN()`, `=COUNT()` (numbers ONLY), `=COUNTA()` (all non-empty cells), `=COUNTIF(range, criteria)`, `=IF(cond, val_true, val_false)`, `=VLOOKUP(key, table, col_num, FALSE)` (exact vertical match). Common Errors: `#DIV/0!`, `#NAME?`, `#VALUE!`, `#REF!`, `#N/A`.',
          'MS PowerPoint Essentials: Slide Master controls global fonts/logos; Transitions = between slides; Animations = objects on a slide. Shortcuts: `F5` (Play from Slide 1), `Shift+F5` (Play from Current Slide), `Ctrl+M` (New Slide), `Ctrl+N` (New Presentation), `Ctrl+D` (Duplicate Slide), `Esc` (Exit Slideshow).',
        ],
        workedExamples: [
          {
            problem: 'If B1=10, B2="Lab", B3=30, B4=(blank), B5=20, evaluate `=AVERAGE(B1:B5)`, `=COUNT(B1:B5)`, and `=COUNTA(B1:B5)`.',
            solution: 'AVERAGE ignores text & blanks -> (10+30+20)/3 = 20. COUNT counts numbers -> 3. COUNTA counts all non-empty cells (10, "Lab", 30, 20) -> 4.',
          },
        ],
        examTip:
          'Never confuse `Ctrl+M` (New Slide in PowerPoint) with `Ctrl+N` (New Presentation)!',
      },
      {
        id: 'u10-s2',
        title: 'Linux & Windows CLI, Permissions & Shell Scripting',
        summary:
          'Day-to-day lab terminal utilities, Linux octal chmod math, pipe/redirection operators, and Bash vs Windows Batch scripts.',
        keyPoints: [
          'Linux Core CLI: `pwd` (working dir), `ls -la` (list hidden/details), `cd`, `mkdir -p`, `cp -r`, `mv`, `rm -rf`, `touch`, `cat`/`head`/`tail`, `grep` (search text inside files), `find` (locate files), `wc -l` (line count), `man` (manual).',
          'Linux Admin & Disk: `sudo` (run as root), `chmod` (file permissions), `chown` (file owner), `ps aux` / `top` (processes), `kill -9 <PID>`, `df -h` (filesystem free space), `du -sh` (folder size), `tar -czvf` (compress), `ip a` / `ifconfig`.',
          'Linux Octal Permissions: Read `r=4`, Write `w=2`, Execute `x=1`. Three digits = [Owner][Group][Others]. Examples: `755` = `rwxr-xr-x` (scripts/dirs), `644` = `rw-r--r--` (normal files), `700` = `rwx------` (private), `777` = `rwxrwxrwx` (full open).',
          'Shell Redirection & Pipes: `>` overwrites file, `>>` appends to file, `|` (pipe) sends stdout of left command as stdin to right command (e.g. `ps aux | grep nginx`).',
          'Windows CLI (`cmd`): `dir`, `cls`, `cd`, `md`/`rd`, `copy`/`xcopy`/`robocopy`, `del`, `ren`, `tasklist`/`taskkill`, `chkdsk` (disk errors), `sfc /scannow` (repair corrupt OS files), `gpupdate`.',
          'Scripting: Linux Bash (`.sh`) begins with `#!/bin/bash`, uses `$1` args & `$var`, run via `./script.sh` after `chmod +x`. Windows Batch (`.bat`/`.cmd`) uses `@echo off`, `set x=5`, `%x%`, and `REM` for comments.',
        ],
        workedExamples: [
          {
            problem: 'Convert symbolic Linux permissions `rwxr-x--x` into octal `chmod` format.',
            solution: 'Owner `rwx` = 4+2+1 = 7. Group `r-x` = 4+0+1 = 5. Others `--x` = 0+0+1 = 1. Result = `chmod 751`.',
          },
        ],
        examTip:
          'Octal rule: r=4, w=2, x=1. `chmod 644` = `rw-r--r--`; `chmod 755` = `rwxr-xr-x`.',
      },
      {
        id: 'u10-s3',
        title: 'Computer Maintenance, OS Installation, Networking & Peripherals',
        summary:
          'Practical Lab Assistant duties: BIOS/UEFI, MBR vs GPT, file systems, POST beeps, BSOD recovery, cabling, network CLI, printers & ESD safety.',
        keyPoints: [
          'Boot Process: Power ON -> BIOS/UEFI runs POST (Power-On Self-Test) -> Bootloader loads OS Kernel. CMOS coin battery (CR2032) preserves BIOS settings & system clock when unplugged.',
          'BIOS + MBR vs UEFI + GPT: Legacy MBR supports max 2 TB disk and 4 primary partitions. Modern UEFI + GPT supports disks > 2 TB, up to 128 primary partitions, mouse GUI, and Secure Boot.',
          'File Systems: NTFS (Windows default — permissions, encryption, files > 4 GB), FAT32 (USB cross-platform, MAX single file = 4 GB), exFAT (large USB drives > 4 GB), ext4 (Linux standard).',
          'Troubleshooting Playbook: No display + POST beeps -> power off & reseat RAM/GPU. Random thermal shutdown -> clean heatsink dust & reapply thermal paste. BSOD after driver install -> boot into Safe Mode -> roll back driver in Device Manager (`devmgmt.msc`) -> run `sfc /scannow`.',
          'Lab Networking & Cabling: Modem modulates/demodulates ISP line; Router handles NAT & DHCP (admin usually `192.168.1.1`). RJ-45 Cat5e/Cat6: Straight-Through connects UNLIKE devices (PC <-> Switch, Switch <-> Router); Crossover connects LIKE devices (PC <-> PC, Switch <-> Switch).',
          'Network Diagnostic Commands: `ping 127.0.0.1` (local TCP/IP stack), `ipconfig /all` (IP, Gateway, DNS, MAC), `ipconfig /release` & `/renew` (refresh DHCP), `ipconfig /flushdns` (clear DNS cache), `tracert` (router hops), `nslookup` (DNS query), `netstat -an` (active ports), `arp -a` (IP-to-MAC cache).',
          'Peripherals & Lab Safety: Impact Printer (Dot Matrix — noisy, carbon copies) vs Non-Impact (Inkjet — liquid nozzles; Laser — dry toner powder + photosensitive drum + heated fuser, fastest/crispest for labs). Print Spooler queues print jobs. Always ground yourself with an ESD wrist strap before touching RAM/Motherboard, and protect lab PCs with a UPS.',
        ],
        examTip:
          'FAT32 file cap = 4 GB. MBR disk cap = 2 TB. Straight-Through = PC to Switch. Laser Printer = Toner + Drum + Fuser.',
      },
    ],
  },

  // ==================== UNIT 11: GENERAL STUDIES, BIHAR GK & APTITUDE ====================
  {
    unitId: 'unit-11',
    sections: [
      {
        id: 'u11-s1',
        title: 'Bihar General Knowledge: History, Geography & Administration',
        summary:
          'High-frequency Bihar state facts, administrative divisions, river systems, UNESCO heritage sites, and freedom struggle milestones.',
        keyPoints: [
          'State Formation: Carved from Bengal Presidency on 22 March 1912 (Bihar Diwas); Odisha separated on 1 April 1936; Jharkhand carved out on 15 November 2000.',
          'Administration: 38 Districts, 9 Divisions (Patna, Tirhut, Saran, Darbhanga, Kosi, Purnia, Bhagalpur, Munger, Magadh). Largest district by area = West Champaran; Smallest by area = Sheohar; Most populous = Patna; Highest literacy = Rohtas.',
          'Legislature: Bicameral — Vidhan Sabha (243 seats) & Vidhan Parishad (75 seats); Lok Sabha = 40 seats; Rajya Sabha = 16 seats.',
          'Geography & Rivers: Ganga enters Bihar at Chausa (Buxar) and flows ~445 km west-to-east dividing North & South Bihar. Kosi = "Sorrow of Bihar". Major North rivers: Ghaghara, Gandak, Burhi Gandak, Bagmati, Kamla, Kosi, Mahananda. Major South rivers: Son, Punpun, Phalgu (Gaya), Kiul.',
          'Heritage & Parks: 2 UNESCO World Heritage Sites — Mahabodhi Temple Complex (Bodh Gaya, 2002) & Nalanda Mahavihara (founded by Kumaragupta I, 2016). Vikramshila University (Bhagalpur) founded by Dharmapala. Valmiki National Park (West Champaran) is Bihar’s only National Park & Tiger Reserve; Kanwar Lake (Begusarai) is a Ramsar Wetland.',
          'Freedom Struggle & Personalities: 1857 Revolt led by Veer Kunwar Singh (Jagdishpur); Champaran Satyagraha (1917 — Gandhi’s first Satyagraha in India, invited by Raj Kumar Shukla against Tinkathia indigo system); Dr. Rajendra Prasad (1st President of India, born in Ziradei, Siwan); Jayaprakash Narayan ("Loknayak", Sampoorna Kranti); Bismillah Khan (Shehnai, Bharat Ratna, Dumraon).',
          'State Symbols: Animal = Gaur (Ox), Bird = House Sparrow, Tree = Peepal, Flower = Marigold, Fish = Mangur (Walking Catfish).',
        ],
        examTip:
          'Memorize Bihar numbers: 38 Districts, 9 Divisions, 243 Assembly, 75 Council, 40 Lok Sabha, 16 Rajya Sabha.',
      },
      {
        id: 'u11-s2',
        title: 'Indian Polity, General Science & Aptitude Formulas',
        summary:
          'Key Indian Constitution articles & amendments, everyday physics/biology units, and high-speed quantitative & reasoning shortcuts.',
        keyPoints: [
          'Constitution Milestones: Adopted 26 Nov 1949; Enforced 26 Jan 1950; Drafting Committee Chairman = Dr. B.R. Ambedkar. Fundamental Rights = Part III (Art. 12–35: Art. 14 Equality, Art. 17 Untouchability abolished, Art. 19 Freedoms, Art. 21 Life & Liberty, Art. 21A Right to Education, Art. 32 Constitutional Remedies — "Heart & Soul").',
          'DPSP = Part IV (from Ireland). Fundamental Duties = Part IVA, Art. 51A (added by 42nd Amendment 1976 — "Mini Constitution"). Panchayati Raj = 73rd Amendment (1992). Voting age reduced 21 -> 18 by 61st Amendment.',
          'Minimum Ages: Panchayat = 21, Lok Sabha/MLA = 25, Rajya Sabha/MLC = 30, President/Vice-President/Governor = 35.',
          'General Science Quick Facts: SI Units — Resistance = Ohm (Ω), Power = Watt, Force = Newton, Energy = Joule, Frequency = Hertz. Universal Blood Donor = O-; Universal Recipient = AB+. Vitamins: A (Night blindness), B1 (Beriberi), C (Scurvy), D (Rickets), K (Blood clotting).',
          'Aptitude Formulas: km/h × (5/18) = m/s; Profit % = (Profit / CP) × 100; Simple Interest = (P × R × T)/100; Compound Amount = P(1 + R/100)^T; Combined Time for A(x) & B(y) = (xy)/(x + y); Avg Speed for equal distances = (2uv)/(u + v).',
          'Reasoning Formulas: Total people in row = Left Rank + Right Rank - 1; Right-angle displacement = √(x² + y²); Clock angle = |30H - 5.5M|.',
        ],
        examTip:
          '42nd Amendment (1976) added Socialist, Secular, Integrity to Preamble AND Fundamental Duties (Art. 51A).',
      },
    ],
  },
];

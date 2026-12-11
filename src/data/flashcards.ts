import { Flashcard } from '../types/exam';

export const FLASHCARDS: Flashcard[] = [
  // Ports & Protocols
  { id: 'fc-p1', deck: 'Ports & Protocols', front: 'FTP (Data & Control)', back: 'Port 20 (Data) & Port 21 (Control) — TCP', hint: 'File Transfer Protocol' },
  { id: 'fc-p2', deck: 'Ports & Protocols', front: 'SSH vs Telnet Ports', back: 'SSH = Port 22 (Encrypted) · Telnet = Port 23 (Plaintext)', hint: 'Remote login protocols' },
  { id: 'fc-p3', deck: 'Ports & Protocols', front: 'SMTP Default Port', back: 'Port 25 (TCP) — Sending Outgoing Email', hint: 'Simple Mail Transfer Protocol' },
  { id: 'fc-p4', deck: 'Ports & Protocols', front: 'DNS Default Port', back: 'Port 53 (UDP for queries, TCP for zone transfers)', hint: 'Domain Name to IP Resolution' },
  { id: 'fc-p5', deck: 'Ports & Protocols', front: 'DHCP Server / Client Ports', back: 'Port 67 (Server) & Port 68 (Client) — UDP (DORA process)', hint: 'Dynamic IP assignment' },
  { id: 'fc-p6', deck: 'Ports & Protocols', front: 'HTTP vs HTTPS Ports', back: 'HTTP = Port 80 · HTTPS = Port 443 (SSL/TLS)', hint: 'Web protocols' },
  { id: 'fc-p7', deck: 'Ports & Protocols', front: 'POP3 vs IMAP Ports', back: 'POP3 = Port 110 · IMAP = Port 143 (Receiving email)', hint: 'Email retrieval protocols' },
  { id: 'fc-p8', deck: 'Ports & Protocols', front: 'ARP vs ICMP', back: 'ARP resolves IP -> MAC address · ICMP handles ping/tracert diagnostics', hint: 'Network layer helper protocols' },

  // OSI Layers
  { id: 'fc-o1', deck: 'OSI Layers', front: 'Layer 1 — Physical', back: 'PDU: Bits · Devices: Hub, Repeater · Raw bit transmission over cables/radio', hint: 'Lowest OSI layer' },
  { id: 'fc-o2', deck: 'OSI Layers', front: 'Layer 2 — Data Link', back: 'PDU: Frames · Devices: Switch, Bridge · 48-bit MAC addressing & CRC error detection', hint: 'Ethernet 802.3 & Wi-Fi 802.11' },
  { id: 'fc-o3', deck: 'OSI Layers', front: 'Layer 3 — Network', back: 'PDU: Packets · Device: Router · Logical IP addressing & Routing (IP, ICMP, OSPF)', hint: 'Separates broadcast domains' },
  { id: 'fc-o4', deck: 'OSI Layers', front: 'Layer 4 — Transport', back: 'PDU: Segments/Datagrams · Protocols: TCP, UDP · End-to-end delivery & Port numbers', hint: 'Process-to-process delivery' },
  { id: 'fc-o5', deck: 'OSI Layers', front: 'Layer 5 — Session', back: 'PDU: Data · Establishes, synchronizes (checkpoints), and terminates sessions', hint: 'Dialog control layer' },
  { id: 'fc-o6', deck: 'OSI Layers', front: 'Layer 6 — Presentation', back: 'PDU: Data · Encryption/Decryption, Compression, Character Translation (ASCII/UTF-8)', hint: 'Syntax & encryption layer' },
  { id: 'fc-o7', deck: 'OSI Layers', front: 'Layer 7 — Application', back: 'PDU: Data · End-user network services: HTTP, HTTPS, FTP, SMTP, DNS, DHCP', hint: 'Closest to the user' },

  // Big-O & DSA
  { id: 'fc-d1', deck: 'Big-O & DSA', front: 'Binary Search Complexity', back: 'Best: O(1) · Average/Worst: O(log n) · Requires a SORTED array', hint: 'Divide & Conquer searching' },
  { id: 'fc-d2', deck: 'Big-O & DSA', front: 'Quick Sort Complexity', back: 'Best/Avg: O(n log n) · Worst: O(n²) · In-place, UNSTABLE', hint: 'Worst case when already sorted with poor pivot' },
  { id: 'fc-d3', deck: 'Big-O & DSA', front: 'Merge Sort Complexity', back: 'Always O(n log n) (Best/Avg/Worst) · Space: O(n) · STABLE', hint: 'Guaranteed n log n sorting' },
  { id: 'fc-d4', deck: 'Big-O & DSA', front: 'Bubble Sort Complexity', back: 'Best: O(n) (optimized flag) · Avg/Worst: O(n²) · Space: O(1) · STABLE', hint: 'Adjacent element swapping' },
  { id: 'fc-d5', deck: 'Big-O & DSA', front: 'BFS vs DFS Data Structures', back: 'BFS uses Queue (shortest unweighted path) · DFS uses Stack / Recursion', hint: 'Graph traversal structures' },
  { id: 'fc-d6', deck: 'Big-O & DSA', front: 'BST Inorder Traversal', back: 'Left -> Root -> Right · Always produces keys in SORTED ascending order', hint: 'Binary Search Tree property' },
  { id: 'fc-d7', deck: 'Big-O & DSA', front: 'Hash Table Lookup', back: 'Average: O(1) · Worst (all collisions): O(n)', hint: 'Chaining or Open Addressing' },

  // CLI & Scripting
  { id: 'fc-c1', deck: 'CLI & Scripting', front: 'chmod 755 file.sh', back: 'Owner: rwx (7) · Group: r-x (5) · Others: r-x (5) [r=4, w=2, x=1]', hint: 'Linux octal permission' },
  { id: 'fc-c2', deck: 'CLI & Scripting', front: 'grep -i "error" log.txt', back: 'Searches for "error" case-insensitively inside log.txt (Linux)', hint: 'Global Regular Expression Print' },
  { id: 'fc-c3', deck: 'CLI & Scripting', front: 'ipconfig /flushdns', back: 'Clears the local Windows DNS resolver cache', hint: 'Windows network troubleshooting' },
  { id: 'fc-c4', deck: 'CLI & Scripting', front: 'sfc /scannow', back: 'Windows System File Checker — scans and repairs corrupted OS files', hint: 'Windows maintenance command' },
  { id: 'fc-c5', deck: 'CLI & Scripting', front: 'ping 127.0.0.1', back: 'Loopback test — verifies the local computer TCP/IP stack is functioning', hint: 'Localhost diagnostic' },
  { id: 'fc-c6', deck: 'CLI & Scripting', front: '#!/bin/bash vs @echo off', back: '#!/bin/bash = Linux Bash shebang · @echo off = Windows Batch (.bat) silent mode', hint: 'Script headers' },
  { id: 'fc-c7', deck: 'CLI & Scripting', front: 'df -h vs du -sh', back: 'df -h = Free disk space on filesystems · du -sh = Disk space used by a folder', hint: 'Linux disk utilities' },

  // MS Office Shortcuts
  { id: 'fc-m1', deck: 'MS Office Shortcuts', front: 'Ctrl + K (Word / Excel / PPT)', back: 'Insert Hyperlink', hint: 'Common Office shortcut' },
  { id: 'fc-m2', deck: 'MS Office Shortcuts', front: 'F5 vs Shift + F5 (PowerPoint)', back: 'F5 = Start Slideshow from Slide 1 · Shift+F5 = Start from Current Slide', hint: 'Presentation mode' },
  { id: 'fc-m3', deck: 'MS Office Shortcuts', front: 'Ctrl + M vs Ctrl + N (PowerPoint)', back: 'Ctrl+M = Insert New Slide · Ctrl+N = Create New Presentation', hint: 'Very common exam trap!' },
  { id: 'fc-m4', deck: 'MS Office Shortcuts', front: 'F4 Key in Excel Formula', back: 'Cycles cell reference between Relative (A1), Absolute ($A$1), and Mixed ($A1/A$1)', hint: 'Locking cells in Excel' },
  { id: 'fc-m5', deck: 'MS Office Shortcuts', front: 'COUNT() vs COUNTA() in Excel', back: 'COUNT() = numeric cells only · COUNTA() = all non-empty cells (text + numbers)', hint: 'Excel function difference' },
  { id: 'fc-m6', deck: 'MS Office Shortcuts', front: 'F7 & F12 in MS Word', back: 'F7 = Spelling & Grammar Check · F12 = Save As dialog', hint: 'Function keys in Office' },
  { id: 'fc-m7', deck: 'MS Office Shortcuts', front: 'Ctrl + E & Ctrl + J (MS Word)', back: 'Ctrl+E = Center Align · Ctrl+J = Justify Align', hint: 'Paragraph alignment' },
];

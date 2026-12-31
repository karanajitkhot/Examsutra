export const SAMPLE_SUBJECTS = {
  'operating-systems': {
    id: 'operating-systems',
    code: 'CS-304',
    name: 'Operating Systems',
    stream: 'Engineering & Technology',
    university: 'Delhi Technological University / State Technical Universities',
    course: 'B.Tech / B.E.',
    branch: 'Computer Science & Engineering',
    semester: 'Semester 5',
    papersAnalyzedCount: 5,
    paperYears: ['2019 Winter', '2020 Winter', '2021 Summer', '2022 Winter', '2023 Winter'],
    totalQuestionsExtracted: 68,
    uniqueQuestionsCount: 34,
    repeatQuestionRatio: '48.5%',
    strategicPreparednessIndex: 92,
    
    units: [
      {
        id: 'unit-1',
        number: 'Unit I',
        name: 'OS Architecture & System Calls',
        marksShare: 14,
        historicalFrequency: 18,
        questionCount: 6,
        vitalTopics: ['Dual mode operation', 'System calls execution', 'Microkernel vs Monolithic'],
        trend: 'Stable',
        recommendedHours: 5,
        priority: 'Medium'
      },
      {
        id: 'unit-2',
        number: 'Unit II',
        name: 'Process Scheduling & CPU Algorithms',
        marksShare: 26,
        historicalFrequency: 28,
        questionCount: 8,
        vitalTopics: ['Round Robin & SRTF numericals', 'Process State Diagram', 'Context Switching'],
        trend: 'Rising',
        recommendedHours: 10,
        priority: 'High'
      },
      {
        id: 'unit-3',
        number: 'Unit III',
        name: 'Process Synchronization & Deadlocks',
        marksShare: 24,
        historicalFrequency: 24,
        questionCount: 7,
        vitalTopics: ["Banker's Algorithm", 'Dining Philosophers / Producer Consumer', 'Semaphore implementation'],
        trend: 'High Recurrence',
        recommendedHours: 9,
        priority: 'High'
      },
      {
        id: 'unit-4',
        number: 'Unit IV',
        name: 'Memory Management & Virtual Memory',
        marksShare: 24,
        historicalFrequency: 20,
        questionCount: 8,
        vitalTopics: ['Paging vs Segmentation', 'LRU / Optimal Page Replacement', 'Thrashing & Working Set'],
        trend: 'Predictable',
        recommendedHours: 9,
        priority: 'High'
      },
      {
        id: 'unit-5',
        number: 'Unit V',
        name: 'Storage, File Systems & Disk Scheduling',
        marksShare: 12,
        historicalFrequency: 10,
        questionCount: 5,
        vitalTopics: ['SSTF & SCAN disk scheduling numericals', 'Indexed Allocation', 'RAID Levels'],
        trend: 'Formulaic',
        recommendedHours: 4,
        priority: 'Low'
      }
    ],

    questions: [
      {
        id: 'q-101',
        number: 'Q1',
        text: 'Explain Banker\'s Algorithm for Deadlock Avoidance. Given an allocation matrix and available resources vector, demonstrate safety state determination with a step-by-step trace.',
        unitId: 'unit-3',
        unitName: 'Unit III: Synchronization & Deadlocks',
        marks: 10,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears Every 1.2 Years)',
        appearancesCount: 4,
        years: ['2019', '2021', '2022', '2023'],
        type: 'Descriptive + Numerical',
        recurrenceScore: 96,
        tags: ['Deadlocks', "Banker's Algorithm", 'Safety State', 'Must-Prepare'],
        modelAnswer: {
          shortAnswer: "The Banker's Algorithm is a deadlock avoidance algorithm developed by Edsger Dijkstra. For every resource request, it simulates the allocation to test whether granting it leaves the system in a 'Safe State' (where a safe sequence of processes exists to finish all tasks). If safe, allocation proceeds; otherwise, the process waits.",
          mediumAnswer: "The Banker's algorithm tests for safety by simulating the allocation of predetermined maximum possible amounts of all resources, and then makes an 's-state' check.\n\nKey Data Structures:\n1. Available[m]: Available instances per resource.\n2. Max[n][m]: Maximum demand of each process.\n3. Allocation[n][m]: Currently allocated instances.\n4. Need[n][m] = Max[n][m] - Allocation[n][m].\n\nSafety Algorithm:\n1. Work = Available, Finish[i] = false.\n2. Find process i where Finish[i] == false and Need[i] <= Work. If none, go to 4.\n3. Work = Work + Allocation[i], Finish[i] = true, repeat step 2.\n4. If all Finish[i] == true, system is in Safe State.",
          detailedAnswer: "1. Theoretical Foundation: Edsger Dijkstra developed Banker's Algorithm modeled after a banker who never commits cash such that he cannot satisfy at least one client.\n2. Formulations: Need = Max - Allocation.\n3. Safety and Resource-Request algorithms ensure safety.\n4. Limitations: Requires knowing maximum resource demands in advance, processes must be independent, and total resource count must be fixed.",
          keywords: ['Safe State', 'Safe Sequence', 'Need Matrix (Max - Allocation)', 'Work Vector Rollback', 'Deadlock Avoidance'],
          examinerChecklist: ['State Need = Max - Allocation', 'Present both Safety & Resource-Request algorithms', 'Emphasize that system must roll back if tentative allocation is unsafe'],
          diagramSuggestion: 'Flowchart: Request <= Need? -> Request <= Available? -> Tentative Allocation -> Safe State Check.'
        }
      },
      {
        id: 'q-102',
        number: 'Q2',
        text: 'Distinguish between Paging and Segmentation memory management schemes on the basis of programmer view, hardware support, fragmentation types and address translation mechanics.',
        unitId: 'unit-4',
        unitName: 'Unit IV: Memory Management',
        marks: 8,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears Every 1.3 Years)',
        appearancesCount: 4,
        years: ['2019', '2020', '2022', '2023'],
        type: 'Comparison & Conceptual',
        recurrenceScore: 94,
        tags: ['Virtual Memory', 'Paging', 'Segmentation', 'Fragmentation'],
        modelAnswer: {
          shortAnswer: "Paging divides physical memory into fixed-size frames and logical memory into pages, eliminating external fragmentation but causing internal fragmentation. Segmentation divides memory into variable-sized logical units (functions, stack), avoiding internal fragmentation but suffering from external fragmentation.",
          mediumAnswer: "Comparison:\n1. Block Size: Paging uses fixed blocks (4KB); Segmentation uses variable logical segments.\n2. Programmer View: Paging is invisible; Segmentation matches the programmer's modular code view.\n3. Address Translation: Paging = Page # (p) + Offset (d); Segmentation = Segment # (s) + Offset (d) with hardware bound check (d < Limit).\n4. Fragmentation: Paging causes internal; Segmentation causes external fragmentation.",
          detailedAnswer: "Full architectural breakdown with side-by-side translation hardware diagrams and combination into Paged Segmentation.",
          keywords: ['Fixed Frames', 'Variable Segments', 'Internal vs External Fragmentation', 'Offset < Limit Bound Check'],
          examinerChecklist: ['Both translation schematics', 'Check offset < limit in segmentation', 'Internal vs external fragmentation contrast'],
          diagramSuggestion: 'Side-by-side Page Table vs Segment Table hardware address translation schematics.'
        }
      },
      {
        id: 'q-103',
        number: 'Q3',
        text: 'Given the page reference string: 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 with 3 empty physical frames. Calculate page faults for FIFO, LRU, and Optimal Replacement algorithms. Also explain Belady\'s Anomaly.',
        unitId: 'unit-4',
        unitName: 'Unit IV: Memory Management',
        marks: 10,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears Every Paper)',
        appearancesCount: 5,
        years: ['2019', '2020', '2021', '2022', '2023'],
        type: 'Numerical Problem',
        recurrenceScore: 99,
        tags: ['Virtual Memory', 'Page Replacement', 'FIFO', 'LRU', 'Optimal', "Belady's Anomaly"],
        modelAnswer: {
          shortAnswer: "For 3 frames: FIFO yields 15 faults, LRU yields 12 faults, Optimal yields 9 faults. Belady's Anomaly is where allocating more frames increases page faults under FIFO.",
          mediumAnswer: "Results:\n1. Optimal (OPT): 9 faults (Hits = 11, Hit ratio = 55%). Benchmarks lowest theoretical faults.\n2. LRU: 12 faults (Hits = 8, Hit ratio = 40%). Replaces least recently used page in past history.\n3. FIFO: 15 faults (Hits = 5, Hit ratio = 25%). Replaces oldest loaded page.\n\nBelady's Anomaly occurs with FIFO (e.g. string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 has 9 faults for 3 frames, but 10 faults for 4 frames). Stack algorithms like LRU are immune.",
          detailedAnswer: "Full 3-row x 20-column step-by-step frame allocation table for all three algorithms with Belady anomaly mathematical proof.",
          keywords: ['Cold Page Faults', 'Hit Ratio %', 'Lookahead vs Backward History', "Belady's Anomaly", 'Stack Algorithms'],
          examinerChecklist: ['Complete frame grid for each algorithm', 'State both Faults and Hits', 'Provide Belady anomaly definition and counterexample'],
          diagramSuggestion: 'Three horizontal 3x20 grid tables showing page frame states after each reference.'
        }
      }
    ],

    repeatedClusters: [
      {
        id: 'cluster-1',
        title: "Banker's Algorithm & Deadlock Avoidance",
        totalAppearances: 4,
        frequencyRatio: '80% of Papers',
        unit: 'Unit III: Synchronization & Deadlocks',
        representativeQuestion: 'Explain Banker\'s Algorithm for Deadlock Avoidance with Safety Algorithm and numerical example.',
        variations: [
          { year: '2023', session: 'Winter', text: 'Given Allocation and Max matrices, determine if system is safe. If P1 requests (1, 0, 2), can it be granted?', marks: 10 },
          { year: '2022', session: 'Winter', text: 'What is a Safe State? Describe Banker\'s algorithm with neat flowchart.', marks: 8 },
          { year: '2021', session: 'Summer', text: 'Explain deadlock avoidance vs prevention. Discuss Banker\'s algorithm step-by-step.', marks: 10 },
          { year: '2019', session: 'Winter', text: 'Illustrate Banker\'s algorithm with safety test and resource-request algorithm.', marks: 10 }
        ],
        sutraInsight: "Universities alternate between numerical matrix calculation in even years and theoretical algorithm derivation in odd years."
      }
    ],

    revisionNotes: [
      {
        id: 'note-1',
        title: 'Golden Formula Sheet: CPU Scheduling & Metrics',
        unit: 'Unit II',
        category: 'Formulas & Definitions',
        summary: 'Essential formulas for Gantt charts and turnaround timing.',
        content: `### 1. Turnaround Time (TAT)
$$\\text{TAT} = \\text{Completion Time (CT)} - \\text{Arrival Time (AT)}$$

### 2. Waiting Time (WT)
$$\\text{WT} = \\text{Turnaround Time (TAT)} - \\text{Burst Time (BT)}$$

### 3. Response Time (RT)
$$\\text{RT} = \\text{First CPU Time Allocation} - \\text{Arrival Time (AT)}$$`
      }
    ]
  },

  'data-structures': {
    id: 'data-structures',
    code: 'CS-201',
    name: 'Data Structures & Algorithms',
    stream: 'Engineering & Technology',
    university: 'State & Central Engineering Universities',
    course: 'B.Tech / B.E. / BCA',
    branch: 'Computer Science & Information Technology',
    semester: 'Semester 3',
    papersAnalyzedCount: 5,
    paperYears: ['2019 Winter', '2020 Winter', '2021 Summer', '2022 Winter', '2023 Winter'],
    totalQuestionsExtracted: 65,
    uniqueQuestionsCount: 31,
    repeatQuestionRatio: '52.3%',
    strategicPreparednessIndex: 94,

    units: [
      { id: 'ds-u1', number: 'Unit I', name: 'Asymptotic Analysis & Linear Lists', marksShare: 16, historicalFrequency: 18, questionCount: 5, vitalTopics: ['Big-O / Omega / Theta notations', 'Singly vs Doubly Linked List', 'Polynomial addition'], trend: 'Stable', recommendedHours: 5, priority: 'Medium' },
      { id: 'ds-u2', number: 'Unit II', name: 'Stacks, Queues & Recursion', marksShare: 22, historicalFrequency: 24, questionCount: 7, vitalTopics: ['Infix to Postfix conversion with stack', 'Circular Queue with modulo arithmetic', 'Tower of Hanoi recursion'], trend: 'High Recurrence', recommendedHours: 8, priority: 'High' },
      { id: 'ds-u3', number: 'Unit III', name: 'Non-Linear: Trees, BST & AVL Balance', marksShare: 28, historicalFrequency: 28, questionCount: 9, vitalTopics: ['AVL Tree Rotations (LL, RR, LR, RL)', 'Tree Traversals (Inorder, Preorder, Postorder)', 'BST deletion cases'], trend: 'Crucial (Every Year)', recommendedHours: 12, priority: 'High' },
      { id: 'ds-u4', number: 'Unit IV', name: 'Graphs & Shortest Path Algorithms', marksShare: 20, historicalFrequency: 18, questionCount: 6, vitalTopics: ["Dijkstra's Shortest Path", "Prim's vs Kruskal's MST", 'BFS vs DFS graph traversal'], trend: 'Predictable', recommendedHours: 8, priority: 'High' },
      { id: 'ds-u5', number: 'Unit V', name: 'Sorting, Searching & Hashing', marksShare: 14, historicalFrequency: 12, questionCount: 4, vitalTopics: ['Quick Sort partition trace & worst case', 'Linear Probing vs Chaining in Hashing', 'Heap Sort heapify algorithm'], trend: 'Formulaic', recommendedHours: 5, priority: 'Medium' }
    ],

    questions: [
      {
        id: 'q-ds-1',
        number: 'Q1',
        text: 'Explain AVL Tree Rotations. Insert the following sequence of keys into an initially empty AVL tree and show balance factors and rebalancing at each step: 10, 20, 30, 40, 50, 25.',
        unitId: 'ds-u3',
        unitName: 'Unit III: Trees & AVL',
        marks: 10,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears 5/5 Papers)',
        appearancesCount: 5,
        years: ['2019', '2020', '2021', '2022', '2023'],
        type: 'Numerical / Trace',
        recurrenceScore: 98,
        tags: ['AVL Tree', 'Balance Factor', 'Rotations', 'Binary Search Tree'],
        modelAnswer: {
          shortAnswer: "An AVL tree is a self-balancing Binary Search Tree where the Balance Factor (Height of Left Subtree - Height of Right Subtree) for any node is strictly in {-1, 0, +1}. When an insertion causes an imbalance, one of four rotations restores equilibrium: LL (single right), RR (single left), LR (left-right), or RL (right-left).",
          mediumAnswer: "AVL Tree Mechanics:\n1. Balance Factor: BF(node) = Height(Left) - Height(Right).\n2. Four Rotation Scenarios:\n   - LL: Inserted into left subtree of left child. Fixed by Single Right Rotation.\n   - RR: Inserted into right subtree of right child. Fixed by Single Left Rotation.\n   - LR: Inserted into right subtree of left child. Fixed by Left rotation on child, then Right rotation on root.\n   - RL: Inserted into left subtree of right child. Fixed by Right rotation on child, then Left rotation on root.\n\nTrace for 10, 20, 30, 40, 50, 25:\n- Insert 10, 20, 30: Node 10 has BF=-2. Perform RR (Left rotate about 10). Root becomes 20.\n- Insert 40, 50: Node 30 has BF=-2. Perform RR (Left rotate about 30).\n- Insert 25: Node 20 has BF=-2. Perform RL rotation. Final balanced tree has root 30.",
          detailedAnswer: "1. Definition & Height Guarantee: AVL trees guarantee worst-case O(log n) search, insert, and delete operations by maintaining tree height h <= 1.44 log2(n).\n2. Step-by-step diagrammatic insertion for all 6 integers with explicit balance factor annotations at every node.",
          keywords: ['Balance Factor BF = h_L - h_R', 'LL, RR, LR, RL Rotations', 'O(log n) Height Bound', 'Subtree Height Recomputation'],
          examinerChecklist: ['State Balance Factor formula', 'Write balance factor next to EVERY node in EVERY step', 'Name the specific rotation applied at each imbalance'],
          diagramSuggestion: 'Draw the tree after each insertion step showing the pivot node and rotated subtree.'
        }
      },
      {
        id: 'q-ds-2',
        number: 'Q2',
        text: 'Given an infix expression: (A + B) * (C - D) / (E + F ^ G). Convert it into Postfix notation using a Stack, showing the step-by-step contents of the stack and output string at each token.',
        unitId: 'ds-u2',
        unitName: 'Unit II: Stacks & Queues',
        marks: 8,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears 4/5 Papers)',
        appearancesCount: 4,
        years: ['2019', '2021', '2022', '2023'],
        type: 'Algorithmic Trace',
        recurrenceScore: 94,
        tags: ['Stack', 'Infix to Postfix', 'Operator Precedence', 'Associativity'],
        modelAnswer: {
          shortAnswer: "Infix to Postfix conversion processes tokens left to right: operands are appended directly to the output string, while operators are pushed onto a stack based on precedence and associativity rules. Closing parentheses pop all operators until the matching opening parenthesis.",
          mediumAnswer: "Operator Precedence Rules:\n1. Parentheses: () [Highest]\n2. Exponentiation: ^ [Precedence 3, Right-to-Left associativity]\n3. Multiplication/Division: *, / [Precedence 2, Left-to-Right associativity]\n4. Addition/Subtraction: +, - [Precedence 1, Left-to-Right associativity]\n\nResult for (A + B) * (C - D) / (E + F ^ G):\nFinal Postfix: A B + C D - * E F G ^ + /",
          detailedAnswer: "Construct a 4-column trace table with columns: [Token Scanned], [Stack Contents], [Postfix Expression], [Action / Reason]. Show all 19 token steps clearly.",
          keywords: ['Operator Precedence', 'Associativity (Left vs Right)', 'Stack Top Comparison', 'Parentheses Matching'],
          examinerChecklist: ['Create a formal tabular trace with all 4 columns', 'Highlight that ^ has right-to-left associativity', 'Final output string clearly highlighted in a box'],
          diagramSuggestion: 'Tabular 4-column execution trace.'
        }
      },
      {
        id: 'q-ds-3',
        number: 'Q3',
        text: 'Explain Dijkstra\'s Algorithm for finding the Single Source Shortest Path in a weighted directed graph. Demonstrate with a graph having at least 5 vertices. What is its time complexity with adjacency list and min-heap?',
        unitId: 'ds-u4',
        unitName: 'Unit IV: Graphs & Paths',
        marks: 10,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears 4/5 Papers)',
        appearancesCount: 4,
        years: ['2020', '2021', '2022', '2023'],
        type: 'Algorithm + Trace',
        recurrenceScore: 92,
        tags: ["Dijkstra's Algorithm", 'Greedy Method', 'Shortest Path', 'Min-Heap Complexity'],
        modelAnswer: {
          shortAnswer: "Dijkstra's Algorithm finds the shortest path from a single source vertex to all other vertices in a weighted graph with non-negative edge weights using a Greedy approach. It repeatedly selects the unvisited vertex with minimum tentative distance, updates distances to its neighbors (relaxation), and marks it visited.",
          mediumAnswer: "Relaxation Condition:\nIf dist[u] + weight(u, v) < dist[v], then dist[v] = dist[u] + weight(u, v).\n\nTime Complexity:\n- With Adjacency Matrix: O(V^2)\n- With Adjacency List & Min-Heap (Priority Queue): O((V + E) log V)\n\nLimitation: Fails with negative edge weights (Bellman-Ford is needed instead).",
          detailedAnswer: "Complete pseudocode, step-by-step trace table tracking visited set S and tentative distance vector dist[], followed by formal proof of why negative cycles cause failure.",
          keywords: ['Greedy Strategy', 'Relaxation Step', 'Non-negative edge weights', 'Min-Heap Priority Queue O((V+E) log V)'],
          examinerChecklist: ['State relaxation inequality explicitly', 'Emphasize requirement for non-negative weights', 'Give complexity for both matrix and heap implementations'],
          diagramSuggestion: 'Graph with 5 vertices (A, B, C, D, E) and tabular iteration trace showing dist[] evolution.'
        }
      }
    ],

    repeatedClusters: [
      {
        id: 'cluster-ds-1',
        title: "AVL Tree Rotations & Balanced BST Construction",
        totalAppearances: 5,
        frequencyRatio: '100% of Papers',
        unit: 'Unit III: Non-Linear Trees',
        representativeQuestion: 'Explain AVL tree rotations. Insert key sequence and show step-by-step rebalancing.',
        variations: [
          { year: '2023', session: 'Winter', text: 'Construct an AVL tree for keys: 14, 17, 11, 7, 53, 4, 13, 12, 8. Show rotations applied.', marks: 10 },
          { year: '2022', session: 'Winter', text: 'What is balance factor in AVL tree? Explain single and double rotations with examples.', marks: 8 },
          { year: '2021', session: 'Summer', text: 'Define AVL tree. Insert 21, 26, 30, 9, 4, 14, 28, 18, 15 and rebalance.', marks: 10 },
          { year: '2020', session: 'Winter', text: 'Compare BST and AVL tree performance. Explain LL, RR, LR, RL rotations.', marks: 8 },
          { year: '2019', session: 'Winter', text: 'Explain AVL tree rebalancing algorithm with rotation diagrams.', marks: 10 }
        ],
        sutraInsight: "AVL tree question is 100% guaranteed in university exams. The key sequence changes, but the requirement to calculate balance factor and execute rotations is constant."
      }
    ],

    revisionNotes: [
      {
        id: 'note-ds-1',
        title: 'Master Algorithm Complexity Matrix',
        unit: 'All Units',
        category: 'Cheat Sheet',
        summary: 'Time and space complexities for sorting, searching, and tree algorithms.',
        content: `| Algorithm | Best Time | Average Time | Worst Time | Space | Stable? |
|---|---|---|---|---|---|
| **Quick Sort** | $O(n \\log n)$ | $O(n \\log n)$ | $O(n^2)$ | $O(\\log n)$ | No |
| **Merge Sort** | $O(n \\log n)$ | $O(n \\log n)$ | $O(n \\log n)$ | $O(n)$ | Yes |
| **Heap Sort** | $O(n \\log n)$ | $O(n \\log n)$ | $O(n \\log n)$ | $O(1)$ | No |
| **Binary Search** | $O(1)$ | $O(\\log n)$ | $O(\\log n)$ | $O(1)$ | — |
| **AVL Tree Search** | $O(1)$ | $O(\\log n)$ | $O(\\log n)$ | $O(1)$ | — |`
      }
    ]
  },

  'dbms': {
    id: 'dbms',
    code: 'CS-401',
    name: 'Database Management Systems',
    stream: 'Engineering & Technology',
    university: 'State & Central Engineering Universities',
    course: 'B.Tech / B.E. / MCA',
    branch: 'Computer Science & Information Technology',
    semester: 'Semester 4',
    papersAnalyzedCount: 5,
    paperYears: ['2019 Winter', '2020 Winter', '2021 Summer', '2022 Winter', '2023 Winter'],
    totalQuestionsExtracted: 62,
    uniqueQuestionsCount: 29,
    repeatQuestionRatio: '53.2%',
    strategicPreparednessIndex: 95,

    units: [
      { id: 'db-u1', number: 'Unit I', name: 'Database Architecture & ER Modeling', marksShare: 14, historicalFrequency: 16, questionCount: 5, vitalTopics: ['3-Schema Architecture', 'ER to Relational mapping', 'Generalization vs Specialization'], trend: 'Stable', recommendedHours: 5, priority: 'Medium' },
      { id: 'db-u2', number: 'Unit II', name: 'Relational Model, Algebra & SQL', marksShare: 24, historicalFrequency: 24, questionCount: 7, vitalTopics: ['Relational Algebra operators (Join, Division)', 'Correlated Subqueries & Group By', 'Integrity Constraints'], trend: 'High Recurrence', recommendedHours: 9, priority: 'High' },
      { id: 'db-u3', number: 'Unit III', name: 'Relational Database Design & Normalization', marksShare: 28, historicalFrequency: 30, questionCount: 8, vitalTopics: ['1NF, 2NF, 3NF, BCNF decompositions', 'Lossless Join & Dependency Preservation', 'Closure of Functional Dependencies'], trend: 'Crucial (Every Year)', recommendedHours: 12, priority: 'High' },
      { id: 'db-u4', number: 'Unit IV', name: 'Transactions, ACID & Concurrency', marksShare: 22, historicalFrequency: 20, questionCount: 6, vitalTopics: ['Conflict Serializability & Precedence Graph', 'Two-Phase Locking (2PL)', 'ACID Properties & Write-Ahead Logging'], trend: 'Predictable', recommendedHours: 8, priority: 'High' },
      { id: 'db-u5', number: 'Unit V', name: 'Indexing, B+ Trees & Query Optimization', marksShare: 12, historicalFrequency: 10, questionCount: 3, vitalTopics: ['B+ Tree insertion & deletion', 'Clustered vs Non-Clustered Index', 'Heuristic Query Optimization'], trend: 'Formulaic', recommendedHours: 4, priority: 'Low' }
    ],

    questions: [
      {
        id: 'q-db-1',
        number: 'Q1',
        text: 'Explain Normalization in Relational Databases. Define 1NF, 2NF, 3NF, and BCNF with suitable examples. Given relation R(A, B, C, D, E) with functional dependencies {A -> BC, CD -> E, B -> D, E -> A}, find the candidate keys and determine the highest normal form.',
        unitId: 'db-u3',
        unitName: 'Unit III: Normalization',
        marks: 10,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears 5/5 Papers)',
        appearancesCount: 5,
        years: ['2019', '2020', '2021', '2022', '2023'],
        type: 'Descriptive + Numerical',
        recurrenceScore: 99,
        tags: ['Normalization', 'Candidate Keys', '3NF vs BCNF', 'Lossless Decomposition'],
        modelAnswer: {
          shortAnswer: "Normalization organizes database tables to reduce data redundancy and eliminate insert, update, and delete anomalies. 1NF eliminates repeating groups. 2NF removes partial dependency. 3NF removes transitive dependency. BCNF requires that for every functional dependency X -> Y, X must be a superkey.",
          mediumAnswer: "Normal Forms Definitions:\n1. 1NF: Atomic values only, no repeating groups.\n2. 2NF: In 1NF and no non-prime attribute is partially dependent on any candidate key.\n3. 3NF: In 2NF and for every X -> Y, either X is a superkey or Y is a prime attribute.\n4. BCNF: In 3NF and for every non-trivial X -> Y, X MUST be a superkey.\n\nNumerical Solution:\n1. Attribute Closure of A: A+ = {A, B, C, D, E}. A is Candidate Key.\n2. Attribute Closure of E: E+ = {E, A, B, C, D}. E is Candidate Key.\n3. Attribute Closure of CD: (CD)+ = {C, D, E, A, B}. CD is Candidate Key.\n4. For B -> D: B is not a superkey, but D is part of candidate key CD (prime attribute). Hence it satisfies 3NF, but violates BCNF. Highest normal form is 3NF.",
          detailedAnswer: "Full explanation of insertion, update, and deletion anomalies followed by formal definitions and lossless join decomposition algorithm.",
          keywords: ['Attribute Closure (X+)', 'Prime vs Non-Prime Attributes', 'Partial Dependency', 'Transitive Dependency', 'Superkey in BCNF'],
          examinerChecklist: ['Compute attribute closure step-by-step', 'Identify all candidate keys: A, E, CD', 'Verify B -> D against 3NF and BCNF definitions'],
          diagramSuggestion: 'Attribute closure dependency arrow diagram and decomposition hierarchy tree.'
        }
      },
      {
        id: 'q-db-2',
        number: 'Q2',
        text: 'What is Conflict Serializability? Construct a Precedence Graph (Serialization Graph) for the given concurrent transaction schedule to determine whether it is conflict serializable. If serializable, state the equivalent serial schedule.',
        unitId: 'db-u4',
        unitName: 'Unit IV: Transactions & Concurrency',
        marks: 8,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears 4/5 Papers)',
        appearancesCount: 4,
        years: ['2019', '2020', '2022', '2023'],
        type: 'Analytical Trace',
        recurrenceScore: 93,
        tags: ['Transactions', 'Conflict Serializability', 'Precedence Graph', 'Topological Sort'],
        modelAnswer: {
          shortAnswer: "A schedule is conflict serializable if it is conflict equivalent to a serial schedule. Two operations conflict if they belong to different transactions, access the same data item, and at least one is a write operation. A schedule is conflict serializable if and only if its Precedence Graph has no cycles.",
          mediumAnswer: "Conflicting Operations:\n1. Read(X) - Write(X)\n2. Write(X) - Read(X)\n3. Write(X) - Write(X)\n\nPrecedence Graph Rules:\n- Node for each transaction Ti.\n- Directed edge Ti -> Tj if an operation of Ti conflicts with and occurs before an operation of Tj.\n- Cycle Check: If graph is a Directed Acyclic Graph (DAG), schedule is serializable. Equivalent order is obtained via Topological Sort.",
          detailedAnswer: "Full derivation with conflicting pair identification table and topological sort step.",
          keywords: ['Conflicting Operations (Read-Write, Write-Write)', 'Precedence Graph', 'Cycle Detection (DAG)', 'Topological Sorting'],
          examinerChecklist: ['List all conflicting operation pairs with timestamps', 'Draw precedence graph with directed arrows', 'State topological sort order'],
          diagramSuggestion: 'Directed graph with transaction nodes T1, T2, T3 showing edges and absence of cycle.'
        }
      }
    ],

    repeatedClusters: [
      {
        id: 'cluster-db-1',
        title: "Relational Normalization & Functional Dependency Decomposition",
        totalAppearances: 5,
        frequencyRatio: '100% of Papers',
        unit: 'Unit III: Normalization',
        representativeQuestion: 'Find candidate keys and highest normal form for given relation R and dependencies.',
        variations: [
          { year: '2023', session: 'Winter', text: 'Given R(A,B,C,D,E,F) with F={AB->C, C->D, D->E, E->F}. Decompose into 3NF and check dependency preservation.', marks: 10 },
          { year: '2022', session: 'Winter', text: 'Explain BCNF. How does it differ from 3NF? Prove with counterexample.', marks: 8 },
          { year: '2021', session: 'Summer', text: 'State Armstrong axioms for functional dependencies. Find minimal cover and decompose.', marks: 10 },
          { year: '2020', session: 'Winter', text: 'Define 1NF, 2NF, 3NF, BCNF. Explain update anomalies with examples.', marks: 10 }
        ],
        sutraInsight: "Every examination paper features either a candidate key closure calculation or a 3NF/BCNF decomposition problem worth 10 marks."
      }
    ],

    revisionNotes: [
      {
        id: 'note-db-1',
        title: 'ACID Properties & Implementation Map',
        unit: 'Unit IV',
        category: 'Core Concepts',
        summary: 'How each ACID property is guaranteed by the DBMS engine.',
        content: `| Property | Meaning | Subsystem Implementing It |
|---|---|---|
| **Atomicity** | All or nothing execution | Recovery Manager (Undo Log) |
| **Consistency** | Preserves database integrity constraints | Application + DBMS Constraints |
| **Isolation** | Uncommitted changes hidden from concurrent transactions | Concurrency Control (2PL, Locks) |
| **Durability** | Committed updates survive crashes permanently | Recovery Manager (Redo Log / WAL) |`
      }
    ]
  },

  'constitutional-law': {
    id: 'constitutional-law',
    code: 'LAW-101',
    name: 'Constitutional Law of India',
    stream: 'Law & Legal Studies',
    university: 'Bar Council of India / National Law Universities & State Universities',
    course: 'LL.B (3-Year) / B.A. LL.B (5-Year)',
    branch: 'Faculty of Law',
    semester: 'Semester 2',
    papersAnalyzedCount: 5,
    paperYears: ['2019 Annual', '2020 Annual', '2021 Annual', '2022 Annual', '2023 Annual'],
    totalQuestionsExtracted: 50,
    uniqueQuestionsCount: 24,
    repeatQuestionRatio: '58.0%',
    strategicPreparednessIndex: 96,

    units: [
      { id: 'law-u1', number: 'Unit I', name: 'Preamble & Basic Structure Doctrine', marksShare: 20, historicalFrequency: 22, questionCount: 5, vitalTopics: ['Kesavananda Bharati case analysis', 'Secularism & Socialist ideals', 'Amendability of Constitution under Art. 368'], trend: 'Anchor Question', recommendedHours: 8, priority: 'High' },
      { id: 'law-u2', number: 'Unit II', name: 'Fundamental Rights: Equality (Arts. 14–18)', marksShare: 24, historicalFrequency: 26, questionCount: 6, vitalTopics: ['Doctrine of Reasonable Classification vs Arbitrariness (E.P. Royappa)', 'Affirmative Action & Reservations (Art. 15 & 16)', 'Abolition of Untouchability (Art. 17)'], trend: 'High Recurrence', recommendedHours: 10, priority: 'High' },
      { id: 'law-u3', number: 'Unit III', name: 'Fundamental Freedoms & Right to Life (Arts. 19 & 21)', marksShare: 28, historicalFrequency: 30, questionCount: 7, vitalTopics: ['Expansion of Article 21 (Maneka Gandhi doctrine)', 'Right to Privacy (K.S. Puttaswamy)', 'Reasonable Restrictions on Speech (Art. 19(2))'], trend: 'Crucial (Every Year)', recommendedHours: 12, priority: 'High' },
      { id: 'law-u4', number: 'Unit IV', name: 'Directive Principles & Fundamental Duties', marksShare: 14, historicalFrequency: 12, questionCount: 3, vitalTopics: ['Harmonious Construction between FR and DPSP (Minerva Mills)', 'Uniform Civil Code (Art. 44)', 'Enforceability of Fundamental Duties (Art. 51A)'], trend: 'Stable', recommendedHours: 5, priority: 'Medium' },
      { id: 'law-u5', number: 'Unit V', name: 'Writ Jurisdiction & Constitutional Remedies (Arts. 32 & 226)', marksShare: 14, historicalFrequency: 10, questionCount: 3, vitalTopics: ['Habeas Corpus, Mandamus, Quo Warranto, Certiorari, Prohibition', 'Public Interest Litigation (PIL) locus standi', 'Comparison between Art. 32 and Art. 226'], trend: 'Predictable', recommendedHours: 5, priority: 'Medium' }
    ],

    questions: [
      {
        id: 'q-law-1',
        number: 'Q1',
        text: 'Trace the judicial evolution of the "Basic Structure Doctrine" from Shankari Prasad to Kesavananda Bharati and Minerva Mills. Discuss whether Parliament possesses unlimited amending power under Article 368.',
        unitId: 'law-u1',
        unitName: 'Unit I: Basic Structure',
        marks: 20,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears 5/5 Papers)',
        appearancesCount: 5,
        years: ['2019', '2020', '2021', '2022', '2023'],
        type: 'Descriptive Landmark Analysis',
        recurrenceScore: 99,
        tags: ['Basic Structure', 'Article 368', 'Kesavananda Bharati', 'Minerva Mills', 'Judicial Review'],
        modelAnswer: {
          shortAnswer: "The Basic Structure Doctrine, formulated in Kesavananda Bharati v. State of Kerala (1973), holds that while Parliament possesses broad constituent power under Article 368 to amend any provision of the Constitution, it cannot alter, damage, or destroy the core foundational features or 'basic structure' of the Constitution.",
          mediumAnswer: "Judicial Evolution:\n1. Shankari Prasad (1951) & Sajjan Singh (1965): Supreme Court held Constitutional amendments under Art. 368 are not 'law' under Art. 13(2); Parliament had plenary amending power.\n2. Golak Nath (1967): 11-judge bench reversed prior stance; held Fundamental Rights cannot be abridged by amendment.\n3. 24th Amendment (1971): Parliament amended Art. 13 and Art. 368 to override Golak Nath.\n4. Kesavananda Bharati (1973): 13-judge bench overruled Golak Nath but held that amending power is not unlimited. Parliament cannot destroy the 'Basic Structure' (Democracy, Rule of Law, Federalism, Judicial Review, Separation of Powers).\n5. Minerva Mills (1980): Struck down clauses (4) and (5) of Art. 368; affirmed limited amending power itself is a basic feature.",
          detailedAnswer: "Comprehensive 20-mark legal essay analyzing case law chronologically, outlining majority opinions, minority dissents, and contemporary application in the NJAC judgment (2015).",
          keywords: ['Constituent Power vs Legislative Power', 'Article 368 Limitations', 'Basic Features (Rule of Law, Federalism, Judicial Review)', 'Limited Amending Power is Itself Basic Feature'],
          examinerChecklist: ['Chronological case sequence: Shankari Prasad -> Sajjan Singh -> Golak Nath -> Kesavananda -> Indira Gandhi -> Minerva Mills', 'State the 7-6 bench division in Kesavananda Bharati', 'Cite Nani Palkhivala\'s argument on destruction of the framework'],
          diagramSuggestion: 'Timeline roadmap showing judicial push-and-pull between Parliament amendments and Supreme Court rulings.'
        }
      },
      {
        id: 'q-law-2',
        number: 'Q2',
        text: '"Article 21 is the heart and soul of fundamental rights." Trace the expansion of Article 21 from the narrow interpretation in A.K. Gopalan (1950) to the golden triangle doctrine in Maneka Gandhi (1978) and the Right to Privacy in K.S. Puttaswamy (2017).',
        unitId: 'law-u3',
        unitName: 'Unit III: Right to Life',
        marks: 20,
        priority: 'Tier 1',
        priorityLabel: 'Vital (Appears 5/5 Papers)',
        appearancesCount: 5,
        years: ['2019', '2020', '2021', '2022', '2023'],
        type: 'Descriptive Landmark Analysis',
        recurrenceScore: 98,
        tags: ['Article 21', 'Maneka Gandhi', 'Right to Privacy', 'Procedure Established by Law vs Due Process'],
        modelAnswer: {
          shortAnswer: "Article 21 guarantees that 'No person shall be deprived of his life or personal liberty except according to procedure established by law.' In A.K. Gopalan, the Court adopted a literal, mechanical approach. In Maneka Gandhi (1978), the Court revolutionized constitutional jurisprudence by ruling that the procedure must be 'just, fair, and reasonable', effectively importing the American substantive due process doctrine.",
          mediumAnswer: "Transformation Pillars:\n1. A.K. Gopalan (1950): Narrow view. 'Procedure established by law' meant any validly enacted state statute. Articles 19 and 21 were treated as watertight compartments.\n2. Maneka Gandhi (1978): The 'Golden Triangle' doctrine: Articles 14, 19, and 21 are mutually interconnected. Any law depriving personal liberty must satisfy the test of Article 14 (non-arbitrariness) and Article 19 (reasonableness).\n3. Emanating Rights under Art. 21:\n   - Right to Livelihood (Olga Tellis)\n   - Right to Clean Environment (M.C. Mehta)\n   - Right to Speedy Trial (Hussainara Khatoon)\n   - Right to Privacy (K.S. Puttaswamy - 9 Judge Bench, 2017)",
          detailedAnswer: "Full legal analysis tracing textual interpretation, comparative constitutionalism (Due Process clause in US 14th Amendment), and the proportionality test established in Puttaswamy.",
          keywords: ['Procedure Established by Law vs Due Process of Law', 'Golden Triangle (Arts. 14, 19, 21)', 'Just, Fair and Reasonable standard', 'Proportionality Test (Legitimate aim, rational nexus, necessity, balancing)'],
          examinerChecklist: ['Differentiate Gopalan from Maneka Gandhi explicitly', 'Explain the Golden Triangle interrelationship', 'Detail the 4-prong proportionality test from Puttaswamy'],
          diagramSuggestion: 'Venn diagram showing intersection of Articles 14, 19, and 21 forming the core of constitutional liberty.'
        }
      }
    ],

    repeatedClusters: [
      {
        id: 'cluster-law-1',
        title: "Basic Structure Doctrine & Article 368",
        totalAppearances: 5,
        frequencyRatio: '100% of Papers',
        unit: 'Unit I: Basic Structure',
        representativeQuestion: 'Trace judicial evolution of Basic Structure doctrine from Shankari Prasad to Minerva Mills.',
        variations: [
          { year: '2023', session: 'Annual', text: 'Critically examine whether Basic Structure Doctrine creates judicial supremacy over parliamentary democracy.', marks: 20 },
          { year: '2022', session: 'Annual', text: 'Discuss Kesavananda Bharati judgment. What constitutes basic structure?', marks: 20 },
          { year: '2021', session: 'Annual', text: 'Examine amendability of Fundamental Rights with reference to Golak Nath and 24th Amendment.', marks: 20 },
          { year: '2020', session: 'Annual', text: 'Explain doctrine of Basic Structure as settled in Minerva Mills and Waman Rao cases.', marks: 20 }
        ],
        sutraInsight: "Either Question 1 or Question 2 of Section A in Constitutional Law exams is ALWAYS on Basic Structure Doctrine or Article 21. Preparing both secures 40% of the paper marks."
      }
    ],

    revisionNotes: [
      {
        id: 'note-law-1',
        title: 'Master Writ Comparison Table (Articles 32 & 226)',
        unit: 'Unit V',
        category: 'Constitutional Remedies',
        summary: 'The five prerogative writs, their Latin meaning, and grounds of issuance.',
        content: `| Writ | Literal Translation | When Issued | Against Whom |
|---|---|---|---|
| **Habeas Corpus** | "To have the body" | Unlawful detention or imprisonment | State and Private individuals |
| **Mandamus** | "We command" | Failure to perform statutory/public duty | Public officials, bodies, lower courts |
| **Certiorari** | "To be certified" | Quashing orders made without jurisdiction or in excess | Judicial and Quasi-judicial bodies |
| **Prohibition** | "To forbid" | Prevent court from exceeding jurisdiction (preventive) | Lower courts and tribunals |
| **Quo Warranto** | "By what authority" | Challenge usurpation of a public substantive office | Person holding public office |`
      }
    ]
  }
};

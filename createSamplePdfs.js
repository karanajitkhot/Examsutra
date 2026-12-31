import fs from 'fs';
import path from 'path';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

async function createValidPdf(title, subtitle, meta, questions) {
  const pdfDoc = await PDFDocument.create();
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontOblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const page = pdfDoc.addPage([595, 842]); // A4
  const { width, height } = page.getSize();

  // Header
  page.drawText(title, {
    x: 50,
    y: height - 50,
    size: 14,
    font: fontBold,
    color: rgb(0.12, 0.2, 0.16)
  });

  page.drawText(subtitle, {
    x: 50,
    y: height - 70,
    size: 11,
    font: fontBold,
    color: rgb(0.2, 0.2, 0.2)
  });

  page.drawText(meta, {
    x: 50,
    y: height - 90,
    size: 9,
    font: fontRegular,
    color: rgb(0.3, 0.3, 0.3)
  });

  page.drawLine({
    start: { x: 50, y: height - 100 },
    end: { x: width - 50, y: height - 100 },
    thickness: 1,
    color: rgb(0.7, 0.7, 0.7)
  });

  let currentY = height - 125;

  questions.forEach((q, idx) => {
    const qNum = `Q${idx + 1}.`;
    page.drawText(qNum, {
      x: 50,
      y: currentY,
      size: 10,
      font: fontBold,
      color: rgb(0.12, 0.2, 0.16)
    });

    // Word wrap roughly for standard line
    const text = q.text;
    page.drawText(text, {
      x: 75,
      y: currentY,
      size: 9.5,
      font: fontRegular,
      color: rgb(0.15, 0.15, 0.15),
      maxWidth: 400
    });

    const marksStr = `[${q.marks} Marks]`;
    page.drawText(marksStr, {
      x: width - 110,
      y: currentY,
      size: 9.5,
      font: fontBold,
      color: rgb(0.75, 0.4, 0.3)
    });

    currentY -= 48;
  });

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

async function generateSamplePdfs() {
  const dir = path.join(process.cwd(), 'sample-papers');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // OS 2023
  const os2023 = [
    { text: "Explain Banker's Algorithm for Deadlock Avoidance with Safety Algorithm step-by-step.", marks: 10 },
    { text: "Compare Preemptive and Non-Preemptive CPU Scheduling algorithms with Gantt chart examples.", marks: 10 },
    { text: "Differentiate between Paging and Segmentation on basis of address translation and fragmentation.", marks: 8 },
    { text: "Given page reference string, calculate total page faults for FIFO, LRU, and Optimal Replacement.", marks: 10 },
    { text: "What is Critical Section problem? State three mandatory requirements to solve it.", marks: 8 },
    { text: "Explain Dual Mode operation (User mode vs Kernel mode) and how system calls are executed.", marks: 6 }
  ];

  // OS 2022
  const os2022 = [
    { text: "What is a Safe State in deadlocks? Describe Banker's algorithm with resource-request algorithm.", marks: 10 },
    { text: "Explain Round Robin CPU scheduling algorithm with context switching overhead.", marks: 10 },
    { text: "Explain hardware address translation in Paging using Page Table Base Register (PTBR).", marks: 8 },
    { text: "Demonstrate LRU and Optimal page replacement algorithms for 3 frames with reference string.", marks: 10 },
    { text: "Explain Peterson's Solution for two-process Critical Section mutual exclusion.", marks: 8 },
    { text: "Distinguish between Microkernel and Monolithic kernel architectures.", marks: 6 }
  ];

  // OS 2021
  const os2021 = [
    { text: "Distinguish between Deadlock Prevention and Deadlock Avoidance. Discuss Banker's Algorithm.", marks: 10 },
    { text: "Calculate Average Waiting Time and Turnaround Time for Shortest Job First (SJF) and FCFS.", marks: 10 },
    { text: "Explain Thrashing and Working Set Model in virtual memory management.", marks: 8 },
    { text: "Explain Belady's Anomaly with FIFO page replacement counterexample.", marks: 10 },
    { text: "Explain Counting Semaphores and Producer-Consumer bounded buffer problem.", marks: 8 },
    { text: "Discuss SSTF and SCAN disk scheduling algorithms with seek time calculation.", marks: 6 }
  ];

  // Also create a sample set for a completely different subject, e.g. Data Structures & Algorithms
  const dsa2023 = [
    { text: "Explain AVL Tree rotations (LL, RR, LR, RL) with balanced insertion examples.", marks: 10 },
    { text: "Dijkstra's Shortest Path algorithm: Explain with adjacency matrix and step-by-step trace.", marks: 10 },
    { text: "Compare Singly Linked List vs Doubly Linked List in terms of memory overhead and traversal.", marks: 6 },
    { text: "Convert Infix expression to Postfix using Stack and evaluate step-by-step.", marks: 8 },
    { text: "Explain Collision Resolution techniques in Hashing: Chaining vs Open Addressing.", marks: 8 }
  ];

  const dsa2022 = [
    { text: "Construct an AVL Tree by inserting elements and demonstrate balancing rotations.", marks: 10 },
    { text: "Explain Prim's and Kruskal's algorithms for finding Minimum Spanning Tree (MST).", marks: 10 },
    { text: "Explain Circular Queue implementation with front and rear array index wrap-around.", marks: 8 },
    { text: "Implement Stack using Linked List with push and pop operations.", marks: 6 },
    { text: "Quick Sort algorithm: Explain partition function and derive average and worst case time complexity.", marks: 8 }
  ];

  fs.writeFileSync(
    path.join(dir, 'Operating_Systems_2023_Winter.pdf'),
    await createValidPdf(
      'DELHI TECHNOLOGICAL UNIVERSITY - END TERM EXAM 2023',
      'B.Tech V Semester Examination: Operating Systems (CS-304)',
      'Time Allowed: 3 Hours | Max Marks: 100 | Answer all questions.',
      os2023
    )
  );

  fs.writeFileSync(
    path.join(dir, 'Operating_Systems_2022_Winter.pdf'),
    await createValidPdf(
      'DELHI TECHNOLOGICAL UNIVERSITY - END TERM EXAM 2022',
      'B.Tech V Semester Examination: Operating Systems (CS-304)',
      'Time Allowed: 3 Hours | Max Marks: 100 | Answer all questions.',
      os2022
    )
  );

  fs.writeFileSync(
    path.join(dir, 'Operating_Systems_2021_Summer.pdf'),
    await createValidPdf(
      'DELHI TECHNOLOGICAL UNIVERSITY - END TERM EXAM 2021',
      'B.Tech V Semester Examination: Operating Systems (CS-304)',
      'Time Allowed: 3 Hours | Max Marks: 100 | Answer all questions.',
      os2021
    )
  );

  fs.writeFileSync(
    path.join(dir, 'Data_Structures_2023_Winter.pdf'),
    await createValidPdf(
      'STATE TECHNICAL UNIVERSITY - EXAM 2023',
      'B.Tech III Semester Examination: Data Structures & Algorithms (CS-201)',
      'Time Allowed: 3 Hours | Max Marks: 100 | Answer all questions.',
      dsa2023
    )
  );

  fs.writeFileSync(
    path.join(dir, 'Data_Structures_2022_Winter.pdf'),
    await createValidPdf(
      'STATE TECHNICAL UNIVERSITY - EXAM 2022',
      'B.Tech III Semester Examination: Data Structures & Algorithms (CS-201)',
      'Time Allowed: 3 Hours | Max Marks: 100 | Answer all questions.',
      dsa2022
    )
  );

  console.log('Successfully generated valid sample question paper PDFs in sample-papers/');
}

generateSamplePdfs().catch(console.error);

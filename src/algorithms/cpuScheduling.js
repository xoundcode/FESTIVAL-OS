/**
 * FestivalOS CPU Scheduling Simulation Engine
 * Menghasilkan timeline tick-by-tick (t = 0, 1, 2, ...), Gantt Chart blocks,
 * statistik per-proses (CT, TAT, WT), serta metrik agregat (AWT, ATAT, Utilization).
 */

// Palet warna konsisten Nocturne Stage untuk penampil / proses
export const PROCESS_COLORS = [
  '#f47558', // Primary Salmon-Peach (P1)
  '#cfa07e', // Secondary Ochre/Amber (P2)
  '#9e968b', // Sand / Linen Taupe (P3)
  '#e8a87c', // Terracotta Coral (P4)
  '#cdc5bd', // Tertiary Linen Gray (P5)
  '#d68058', // Deep Amber (P6)
  '#7d7571', // Charcoal Slate (P7)
  '#fab982', // Light Ochre (P8)
];

export function getProcessColor(index) {
  return PROCESS_COLORS[index % PROCESS_COLORS.length];
}

/**
 * Normalisasi data penampil / proses
 */
function cloneProcesses(processes) {
  return processes.map((p, idx) => ({
    id: p.id || `P${idx + 1}`,
    name: p.name || `Penampil ${idx + 1}`,
    arrivalTime: Math.max(0, parseInt(p.arrivalTime, 10) || 0),
    burstTime: Math.max(1, parseInt(p.burstTime, 10) || 1),
    priority: Math.max(1, parseInt(p.priority, 10) || 1),
    color: p.color || getProcessColor(idx),
  }));
}

/**
 * 1. FCFS (First-Come, First-Served) - Non-Preemptive
 */
export function simulateFCFS(rawProcesses) {
  const processes = cloneProcesses(rawProcesses);
  if (processes.length === 0) return createEmptyResult();

  // Urutkan berdasarkan waktu tiba (AT), tie-break ID
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime || a.id.localeCompare(b.id));
  
  const timeline = [];
  const processStats = {};
  processes.forEach(p => {
    processStats[p.id] = { ...p, remainingTime: p.burstTime, startTime: null, completionTime: null };
  });

  let currentTick = 0;
  let activeProcessId = null;
  let remainingInCurrent = 0;
  let contextSwitches = 0;

  // Temukan waktu selesai maksimal
  const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const minArrival = Math.min(...processes.map(p => p.arrivalTime));
  const maxSimTicks = minArrival + totalBurst + 50;

  let completedCount = 0;
  const readyQueue = [];

  while (completedCount < processes.length && currentTick < maxSimTicks) {
    // Masukkan proses yang baru tiba pada currentTick ke readyQueue
    sorted.forEach(p => {
      if (p.arrivalTime === currentTick) {
        readyQueue.push(p.id);
      }
    });

    // Jika sedang idle dan ada antrean, ambil proses pertama
    if (!activeProcessId && readyQueue.length > 0) {
      activeProcessId = readyQueue.shift();
      remainingInCurrent = processStats[activeProcessId].remainingTime;
      if (processStats[activeProcessId].startTime === null) {
        processStats[activeProcessId].startTime = currentTick;
      }
      contextSwitches++;
    }

    // Rekam tick ini
    const activeProc = activeProcessId ? { ...processStats[activeProcessId], remainingTime: remainingInCurrent } : null;
    const currentQueueList = readyQueue.map(id => ({ ...processStats[id] }));

    timeline.push({
      tick: currentTick,
      activeProcess: activeProc,
      readyQueue: currentQueueList,
      reason: activeProc 
        ? `${activeProc.name} (${activeProc.id}) sedang tampil di panggung utama [Sisa: ${remainingInCurrent}s]`
        : 'Panggung kosong (IDLE) - Menunggu kedatangan musisi berikutnya',
    });

    // Eksekusi tick
    if (activeProcessId) {
      remainingInCurrent--;
      processStats[activeProcessId].remainingTime = remainingInCurrent;

      if (remainingInCurrent === 0) {
        processStats[activeProcessId].completionTime = currentTick + 1;
        completedCount++;
        activeProcessId = null;
      }
    }

    currentTick++;
  }

  return finalizeSimulation('FCFS', 'First-Come, First-Served (Non-Preemptive)', timeline, processStats, contextSwitches);
}

/**
 * 2. SJF (Shortest Job First) - Non-Preemptive
 */
export function simulateSJF(rawProcesses) {
  const processes = cloneProcesses(rawProcesses);
  if (processes.length === 0) return createEmptyResult();

  const timeline = [];
  const processStats = {};
  processes.forEach(p => {
    processStats[p.id] = { ...p, remainingTime: p.burstTime, startTime: null, completionTime: null };
  });

  let currentTick = 0;
  let activeProcessId = null;
  let remainingInCurrent = 0;
  let contextSwitches = 0;
  let completedCount = 0;
  const readyQueue = [];

  const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const minArrival = Math.min(...processes.map(p => p.arrivalTime));
  const maxSimTicks = minArrival + totalBurst + 50;

  while (completedCount < processes.length && currentTick < maxSimTicks) {
    // Tambah proses yang baru tiba
    processes.forEach(p => {
      if (p.arrivalTime === currentTick) {
        readyQueue.push(p.id);
      }
    });

    // Jika CPU idle, pilih dari readyQueue dengan burst time terpendek
    if (!activeProcessId && readyQueue.length > 0) {
      // Urutkan ready queue berdasarkan burstTime asc, lalu arrivalTime asc
      readyQueue.sort((a, b) => {
        const diff = processStats[a].burstTime - processStats[b].burstTime;
        if (diff !== 0) return diff;
        return processStats[a].arrivalTime - processStats[b].arrivalTime;
      });

      activeProcessId = readyQueue.shift();
      remainingInCurrent = processStats[activeProcessId].remainingTime;
      if (processStats[activeProcessId].startTime === null) {
        processStats[activeProcessId].startTime = currentTick;
      }
      contextSwitches++;
    }

    const activeProc = activeProcessId ? { ...processStats[activeProcessId], remainingTime: remainingInCurrent } : null;
    const currentQueueList = readyQueue.map(id => ({ ...processStats[id] }));

    timeline.push({
      tick: currentTick,
      activeProcess: activeProc,
      readyQueue: currentQueueList,
      reason: activeProc 
        ? `${activeProc.name} (${activeProc.id}) dipilih karena memiliki durasi set (${activeProc.burstTime}s) terpendek saat ini.`
        : 'Panggung kosong (IDLE) - Menunggu jadwal kedatangan musisi.',
    });

    if (activeProcessId) {
      remainingInCurrent--;
      processStats[activeProcessId].remainingTime = remainingInCurrent;

      if (remainingInCurrent === 0) {
        processStats[activeProcessId].completionTime = currentTick + 1;
        completedCount++;
        activeProcessId = null;
      }
    }

    currentTick++;
  }

  return finalizeSimulation('SJF', 'Shortest Job First (Non-Preemptive)', timeline, processStats, contextSwitches);
}

/**
 * 3. SRTF (Shortest Remaining Time First) - Preemptive SJF
 */
export function simulateSRTF(rawProcesses) {
  const processes = cloneProcesses(rawProcesses);
  if (processes.length === 0) return createEmptyResult();

  const timeline = [];
  const processStats = {};
  processes.forEach(p => {
    processStats[p.id] = { ...p, remainingTime: p.burstTime, startTime: null, completionTime: null };
  });

  let currentTick = 0;
  let activeProcessId = null;
  let contextSwitches = 0;
  let completedCount = 0;
  let prevActiveId = null;

  const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const minArrival = Math.min(...processes.map(p => p.arrivalTime));
  const maxSimTicks = minArrival + totalBurst + 50;

  while (completedCount < processes.length && currentTick < maxSimTicks) {
    // Semua proses yang telah tiba dan belum selesai
    const available = processes.filter(p => p.arrivalTime <= currentTick && processStats[p.id].remainingTime > 0);

    if (available.length > 0) {
      // Cari sisa waktu terpendek
      available.sort((a, b) => {
        const remA = processStats[a.id].remainingTime;
        const remB = processStats[b.id].remainingTime;
        if (remA !== remB) return remA - remB;
        return a.arrivalTime - b.arrivalTime;
      });

      activeProcessId = available[0].id;
      if (prevActiveId !== activeProcessId) {
        contextSwitches++;
        prevActiveId = activeProcessId;
      }
      if (processStats[activeProcessId].startTime === null) {
        processStats[activeProcessId].startTime = currentTick;
      }
    } else {
      activeProcessId = null;
      prevActiveId = null;
    }

    const readyQueue = available
      .filter(p => p.id !== activeProcessId)
      .map(p => ({ ...processStats[p.id] }));

    const activeProc = activeProcessId ? { ...processStats[activeProcessId] } : null;

    timeline.push({
      tick: currentTick,
      activeProcess: activeProc,
      readyQueue,
      reason: activeProc 
        ? `${activeProc.name} (${activeProc.id}) memiliki sisa durasi panggung terpendek (${activeProc.remainingTime}s). Preemption aktif.`
        : 'Panggung kosong (IDLE) - Tidak ada musisi di antrean backstage.',
    });

    if (activeProcessId) {
      processStats[activeProcessId].remainingTime--;
      if (processStats[activeProcessId].remainingTime === 0) {
        processStats[activeProcessId].completionTime = currentTick + 1;
        completedCount++;
        activeProcessId = null;
        prevActiveId = null;
      }
    }

    currentTick++;
  }

  return finalizeSimulation('SRTF', 'Shortest Remaining Time First (Preemptive SJF)', timeline, processStats, contextSwitches);
}

/**
 * 4. Priority Scheduling (Non-Preemptive, Angka Kecil = Prioritas Lebih Tinggi)
 */
export function simulatePriority(rawProcesses) {
  const processes = cloneProcesses(rawProcesses);
  if (processes.length === 0) return createEmptyResult();

  const timeline = [];
  const processStats = {};
  processes.forEach(p => {
    processStats[p.id] = { ...p, remainingTime: p.burstTime, startTime: null, completionTime: null };
  });

  let currentTick = 0;
  let activeProcessId = null;
  let remainingInCurrent = 0;
  let contextSwitches = 0;
  let completedCount = 0;
  const readyQueue = [];

  const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const minArrival = Math.min(...processes.map(p => p.arrivalTime));
  const maxSimTicks = minArrival + totalBurst + 50;

  while (completedCount < processes.length && currentTick < maxSimTicks) {
    processes.forEach(p => {
      if (p.arrivalTime === currentTick) {
        readyQueue.push(p.id);
      }
    });

    if (!activeProcessId && readyQueue.length > 0) {
      // Urutkan berdasarkan prioritas ASC (1 = Headliner tertinggi), tie-break AT
      readyQueue.sort((a, b) => {
        const prioDiff = processStats[a].priority - processStats[b].priority;
        if (prioDiff !== 0) return prioDiff;
        return processStats[a].arrivalTime - processStats[b].arrivalTime;
      });

      activeProcessId = readyQueue.shift();
      remainingInCurrent = processStats[activeProcessId].remainingTime;
      if (processStats[activeProcessId].startTime === null) {
        processStats[activeProcessId].startTime = currentTick;
      }
      contextSwitches++;
    }

    const activeProc = activeProcessId ? { ...processStats[activeProcessId], remainingTime: remainingInCurrent } : null;
    const currentQueueList = readyQueue.map(id => ({ ...processStats[id] }));

    timeline.push({
      tick: currentTick,
      activeProcess: activeProc,
      readyQueue: currentQueueList,
      reason: activeProc 
        ? `${activeProc.name} (${activeProc.id}) tampil dengan Prioritas #${activeProc.priority} (${activeProc.priority === 1 ? 'Headliner Utama' : 'Support Lineup'}). Aturan: Angka kecil = Prioritas lebih tinggi.`
        : 'Panggung kosong (IDLE) - Menunggu kedatangan musisi dengan prioritas berikutnya.',
    });

    if (activeProcessId) {
      remainingInCurrent--;
      processStats[activeProcessId].remainingTime = remainingInCurrent;

      if (remainingInCurrent === 0) {
        processStats[activeProcessId].completionTime = currentTick + 1;
        completedCount++;
        activeProcessId = null;
      }
    }

    currentTick++;
  }

  return finalizeSimulation('Priority', 'Priority Scheduling (Non-Preemptive)', timeline, processStats, contextSwitches);
}

/**
 * 5. Priority Scheduling (Preemptive, Angka Kecil = Prioritas Lebih Tinggi)
 * Jika proses baru tiba dengan prioritas lebih tinggi (angka lebih kecil) dari yang sedang berjalan,
 * maka proses yang sedang berjalan akan di-preempt kembali ke ready queue.
 */
export function simulatePriorityPreemptive(rawProcesses) {
  const processes = cloneProcesses(rawProcesses);
  if (processes.length === 0) return createEmptyResult();

  const timeline = [];
  const processStats = {};
  processes.forEach(p => {
    processStats[p.id] = { ...p, remainingTime: p.burstTime, startTime: null, completionTime: null };
  });

  let currentTick = 0;
  let activeProcessId = null;
  let contextSwitches = 0;
  let completedCount = 0;
  let prevActiveId = null;

  const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const minArrival = Math.min(...processes.map(p => p.arrivalTime));
  const maxSimTicks = minArrival + totalBurst + 60;

  while (completedCount < processes.length && currentTick < maxSimTicks) {
    // Semua proses yang sudah tiba dan belum selesai
    const available = processes.filter(p => p.arrivalTime <= currentTick && processStats[p.id].remainingTime > 0);

    if (available.length > 0) {
      // Urutkan berdasarkan prioritas ASC (angka kecil = prioritas lebih tinggi), tie-break arrival time
      available.sort((a, b) => {
        const pDiff = a.priority - b.priority;
        if (pDiff !== 0) return pDiff;
        return a.arrivalTime - b.arrivalTime;
      });

      activeProcessId = available[0].id;

      if (prevActiveId !== activeProcessId) {
        contextSwitches++;
        prevActiveId = activeProcessId;
      }

      if (processStats[activeProcessId].startTime === null) {
        processStats[activeProcessId].startTime = currentTick;
      }
    } else {
      activeProcessId = null;
      prevActiveId = null;
    }

    const readyQueue = available
      .filter(p => p.id !== activeProcessId)
      .map(p => ({ ...processStats[p.id] }));

    const activeProc = activeProcessId ? { ...processStats[activeProcessId] } : null;

    timeline.push({
      tick: currentTick,
      activeProcess: activeProc,
      readyQueue,
      reason: activeProc 
        ? `${activeProc.name} (${activeProc.id}) sedang tampil dengan Prioritas #${activeProc.priority} (Preemptive). Jika ada artis prioritas lebih tinggi tiba, panggung langsung diambil alih.`
        : 'Panggung kosong (IDLE) - Menunggu artis tiba di backstage.',
    });

    if (activeProcessId) {
      processStats[activeProcessId].remainingTime--;
      if (processStats[activeProcessId].remainingTime === 0) {
        processStats[activeProcessId].completionTime = currentTick + 1;
        completedCount++;
        activeProcessId = null;
        prevActiveId = null;
      }
    }

    currentTick++;
  }

  return finalizeSimulation('PriorityP', 'Priority Scheduling (Preemptive)', timeline, processStats, contextSwitches);
}

/**
 * 5. Round Robin (RR) dengan Time Quantum Dinamis
 */
export function simulateRoundRobin(rawProcesses, quantum = 2) {
  const q = Math.max(1, parseInt(quantum, 10) || 2);
  const processes = cloneProcesses(rawProcesses);
  if (processes.length === 0) return createEmptyResult();

  const timeline = [];
  const processStats = {};
  processes.forEach(p => {
    processStats[p.id] = { ...p, remainingTime: p.burstTime, startTime: null, completionTime: null };
  });

  let currentTick = 0;
  let activeProcessId = null;
  let timeInQuantum = 0;
  let contextSwitches = 0;
  let completedCount = 0;
  const readyQueue = [];

  const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const minArrival = Math.min(...processes.map(p => p.arrivalTime));
  const maxSimTicks = minArrival + totalBurst + 80;

  while (completedCount < processes.length && currentTick < maxSimTicks) {
    // 1. Cek musisi baru yang tiba pada currentTick
    processes.forEach(p => {
      if (p.arrivalTime === currentTick && p.id !== activeProcessId && !readyQueue.includes(p.id)) {
        readyQueue.push(p.id);
      }
    });

    // 2. Jika quantum habis atau musisi selesai
    if (activeProcessId) {
      if (processStats[activeProcessId].remainingTime === 0) {
        processStats[activeProcessId].completionTime = currentTick;
        completedCount++;
        activeProcessId = null;
        timeInQuantum = 0;
      } else if (timeInQuantum >= q) {
        // Pindahkan proses yang habis quantum ke belakang antrean
        readyQueue.push(activeProcessId);
        activeProcessId = null;
        timeInQuantum = 0;
      }
    }

    // 3. Jika tidak ada yang aktif, ambil dari depan readyQueue
    if (!activeProcessId && readyQueue.length > 0) {
      activeProcessId = readyQueue.shift();
      timeInQuantum = 0;
      if (processStats[activeProcessId].startTime === null) {
        processStats[activeProcessId].startTime = currentTick;
      }
      contextSwitches++;
    }

    // Jika masih ada yang selesai tepat sekarang
    if (completedCount >= processes.length) break;

    const activeProc = activeProcessId ? { ...processStats[activeProcessId] } : null;
    const currentQueueList = readyQueue.map(id => ({ ...processStats[id] }));

    timeline.push({
      tick: currentTick,
      activeProcess: activeProc,
      readyQueue: currentQueueList,
      quantumLeft: activeProc ? (q - timeInQuantum) : 0,
      reason: activeProc 
        ? `${activeProc.name} (${activeProc.id}) sedang tampil giliran [Quantum ${timeInQuantum + 1}/${q}s, Sisa Total: ${activeProc.remainingTime}s].`
        : 'Panggung kosong (IDLE) - Menunggu musisi di giliran berikutnya.',
    });

    if (activeProcessId) {
      processStats[activeProcessId].remainingTime--;
      timeInQuantum++;

      if (processStats[activeProcessId].remainingTime === 0) {
        processStats[activeProcessId].completionTime = currentTick + 1;
        completedCount++;
        activeProcessId = null;
        timeInQuantum = 0;
      }
    }

    currentTick++;
  }

  return finalizeSimulation('RR', `Round Robin (Quantum = ${q}s)`, timeline, processStats, contextSwitches);
}

/**
 * Helper untuk menghitung blok Gantt Chart dan metrik agregat
 */
function finalizeSimulation(algoKey, algoName, timeline, processStats, contextSwitches) {
  // Bangun Gantt blocks terkompresi dari timeline
  const ganttBlocks = [];
  let currentBlock = null;

  timeline.forEach(step => {
    const procId = step.activeProcess ? step.activeProcess.id : 'IDLE';
    const procName = step.activeProcess ? step.activeProcess.name : 'IDLE (Panggung Kosong)';
    const procColor = step.activeProcess ? step.activeProcess.color : '#202028';

    if (!currentBlock) {
      currentBlock = {
        id: procId,
        name: procName,
        color: procColor,
        startTime: step.tick,
        endTime: step.tick + 1,
        isIdle: procId === 'IDLE',
      };
    } else if (currentBlock.id === procId) {
      currentBlock.endTime = step.tick + 1;
    } else {
      ganttBlocks.push({ ...currentBlock, duration: currentBlock.endTime - currentBlock.startTime });
      currentBlock = {
        id: procId,
        name: procName,
        color: procColor,
        startTime: step.tick,
        endTime: step.tick + 1,
        isIdle: procId === 'IDLE',
      };
    }
  });

  if (currentBlock) {
    ganttBlocks.push({ ...currentBlock, duration: currentBlock.endTime - currentBlock.startTime });
  }

  // Hitung hasil per proses: CT, TAT = CT - AT, WT = TAT - BT
  const processResults = Object.values(processStats).map(p => {
    const ct = p.completionTime !== null ? p.completionTime : 0;
    const tat = Math.max(0, ct - p.arrivalTime);
    const wt = Math.max(0, tat - p.burstTime);
    return {
      id: p.id,
      name: p.name,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      priority: p.priority,
      color: p.color,
      completionTime: ct,
      turnaroundTime: tat,
      waitingTime: wt,
    };
  });

  // Metrik Agregat
  const totalCount = processResults.length || 1;
  const totalWT = processResults.reduce((acc, p) => acc + p.waitingTime, 0);
  const totalTAT = processResults.reduce((acc, p) => acc + p.turnaroundTime, 0);
  const awt = parseFloat((totalWT / totalCount).toFixed(2));
  const atat = parseFloat((totalTAT / totalCount).toFixed(2));

  const totalSimulationTime = timeline.length;
  const busyTicks = timeline.filter(t => t.activeProcess !== null).length;
  const cpuUtilization = totalSimulationTime > 0 
    ? parseFloat(((busyTicks / totalSimulationTime) * 100).toFixed(1)) 
    : 0;

  const throughput = totalSimulationTime > 0 
    ? parseFloat((totalCount / totalSimulationTime).toFixed(2)) 
    : 0;

  return {
    algorithm: algoKey,
    algorithmName: algoName,
    timeline,
    totalTicks: timeline.length,
    ganttBlocks,
    processResults,
    metrics: {
      awt,
      atat,
      cpuUtilization,
      throughput,
      contextSwitches,
      totalExecutionTime: totalSimulationTime,
    }
  };
}

function createEmptyResult() {
  return {
    algorithm: 'NONE',
    algorithmName: 'No Processes',
    timeline: [],
    totalTicks: 0,
    ganttBlocks: [],
    processResults: [],
    metrics: { awt: 0, atat: 0, cpuUtilization: 0, throughput: 0, contextSwitches: 0, totalExecutionTime: 0 }
  };
}

/**
 * Jalankan kelima algoritma sekaligus untuk komparasi tabel & grafik Recharts
 */
export function compareAllAlgorithms(processes, quantum = 2) {
  if (!processes || processes.length === 0) return [];

  const fcfs = simulateFCFS(processes);
  const sjf = simulateSJF(processes);
  const srtf = simulateSRTF(processes);
  const priority = simulatePriority(processes);
  const priorityP = simulatePriorityPreemptive(processes);
  const rr = simulateRoundRobin(processes, quantum);

  return [
    {
      key: 'FCFS',
      name: 'FCFS',
      fullName: 'First-Come, First-Served',
      awt: fcfs.metrics.awt,
      atat: fcfs.metrics.atat,
      utilization: fcfs.metrics.cpuUtilization,
      contextSwitches: fcfs.metrics.contextSwitches,
    },
    {
      key: 'SJF',
      name: 'SJF',
      fullName: 'Shortest Job First (Non-Preempt)',
      awt: sjf.metrics.awt,
      atat: sjf.metrics.atat,
      utilization: sjf.metrics.cpuUtilization,
      contextSwitches: sjf.metrics.contextSwitches,
    },
    {
      key: 'SRTF',
      name: 'SRTF',
      fullName: 'Shortest Remaining Time First',
      awt: srtf.metrics.awt,
      atat: srtf.metrics.atat,
      utilization: srtf.metrics.cpuUtilization,
      contextSwitches: srtf.metrics.contextSwitches,
    },
    {
      key: 'PRIORITY_NP',
      name: 'Priority (NP)',
      fullName: 'Priority (Non-Preemptive)',
      awt: priority.metrics.awt,
      atat: priority.metrics.atat,
      utilization: priority.metrics.cpuUtilization,
      contextSwitches: priority.metrics.contextSwitches,
    },
    {
      key: 'PRIORITY_P',
      name: 'Priority (P)',
      fullName: 'Priority (Preemptive)',
      awt: priorityP.metrics.awt,
      atat: priorityP.metrics.atat,
      utilization: priorityP.metrics.cpuUtilization,
      contextSwitches: priorityP.metrics.contextSwitches,
    },
    {
      key: 'RR',
      name: `RR (q=${quantum})`,
      fullName: `Round Robin (q=${quantum})`,
      awt: rr.metrics.awt,
      atat: rr.metrics.atat,
      utilization: rr.metrics.cpuUtilization,
      contextSwitches: rr.metrics.contextSwitches,
    },
  ];
}

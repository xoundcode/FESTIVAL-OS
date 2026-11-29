/**
 * FestivalOS - Deadlock & Concurrency Engine
 * Modul 3: Manajemen Peralatan Panggung & Mitigasi Kebuntuan
 *
 * Mengimplementasikan:
 * 1. Banker's Algorithm (Safety Algorithm Dijkstra)
 * 2. Resource Allocation Graph (RAG) Modeling & Cycle Detection (DFS)
 * 3. Deadlock Recovery (Process Termination SIGKILL & Resource Preemption)
 * 4. Presets: Skenario Aman (Safe State) vs Skenario Chaos (Circular Wait Deadlock)
 */

export const DEFAULT_RESOURCES = [
  { id: 'R1', code: 'MIXER', name: 'Mixer Audio Console', total: 4, available: 1, unit: 'Unit' },
  { id: 'R2', code: 'MIC_RACK', name: 'Wireless Mic Rack', total: 6, available: 2, unit: 'Pack' },
  { id: 'R3', code: 'LIGHT_RIG', name: 'Lighting Truss Rig', total: 3, available: 0, unit: 'Rig' }
];

export const DEFAULT_PROCESSES = [
  {
    id: 'P1',
    code: 'KRU_AUDIO',
    name: 'Kru Tata Suara (Audio FOH)',
    allocation: [2, 1, 1],
    max: [3, 2, 2],
    request: [0, 1, 0] // P1 memegang R1, R2, R3 dan meminta tambahan R2
  },
  {
    id: 'P2',
    code: 'KRU_LIGHTING',
    name: 'Kru Tata Cahaya (Lighting Rig)',
    allocation: [1, 2, 1],
    max: [2, 3, 2],
    request: [1, 0, 0] // P2 memegang R1, R2, R3 dan meminta tambahan R1
  },
  {
    id: 'P3',
    code: 'KRU_LED',
    name: 'Kru Visual & Panggung LED',
    allocation: [0, 1, 1],
    max: [1, 2, 2],
    request: [0, 0, 1] // P3 meminta R3
  }
];

// Preset Skenario Chaos: Circular Wait eksplisit antara P1 dan P2
export const PRESET_DEADLOCK_CHAOS = {
  name: 'Soundcheck Mixer Battle (Deadlock Active)',
  description: 'Kru Audio menahan Mixer (R1) dan meminta Mic Rack (R2). Kru Lighting menahan Mic Rack (R2) dan meminta Mixer (R1). Terjadi Circular Wait!',
  resources: [
    { id: 'R1', code: 'MIXER', name: 'Mixer Audio Console', total: 2, available: 0, unit: 'Unit' },
    { id: 'R2', code: 'MIC_RACK', name: 'Wireless Mic Rack', total: 2, available: 0, unit: 'Pack' },
    { id: 'R3', code: 'LIGHT_RIG', name: 'Lighting Truss Rig', total: 2, available: 0, unit: 'Rig' }
  ],
  processes: [
    {
      id: 'P1',
      code: 'KRU_AUDIO',
      name: 'Kru Audio Panggung',
      allocation: [1, 0, 1],
      max: [1, 2, 1],
      request: [0, 2, 0] // Butuh R2, tapi R2 dipegang P2!
    },
    {
      id: 'P2',
      code: 'KRU_LIGHTING',
      name: 'Kru Tata Cahaya',
      allocation: [0, 2, 0],
      max: [2, 2, 1],
      request: [2, 0, 1] // Butuh R1, tapi R1 dipegang P1!
    },
    {
      id: 'P3',
      code: 'KRU_LED',
      name: 'Kru Visual LED',
      allocation: [1, 0, 1],
      max: [1, 1, 2],
      request: [0, 1, 1]
    }
  ]
};

// Preset Skenario Aman: Memiliki safe sequence terjamin
export const PRESET_SAFE_STATE = {
  name: 'Festival Safe Lineup (Banker Verified)',
  description: 'Alokasi peralatan seimbang dengan cadangan resource bebas yang cukup untuk menyelesaikan minimal satu kru secara bertahap.',
  resources: [
    { id: 'R1', code: 'MIXER', name: 'Mixer Audio Console', total: 10, available: 3, unit: 'Unit' },
    { id: 'R2', code: 'MIC_RACK', name: 'Wireless Mic Rack', total: 5, available: 3, unit: 'Pack' },
    { id: 'R3', code: 'LIGHT_RIG', name: 'Lighting Truss Rig', total: 7, available: 2, unit: 'Rig' }
  ],
  processes: [
    {
      id: 'P1',
      code: 'KRU_AUDIO',
      name: 'Kru Audio Panggung',
      allocation: [0, 1, 0],
      max: [7, 5, 3],
      request: [1, 0, 0]
    },
    {
      id: 'P2',
      code: 'KRU_LIGHTING',
      name: 'Kru Tata Cahaya',
      allocation: [2, 0, 0],
      max: [3, 2, 2],
      request: [0, 1, 0]
    },
    {
      id: 'P3',
      code: 'KRU_LED',
      name: 'Kru Visual LED',
      allocation: [3, 0, 2],
      max: [9, 0, 2],
      request: [0, 0, 0]
    },
    {
      id: 'P4',
      code: 'KRU_RIGGING',
      name: 'Kru Panggung & Rigging',
      allocation: [2, 1, 1],
      max: [2, 2, 2],
      request: [0, 0, 1]
    },
    {
      id: 'P5',
      code: 'KRU_GENSET',
      name: 'Kru Power & Genset',
      allocation: [0, 0, 2],
      max: [4, 3, 3],
      request: [1, 1, 0]
    }
  ]
};

/**
 * Hitung Matrix Need = Max - Allocation
 */
export function calculateNeedMatrix(processes) {
  return processes.map(proc => {
    const need = proc.max.map((maxVal, idx) => Math.max(0, maxVal - (proc.allocation[idx] || 0)));
    return {
      processId: proc.id,
      name: proc.name,
      need
    };
  });
}

/**
 * Validasi dan hitung Available Resource Vector
 */
export function computeAvailableVector(resources, processes) {
  return resources.map((res, rIdx) => {
    const totalAllocated = processes.reduce((acc, proc) => acc + (proc.allocation[rIdx] || 0), 0);
    return Math.max(0, res.total - totalAllocated);
  });
}

/**
 * Algoritma Banker (Dijkstra Safety Algorithm)
 */
export function runBankersAlgorithm(processes, resources, customAvailable = null) {
  const m = resources.length;
  const n = processes.length;
  const available = customAvailable ? [...customAvailable] : computeAvailableVector(resources, processes);
  const needMatrix = calculateNeedMatrix(processes);

  const work = [...available];
  const finish = Array(n).fill(false);
  const safeSequence = [];
  const stepLogs = [];

  stepLogs.push({
    step: 0,
    action: 'INIT',
    work: [...work],
    message: `Vektor Work diinisialisasi dari Available: [${work.join(', ')}]`
  });

  let count = 0;
  while (count < n) {
    let found = false;

    for (let i = 0; i < n; i++) {
      if (!finish[i]) {
        const proc = processes[i];
        const procNeed = needMatrix[i].need;

        // Cek apakah Need[i][j] <= Work[j] untuk semua resource j
        let canAllocate = true;
        for (let j = 0; j < m; j++) {
          if (procNeed[j] > work[j]) {
            canAllocate = false;
            break;
          }
        }

        if (canAllocate) {
          // Proses i dapat selesai dan mengembalikan alokasinya
          for (let j = 0; j < m; j++) {
            work[j] += proc.allocation[j] || 0;
          }

          finish[i] = true;
          safeSequence.push(proc.id);
          found = true;
          count++;

          stepLogs.push({
            step: count,
            action: 'ALLOCATED_AND_RELEASED',
            processId: proc.id,
            processName: proc.name,
            work: [...work],
            message: `${proc.id} (${proc.name}) dapat dialokasikan (Need [${procNeed.join(', ')}] ≤ Work). Selesai dan merilis alokasi. Work baru: [${work.join(', ')}]`
          });
        }
      }
    }

    if (!found) {
      // Tidak ada proses yang dapat berjalan dengan Work saat ini -> Unsafe!
      break;
    }
  }

  const isSafe = count === n;

  return {
    isSafe,
    safeSequence,
    available,
    needMatrix,
    stepLogs,
    unresolvedProcesses: processes.filter((_, idx) => !finish[idx]),
    message: isSafe
      ? `Sistem berada dalam SAFE STATE. Safe Sequence: ${safeSequence.join(' → ')}`
      : 'Sistem berada dalam UNSAFE STATE! Sumber daya bebas tidak mencukupi untuk menjamin penyelesaian semua kru.'
  };
}

/**
 * Deteksi Siklus pada Resource Allocation Graph (RAG)
 * Membangun representasi graph bipartite antara Processes (P) dan Resources (R)
 * Lalu mencari keberadaan siklus berarah (Directed Cycle) dengan DFS.
 */
export function detectRAGCycle(processes, resources) {
  // Nodes: P1..Pn, R1..Rm
  const adj = {};
  const allNodes = [];

  processes.forEach(p => {
    allNodes.push(p.id);
    adj[p.id] = [];
  });

  resources.forEach(r => {
    allNodes.push(r.id);
    adj[r.id] = [];
  });

  const edges = [];

  // 1. Allocation Edges: Resource -> Process
  processes.forEach(p => {
    resources.forEach((r, rIdx) => {
      const alloc = p.allocation[rIdx] || 0;
      if (alloc > 0) {
        adj[r.id].push(p.id);
        edges.push({
          from: r.id,
          to: p.id,
          type: 'ALLOCATION',
          units: alloc,
          label: `${r.id} → ${p.id} (${alloc})`
        });
      }
    });
  });

  // 2. Request Edges: Process -> Resource
  processes.forEach(p => {
    resources.forEach((r, rIdx) => {
      // Cek request eksplisit atau need yang belum terpenuhi
      const req = (p.request && p.request[rIdx]) || 0;
      if (req > 0) {
        adj[p.id].push(r.id);
        edges.push({
          from: p.id,
          to: r.id,
          type: 'REQUEST',
          units: req,
          label: `${p.id} → ${r.id} (${req})`
        });
      }
    });
  });

  // DFS Cycle Detection (Graph coloring: 0 = unvisited, 1 = visiting, 2 = visited)
  const state = {};
  const parent = {};
  allNodes.forEach(node => {
    state[node] = 0;
    parent[node] = null;
  });

  let cycleFound = false;
  let cyclePath = [];

  function dfs(u) {
    state[u] = 1; // Visiting (on recursion stack)

    const neighbors = adj[u] || [];
    for (const v of neighbors) {
      if (state[v] === 1) {
        // Siklus terdeteksi! Telusuri kembali parent untuk mendapatkan path
        cycleFound = true;
        const cycle = [v, u];
        let curr = u;
        while (curr !== v && parent[curr] && parent[curr] !== v) {
          curr = parent[curr];
          cycle.push(curr);
        }
        cycle.push(v);
        cyclePath = cycle.reverse();
        return true;
      }
      if (state[v] === 0) {
        parent[v] = u;
        if (dfs(v)) return true;
      }
    }

    state[u] = 2; // Visited
    return false;
  }

  for (const node of allNodes) {
    if (state[node] === 0) {
      if (dfs(node)) break;
    }
  }

  // Tentukan edges yang terlibat dalam siklus
  const cycleEdges = [];
  if (cycleFound && cyclePath.length >= 2) {
    for (let k = 0; k < cyclePath.length - 1; k++) {
      cycleEdges.push({ from: cyclePath[k], to: cyclePath[k + 1] });
    }
  }

  const deadlockedProcesses = processes.filter(p => cyclePath.includes(p.id));

  return {
    hasDeadlock: cycleFound,
    cyclePath,
    cycleEdges,
    deadlockedProcesses,
    edges,
    totalEdges: edges.length
  };
}

/**
 * Pemulihan Deadlock: Terminasi Proses (SIGKILL)
 * Menghapus proses yang menyebabkan kebuntuan dan merilis seluruh alokasinya
 */
export function terminateProcessRecovery(processes, resources, victimProcessId) {
  const updatedProcesses = processes.filter(p => p.id !== victimProcessId);
  const updatedAvailable = computeAvailableVector(resources, updatedProcesses);
  const bankerCheck = runBankersAlgorithm(updatedProcesses, resources, updatedAvailable);
  const ragCheck = detectRAGCycle(updatedProcesses, resources);

  return {
    processes: updatedProcesses,
    available: updatedAvailable,
    bankerCheck,
    ragCheck,
    terminatedId: victimProcessId
  };
}

/**
 * Pemulihan Deadlock: Preemption Sumber Daya
 * Mengambil paksa resource dari suatu kru untuk diserahkan ke pool bebas
 */
export function preemptResourceRecovery(processes, resources, processId, resourceIndex, units = 1) {
  const updatedProcesses = processes.map(proc => {
    if (proc.id === processId) {
      const newAlloc = [...proc.allocation];
      newAlloc[resourceIndex] = Math.max(0, (newAlloc[resourceIndex] || 0) - units);
      return {
        ...proc,
        allocation: newAlloc
      };
    }
    return proc;
  });

  const updatedAvailable = computeAvailableVector(resources, updatedProcesses);
  const bankerCheck = runBankersAlgorithm(updatedProcesses, resources, updatedAvailable);
  const ragCheck = detectRAGCycle(updatedProcesses, resources);

  return {
    processes: updatedProcesses,
    available: updatedAvailable,
    bankerCheck,
    ragCheck
  };
}

/**
 * FestivalOS - Disk Scheduling Algorithm Engine
 * Modul 4: Penjadwalan Antrean Logistik & Panggung
 *
 * Mengimplementasikan algoritma penanganan pergerakan arm / truk logistik:
 * 1. FCFS (First-Come, First-Served)
 * 2. SSTF (Shortest Seek Time First)
 * 3. SCAN (Elevator Algorithm)
 * 4. LOOK (Look-Ahead Elevator Algorithm)
 */

export const PRESET_DISK_SCENARIOS = {
  default: {
    name: 'Rute Standar Festival',
    description: 'Sebaran normal titik panggung dan gudang logistik.',
    initialHead: 50,
    direction: 'right', // 'right' (ke atas/199) | 'left' (ke bawah/0)
    maxTrack: 199,
    requests: [82, 170, 43, 140, 24, 16, 190]
  },
  swing: {
    name: 'Extreme Swing (Ujung ke Ujung)',
    description: 'Permintaan bergantian di ujung lintasan ekstrem, menguji efisiensi SCAN vs FCFS.',
    initialHead: 100,
    direction: 'right',
    maxTrack: 199,
    requests: [195, 5, 180, 15, 190, 20]
  },
  clustered: {
    name: 'Clustered Backstage Hub',
    description: 'Titik bongkar terkonsentrasi di area tertentu, sangat ideal untuk SSTF.',
    initialHead: 50,
    direction: 'left',
    maxTrack: 199,
    requests: [45, 55, 48, 52, 90, 160, 40]
  },
  elevator: {
    name: 'Elevator Benchmark (Silberschatz)',
    description: 'Dataset akademik klasik Bab 10 Silberschatz Operating Systems.',
    initialHead: 53,
    direction: 'right',
    maxTrack: 199,
    requests: [98, 183, 37, 122, 14, 124, 65, 67]
  }
};

/**
 * Helper untuk menyusun log step-by-step dan chart trajectory
 */
function buildDiskSteps(sequence, initialHead, algoKey, algoName, maxTrack = 199) {
  const steps = [];
  let currentHead = initialHead;
  let cumulativeSeek = 0;

  // Chart data titik awal
  const chartData = [
    {
      step: 0,
      stepLabel: 'Start',
      track: initialHead,
      seek: 0,
      cumulative: 0,
      description: `Posisi awal arm crane di Track ${initialHead}`
    }
  ];

  for (let i = 1; i < sequence.length; i++) {
    const target = sequence[i];
    const seek = Math.abs(target - currentHead);
    cumulativeSeek += seek;
    const dir = target >= currentHead ? 'NAIK (Ke Atas)' : 'TURUN (Ke Bawah)';
    const isBoundary = target === 0 || target === maxTrack;

    steps.push({
      stepIndex: i,
      fromTrack: currentHead,
      toTrack: target,
      seekDistance: seek,
      cumulativeSeek,
      direction: dir,
      isBoundary,
      action: isBoundary ? 'BOUNDARY_TURN' : 'SERVE_REQUEST',
      reason: isBoundary
        ? `Arm crane mencapai batas ujung Track ${target} dan membalik arah navigasi.`
        : `Arm crane berpindah dari Track ${currentHead} ke Track ${target} sejauh ${seek} track.`
    });

    chartData.push({
      step: i,
      stepLabel: `t${i}`,
      track: target,
      seek,
      cumulative: cumulativeSeek,
      description: `Track ${target} (Jarak: ${seek})`
    });

    currentHead = target;
  }

  const requestStops = sequence.slice(1).filter(t => t !== 0 && t !== maxTrack);
  const totalCount = requestStops.length || 1;
  const averageSeek = parseFloat((cumulativeSeek / totalCount).toFixed(2));

  return {
    algorithm: algoKey,
    algorithmName: algoName,
    initialHead,
    sequence,
    totalSteps: steps.length,
    totalSeekDistance: cumulativeSeek,
    averageSeekDistance: averageSeek,
    steps,
    chartData
  };
}

/**
 * 1. FCFS (First-Come, First-Served)
 */
export function simulateDiskFCFS(requests, initialHead) {
  if (!requests || requests.length === 0) {
    return buildDiskSteps([initialHead], initialHead, 'FCFS', 'First-Come, First-Served');
  }
  const sequence = [initialHead, ...requests];
  return buildDiskSteps(sequence, initialHead, 'FCFS', 'First-Come, First-Served');
}

/**
 * 2. SSTF (Shortest Seek Time First)
 */
export function simulateDiskSSTF(requests, initialHead) {
  if (!requests || requests.length === 0) {
    return buildDiskSteps([initialHead], initialHead, 'SSTF', 'Shortest Seek Time First');
  }

  const unserviced = [...requests];
  const sequence = [initialHead];
  let cur = initialHead;

  while (unserviced.length > 0) {
    let nearestIdx = 0;
    let minDiff = Math.abs(unserviced[0] - cur);

    for (let i = 1; i < unserviced.length; i++) {
      const diff = Math.abs(unserviced[i] - cur);
      if (diff < minDiff) {
        minDiff = diff;
        nearestIdx = i;
      }
    }

    cur = unserviced[nearestIdx];
    sequence.push(cur);
    unserviced.splice(nearestIdx, 1);
  }

  return buildDiskSteps(sequence, initialHead, 'SSTF', 'Shortest Seek Time First');
}

/**
 * 3. SCAN (Elevator Algorithm)
 * Bergerak ke satu arah sampai ujung (0 atau maxTrack), lalu membalik arah.
 */
export function simulateDiskSCAN(requests, initialHead, direction = 'right', maxTrack = 199) {
  if (!requests || requests.length === 0) {
    return buildDiskSteps([initialHead], initialHead, 'SCAN', 'SCAN (Elevator)');
  }

  const left = requests.filter(r => r < initialHead).sort((a, b) => a - b);
  const right = requests.filter(r => r >= initialHead).sort((a, b) => a - b);
  const sequence = [initialHead];

  if (direction === 'right') {
    // Bergerak ke kanan sampai ujung maxTrack
    sequence.push(...right);
    if (!sequence.includes(maxTrack)) {
      sequence.push(maxTrack);
    }
    // Balik ke kiri
    sequence.push(...left.reverse());
  } else {
    // Bergerak ke kiri sampai ujung 0
    sequence.push(...left.reverse());
    if (!sequence.includes(0)) {
      sequence.push(0);
    }
    // Balik ke kanan
    sequence.push(...right);
  }

  return buildDiskSteps(sequence, initialHead, 'SCAN', 'SCAN (Elevator Algorithm)', maxTrack);
}

/**
 * 4. LOOK (Look-Ahead Elevator Algorithm)
 * Bergerak ke satu arah hanya sejauh request terjauh (tidak harus sampai 0 atau maxTrack), lalu membalik.
 */
export function simulateDiskLOOK(requests, initialHead, direction = 'right', maxTrack = 199) {
  if (!requests || requests.length === 0) {
    return buildDiskSteps([initialHead], initialHead, 'LOOK', 'LOOK (Look-Ahead Elevator)');
  }

  const left = requests.filter(r => r < initialHead).sort((a, b) => a - b);
  const right = requests.filter(r => r >= initialHead).sort((a, b) => a - b);
  const sequence = [initialHead];

  if (direction === 'right') {
    sequence.push(...right);
    sequence.push(...left.reverse());
  } else {
    sequence.push(...left.reverse());
    sequence.push(...right);
  }

  return buildDiskSteps(sequence, initialHead, 'LOOK', 'LOOK (Look-Ahead Elevator)', maxTrack);
}

/**
 * Komparasi keempat algoritma Disk Scheduling untuk Recharts
 */
export function compareAllDiskAlgorithms(requests, initialHead, direction = 'right', maxTrack = 199) {
  const fcfs = simulateDiskFCFS(requests, initialHead);
  const sstf = simulateDiskSSTF(requests, initialHead);
  const scan = simulateDiskSCAN(requests, initialHead, direction, maxTrack);
  const look = simulateDiskLOOK(requests, initialHead, direction, maxTrack);

  return [
    {
      algorithm: 'FCFS',
      name: 'FCFS',
      fullName: 'First-Come, First-Served',
      totalSeek: fcfs.totalSeekDistance,
      avgSeek: fcfs.averageSeekDistance,
      fill: '#6C6A7A'
    },
    {
      algorithm: 'SSTF',
      name: 'SSTF',
      fullName: 'Shortest Seek Time First',
      totalSeek: sstf.totalSeekDistance,
      avgSeek: sstf.averageSeekDistance,
      fill: '#F47558'
    },
    {
      algorithm: 'SCAN',
      name: 'SCAN',
      fullName: 'SCAN (Elevator)',
      totalSeek: scan.totalSeekDistance,
      avgSeek: scan.averageSeekDistance,
      fill: '#CFA07E'
    },
    {
      algorithm: 'LOOK',
      name: 'LOOK',
      fullName: 'LOOK (Look-Ahead)',
      totalSeek: look.totalSeekDistance,
      avgSeek: look.averageSeekDistance,
      fill: '#10B981'
    }
  ];
}

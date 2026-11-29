/**
 * FestivalOS - Page Replacement Algorithm Engine
 * Mendukung simulasi deterministik step-by-step untuk:
 * 1. FIFO (First-In, First-Out)
 * 2. LRU (Least Recently Used)
 * 3. Optimal (OPT / Belady's Min Algorithm)
 */

export const GUEST_CATALOG = {
  0: { id: 0, name: 'Spotify Lounge', color: '#D49C66', tag: 'STREAM' },
  1: { id: 1, name: 'RedBull Hub', color: '#A09A92', tag: 'ENERGY' },
  2: { id: 2, name: 'Pioneer Lab', color: '#E6A872', tag: 'AUDIO' },
  3: { id: 3, name: 'Monster Stage', color: '#C28450', tag: 'BEVERAGE' },
  4: { id: 4, name: 'Fender Artists', color: '#85240E', tag: 'GEAR' },
  5: { id: 5, name: 'Beats Studio', color: '#FAB982', tag: 'HEADPHONE' },
  6: { id: 6, name: 'Marshall Amp', color: '#CDC5BD', tag: 'AMP' },
  7: { id: 7, name: 'Sony VIP', color: '#F47558', tag: 'PREMIUM' }
};

export const PRESET_REFERENCE_STRINGS = {
  default: [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1],
  belady: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5],
  locality: [1, 2, 1, 3, 1, 2, 1, 4, 1, 2, 3, 2, 1, 3, 4, 3, 2, 1],
  random: [0, 4, 1, 4, 2, 4, 3, 4, 2, 4, 0, 4, 1, 4, 2, 3, 1, 0, 2, 4]
};

export function getGuestInfo(pageId) {
  if (pageId === null || pageId === undefined) {
    return { id: null, name: 'Slot Kosong', color: '#343440', tag: 'EMPTY' };
  }
  return GUEST_CATALOG[pageId] || {
    id: pageId,
    name: `Vendor #${pageId}`,
    color: '#FAB982',
    tag: `PAGE_${pageId}`
  };
}

/**
 * Simulasi FIFO (First-In, First-Out)
 */
export function simulateFIFO(referenceString, frameCount) {
  const steps = [];
  const frames = Array(frameCount).fill(null);
  const fifoQueue = []; // Menyimpan index frame berdasarkan waktu alokasi
  let hits = 0;
  let faults = 0;

  referenceString.forEach((page, index) => {
    const existingIndex = frames.indexOf(page);
    let isHit = false;
    let evictedPage = null;
    let targetFrameIndex = -1;
    let reason = '';

    if (existingIndex !== -1) {
      // PAGE HIT
      isHit = true;
      hits++;
      targetFrameIndex = existingIndex;
      reason = `Tamu [${page} - ${getGuestInfo(page).name}] sudah berada di Slot VIP ${existingIndex + 1}. Tidak ada pergantian sofa.`;
    } else {
      // PAGE FAULT
      isHit = false;
      faults++;

      const emptyIndex = frames.indexOf(null);
      if (emptyIndex !== -1) {
        // Masih ada slot kosong
        frames[emptyIndex] = page;
        fifoQueue.push(emptyIndex);
        targetFrameIndex = emptyIndex;
        reason = `Slot VIP ${emptyIndex + 1} masih kosong. Tamu [${page} - ${getGuestInfo(page).name}] langsung menempati slot.`;
      } else {
        // Semua slot penuh -> eviksi frame tertua di antrean FIFO
        const victimFrameIndex = fifoQueue.shift();
        evictedPage = frames[victimFrameIndex];
        frames[victimFrameIndex] = page;
        fifoQueue.push(victimFrameIndex);
        targetFrameIndex = victimFrameIndex;
        reason = `Semua slot penuh! FIFO menggusur tamu [${evictedPage} - ${getGuestInfo(evictedPage).name}] di Slot VIP ${victimFrameIndex + 1} karena datang paling awal.`;
      }
    }

    steps.push({
      stepIndex: index,
      stepLabel: `t${index + 1}`,
      page,
      frames: [...frames],
      isHit,
      status: isHit ? 'HIT' : 'FAULT',
      evictedPage,
      targetFrameIndex,
      reason
    });
  });

  const total = referenceString.length;
  const hitRate = total > 0 ? Number(((hits / total) * 100).toFixed(1)) : 0;
  const faultRate = total > 0 ? Number(((faults / total) * 100).toFixed(1)) : 0;

  return {
    algorithm: 'FIFO',
    name: 'First-In, First-Out',
    frameCount,
    referenceString,
    totalSteps: total,
    hits,
    faults,
    hitRate,
    faultRate,
    steps
  };
}

/**
 * Simulasi LRU (Least Recently Used)
 */
export function simulateLRU(referenceString, frameCount) {
  const steps = [];
  const frames = Array(frameCount).fill(null);
  const lastUsedTime = Array(frameCount).fill(-1);
  let hits = 0;
  let faults = 0;

  referenceString.forEach((page, index) => {
    const existingIndex = frames.indexOf(page);
    let isHit = false;
    let evictedPage = null;
    let targetFrameIndex = -1;
    let reason = '';

    if (existingIndex !== -1) {
      // PAGE HIT
      isHit = true;
      hits++;
      lastUsedTime[existingIndex] = index;
      targetFrameIndex = existingIndex;
      reason = `Tamu [${page} - ${getGuestInfo(page).name}] aktif di Slot VIP ${existingIndex + 1}. Counter waktu penggunaan diperbarui ke Step ${index + 1}.`;
    } else {
      // PAGE FAULT
      isHit = false;
      faults++;

      const emptyIndex = frames.indexOf(null);
      if (emptyIndex !== -1) {
        frames[emptyIndex] = page;
        lastUsedTime[emptyIndex] = index;
        targetFrameIndex = emptyIndex;
        reason = `Slot VIP ${emptyIndex + 1} masih kosong. Tamu [${page} - ${getGuestInfo(page).name}] duduk di sofa kosong.`;
      } else {
        // Cari frame dengan lastUsedTime terkecil (paling lama tidak diakses)
        let lruIndex = 0;
        let minTime = lastUsedTime[0];
        for (let f = 1; f < frameCount; f++) {
          if (lastUsedTime[f] < minTime) {
            minTime = lastUsedTime[f];
            lruIndex = f;
          }
        }

        evictedPage = frames[lruIndex];
        const stepLastSeen = lastUsedTime[lruIndex] + 1;
        frames[lruIndex] = page;
        lastUsedTime[lruIndex] = index;
        targetFrameIndex = lruIndex;
        reason = `LRU Policy: Tamu [${evictedPage} - ${getGuestInfo(evictedPage).name}] di Slot VIP ${lruIndex + 1} digusur karena paling lama tidak aktif (terakhir Step ${stepLastSeen}).`;
      }
    }

    steps.push({
      stepIndex: index,
      stepLabel: `t${index + 1}`,
      page,
      frames: [...frames],
      lastUsedTime: [...lastUsedTime],
      isHit,
      status: isHit ? 'HIT' : 'FAULT',
      evictedPage,
      targetFrameIndex,
      reason
    });
  });

  const total = referenceString.length;
  const hitRate = total > 0 ? Number(((hits / total) * 100).toFixed(1)) : 0;
  const faultRate = total > 0 ? Number(((faults / total) * 100).toFixed(1)) : 0;

  return {
    algorithm: 'LRU',
    name: 'Least Recently Used',
    frameCount,
    referenceString,
    totalSteps: total,
    hits,
    faults,
    hitRate,
    faultRate,
    steps
  };
}

/**
 * Simulasi Optimal (OPT / Belady's Min Algorithm)
 */
export function simulateOPT(referenceString, frameCount) {
  const steps = [];
  const frames = Array(frameCount).fill(null);
  let hits = 0;
  let faults = 0;

  referenceString.forEach((page, index) => {
    const existingIndex = frames.indexOf(page);
    let isHit = false;
    let evictedPage = null;
    let targetFrameIndex = -1;
    let reason = '';

    if (existingIndex !== -1) {
      // PAGE HIT
      isHit = true;
      hits++;
      targetFrameIndex = existingIndex;
      reason = `Optimal Oracle: Tamu [${page} - ${getGuestInfo(page).name}] sudah berada di Slot VIP ${existingIndex + 1}. Akses instan berhasil!`;
    } else {
      // PAGE FAULT
      isHit = false;
      faults++;

      const emptyIndex = frames.indexOf(null);
      if (emptyIndex !== -1) {
        frames[emptyIndex] = page;
        targetFrameIndex = emptyIndex;
        reason = `Slot VIP ${emptyIndex + 1} masih kosong. Tamu [${page} - ${getGuestInfo(page).name}] langsung duduk.`;
      } else {
        // Cari frame yang halamannya tidak akan digunakan lagi dalam waktu paling lama
        let victimIndex = 0;
        let furthestNextUse = -1;
        let neverUsed = false;

        for (let f = 0; f < frameCount; f++) {
          const currentPage = frames[f];
          // Cari kemunculan berikutnya dari currentPage setelah index saat ini
          let nextUse = -1;
          for (let k = index + 1; k < referenceString.length; k++) {
            if (referenceString[k] === currentPage) {
              nextUse = k;
              break;
            }
          }

          if (nextUse === -1) {
            // Halaman ini tidak akan pernah digunakan lagi!
            victimIndex = f;
            neverUsed = true;
            break;
          } else if (nextUse > furthestNextUse) {
            furthestNextUse = nextUse;
            victimIndex = f;
          }
        }

        evictedPage = frames[victimIndex];
        frames[victimIndex] = page;
        targetFrameIndex = victimIndex;

        if (neverUsed) {
          reason = `Oracle Rundown: Tamu [${evictedPage} - ${getGuestInfo(evictedPage).name}] di Slot VIP ${victimIndex + 1} digusur karena tidak akan berkunjung lagi di sisa rundown festival.`;
        } else {
          reason = `Oracle Rundown: Tamu [${evictedPage} - ${getGuestInfo(evictedPage).name}] digusur karena kedatangan berikutnya paling lama (Step ${furthestNextUse + 1}).`;
        }
      }
    }

    steps.push({
      stepIndex: index,
      stepLabel: `t${index + 1}`,
      page,
      frames: [...frames],
      isHit,
      status: isHit ? 'HIT' : 'FAULT',
      evictedPage,
      targetFrameIndex,
      reason
    });
  });

  const total = referenceString.length;
  const hitRate = total > 0 ? Number(((hits / total) * 100).toFixed(1)) : 0;
  const faultRate = total > 0 ? Number(((faults / total) * 100).toFixed(1)) : 0;

  return {
    algorithm: 'OPT',
    name: 'Optimal (Belady Min)',
    frameCount,
    referenceString,
    totalSteps: total,
    hits,
    faults,
    hitRate,
    faultRate,
    steps
  };
}

/**
 * Jalankan simulasi untuk ketiga algoritma dan hasilkan data komparasi untuk Recharts
 */
export function comparePageReplacement(referenceString, frameCount) {
  const fifo = simulateFIFO(referenceString, frameCount);
  const lru = simulateLRU(referenceString, frameCount);
  const opt = simulateOPT(referenceString, frameCount);

  const chartData = [
    {
      algorithm: 'FIFO',
      name: 'First-In, First-Out',
      hits: fifo.hits,
      faults: fifo.faults,
      faultRate: fifo.faultRate,
      hitRate: fifo.hitRate,
      fill: '#6C6A7A'
    },
    {
      algorithm: 'LRU',
      name: 'Least Recently Used',
      hits: lru.hits,
      faults: lru.faults,
      faultRate: lru.faultRate,
      hitRate: lru.hitRate,
      fill: '#F47558'
    },
    {
      algorithm: 'OPT',
      name: 'Optimal (Oracle)',
      hits: opt.hits,
      faults: opt.faults,
      faultRate: opt.faultRate,
      hitRate: opt.hitRate,
      fill: '#10B981'
    }
  ];

  return {
    fifo,
    lru,
    opt,
    chartData
  };
}

/**
 * Deteksi dan analisis Anomali Bélády pada deret kedatangan tamu
 * Menguji apakah penambahan kapasitas frame pada FIFO justru menambah jumlah Page Fault
 */
export function checkBeladyAnomaly(referenceString) {
  if (!referenceString || referenceString.length < 4) {
    return {
      hasAnomaly: false,
      anomalyPairs: [],
      frameComparison: [],
      description: 'Deret referensi terlalu pendek untuk evaluasi anomali.'
    };
  }

  const frameCounts = [3, 4, 5, 6];
  const frameComparison = frameCounts.map(f => {
    const fifo = simulateFIFO(referenceString, f);
    const lru = simulateLRU(referenceString, f);
    const opt = simulateOPT(referenceString, f);
    return {
      frames: `${f} Frame`,
      frameCount: f,
      fifoFaults: fifo.faults,
      lruFaults: lru.faults,
      optFaults: opt.faults,
      fifoHits: fifo.hits,
      lruHits: lru.hits,
      optHits: opt.hits
    };
  });

  const anomalyPairs = [];
  for (let i = 0; i < frameComparison.length - 1; i++) {
    const cur = frameComparison[i];
    const nxt = frameComparison[i + 1];
    if (nxt.fifoFaults > cur.fifoFaults) {
      anomalyPairs.push({
        lowerFrame: cur.frameCount,
        higherFrame: nxt.frameCount,
        lowerFaults: cur.fifoFaults,
        higherFaults: nxt.fifoFaults,
        diff: nxt.fifoFaults - cur.fifoFaults
      });
    }
  }

  const hasAnomaly = anomalyPairs.length > 0;
  let description = '';

  if (hasAnomaly) {
    const pair = anomalyPairs[0];
    description = `Anomali Bélády Terdeteksi! Pada FIFO, penambahan sofa dari ${pair.lowerFrame} ke ${pair.higherFrame} frame justru menaikkan Page Fault dari ${pair.lowerFaults} menjadi ${pair.higherFaults} (+${pair.diff} fault). Ini terjadi karena FIFO tidak memenuhi sifat Stack Algorithm (inclusion property).`;
  } else {
    description = `Tidak terjadi Anomali Bélády pada deret ini. Penambahan frame secara konsisten mempertahankan atau menurunkan jumlah Page Fault.`;
  }

  return {
    hasAnomaly,
    anomalyPairs,
    frameComparison,
    description
  };
}

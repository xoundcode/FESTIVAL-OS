import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import {
  DEFAULT_RESOURCES,
  DEFAULT_PROCESSES,
  PRESET_DEADLOCK_CHAOS,
  PRESET_SAFE_STATE,
  runBankersAlgorithm,
  detectRAGCycle,
  terminateProcessRecovery,
  preemptResourceRecovery,
  computeAvailableVector
} from '../algorithms/deadlockEngine';
import {
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  Zap,
  ArrowRight,
  ArrowLeft,
  Share2,
  Calculator,
  Wrench,
  AlertOctagon,
  Trash2,
  Info,
  Lock,
  Unlock,
  Radio,
  Sliders
} from 'lucide-react';

export default function DeadlockPage() {
  const { isFestival, labels, showToast, addSimulationHistory } = useAppContext();

  // State
  const [resources, setResources] = useState(DEFAULT_RESOURCES);
  const [processes, setProcesses] = useState(DEFAULT_PROCESSES);
  const [activeStrategy, setActiveStrategy] = useState('rag'); // 'rag' | 'banker' | 'recovery' | 'sync'
  const [victimProcessId, setVictimProcessId] = useState('P1');
  const [preemptProcessId, setPreemptProcessId] = useState('P1');
  const [preemptResourceIndex, setPreemptResourceIndex] = useState(0);
  const [preemptUnits, setPreemptUnits] = useState(1);
  const [preventedCount, setPreventedCount] = useState(14);

  // Synchronization Simulator State (Mutex & Semaphore)
  const [mutexLocked, setMutexLocked] = useState(false);
  const [mutexHolder, setMutexHolder] = useState(null);
  const [waitingQueue, setWaitingQueue] = useState([]);
  const [masterFaderDB, setMasterFaderDB] = useState(100);
  const [raceConditionHazard, setRaceConditionHazard] = useState(false);
  const [semaphoreCount, setSemaphoreCount] = useState(3);
  const semaphoreMax = 3;
  const [syncLogs, setSyncLogs] = useState([
    {
      id: 1,
      time: '00:01.2s',
      actor: 'System',
      action: 'INIT',
      result: 'Mutex Lock & Semaphore Pool diinisialisasi. Critical Section (Sound Mixer Console) siap.',
      type: 'info'
    }
  ]);

  // Perhitungan Available, Banker, & RAG
  const availableVector = useMemo(() => {
    return computeAvailableVector(resources, processes);
  }, [resources, processes]);

  const bankerResult = useMemo(() => {
    return runBankersAlgorithm(processes, resources, availableVector);
  }, [processes, resources, availableVector]);

  const ragResult = useMemo(() => {
    return detectRAGCycle(processes, resources);
  }, [processes, resources]);

  const isDeadlocked = ragResult.hasDeadlock || !bankerResult.isSafe;

  // Actions
  const handleTriggerChaos = () => {
    setResources(PRESET_DEADLOCK_CHAOS.resources);
    setProcesses(PRESET_DEADLOCK_CHAOS.processes);
    setActiveStrategy('rag');
    showToast('Simulasi Deadlock diaktifkan: Kru Audio dan Lighting saling mengunci alat!');
  };

  const handleApplySafeState = () => {
    setResources(PRESET_SAFE_STATE.resources);
    setProcesses(PRESET_SAFE_STATE.processes);
    setActiveStrategy('banker');
    showToast('Skenario Aman dimuat: Algoritma Banker memvalidasi alokasi aman');
  };

  const handleResetDefaults = () => {
    setResources(DEFAULT_RESOURCES);
    setProcesses(DEFAULT_PROCESSES);
    setActiveStrategy('rag');
    showToast('Konfigurasi peralatan dan kru di-reset ke nilai default');
  };

  const handleAutoResolve = () => {
    if (!isDeadlocked) {
      showToast('Sistem saat ini sudah aman! Tidak diperlukan pemulihan');
      return;
    }

    // Jika ada kru yang terdeteksi dalam siklus, pilih kru pertama yang bermasalah
    const targetId = ragResult.deadlockedProcesses[0]?.id || processes[0]?.id;
    if (targetId) {
      const res = terminateProcessRecovery(processes, resources, targetId);
      setProcesses(res.processes);
      setPreventedCount(prev => prev + 1);
      setActiveStrategy('recovery');
      showToast(`Pemulihan Otomatis: Tugas ${targetId} dibatalkan untuk memecah siklus kebuntuan`);
    }
  };

  const handleTerminateProcess = () => {
    if (processes.length <= 1) {
      showToast('Minimal harus ada satu tim kru/proses');
      return;
    }
    const res = terminateProcessRecovery(processes, resources, victimProcessId);
    setProcesses(res.processes);
    setPreventedCount(prev => prev + 1);
    showToast(`Proses ${victimProcessId} dihentikan paksa (SIGKILL). Alokasi alat dirilis ke sistem.`);
    // Update selected victim ke proses yang tersisa
    if (res.processes.length > 0) {
      setVictimProcessId(res.processes[0].id);
    }
  };

  const handlePreemptResource = () => {
    const res = preemptResourceRecovery(
      processes,
      resources,
      preemptProcessId,
      preemptResourceIndex,
      preemptUnits
    );
    setProcesses(res.processes);
    setPreventedCount(prev => prev + 1);
    showToast(`Penyitaan paksa ${preemptUnits} unit alat dari ${preemptProcessId} berhasil`);
  };

  // Synchronization Action Handlers
  const handleRequestMutex = (procId) => {
    const timeStr = `00:${(Math.random() * 5 + 10).toFixed(1)}s`;
    if (!mutexLocked) {
      setMutexLocked(true);
      setMutexHolder(procId);
      setRaceConditionHazard(false);
      setMasterFaderDB(Math.floor(Math.random() * 15 + 95));
      setSyncLogs(prev => [
        {
          id: Date.now(),
          time: timeStr,
          actor: procId,
          action: 'ACQUIRE_MUTEX',
          result: `${procId} berhasil mengakuisisi Mutex Lock. Memasuki Critical Section (Konsol Soundcheck).`,
          type: 'success'
        },
        ...prev
      ]);
      showToast(`${procId} mengakuisisi Mutex Lock dan masuk ke Critical Section`);
    } else {
      if (mutexHolder === procId) {
        showToast(`${procId} sudah memegang Mutex Lock!`);
        return;
      }
      if (!waitingQueue.includes(procId)) {
        setWaitingQueue(prev => [...prev, procId]);
        setSyncLogs(prev => [
          {
            id: Date.now(),
            time: timeStr,
            actor: procId,
            action: 'MUTEX_BLOCKED',
            result: `Konsol sedang dikunci oleh ${mutexHolder}. ${procId} masuk ke Waiting Queue (Sleep).`,
            type: 'warning'
          },
          ...prev
        ]);
        showToast(`Mutex sibuk! ${procId} dimasukkan ke antrean tunggu`);
      }
    }
  };

  const handleReleaseMutex = () => {
    const timeStr = `00:${(Math.random() * 5 + 15).toFixed(1)}s`;
    if (!mutexLocked) {
      showToast('Mutex sedang tidak dikunci');
      return;
    }

    const previousHolder = mutexHolder;
    if (waitingQueue.length > 0) {
      const nextProc = waitingQueue[0];
      setWaitingQueue(prev => prev.slice(1));
      setMutexHolder(nextProc);
      setMasterFaderDB(Math.floor(Math.random() * 15 + 95));
      setSyncLogs(prev => [
        {
          id: Date.now(),
          time: timeStr,
          actor: previousHolder,
          action: 'SIGNAL_WAKEUP',
          result: `${previousHolder} merilis Mutex (Signal). ${nextProc} dibangunkan dari antrean dan mengambil alih Konsol.`,
          type: 'success'
        },
        ...prev
      ]);
      showToast(`${previousHolder} melepas Mutex. ${nextProc} otomatis masuk ke Konsol`);
    } else {
      setMutexLocked(false);
      setMutexHolder(null);
      setSyncLogs(prev => [
        {
          id: Date.now(),
          time: timeStr,
          actor: previousHolder,
          action: 'RELEASE_MUTEX',
          result: `${previousHolder} merilis Mutex Lock. Critical Section kini IDLE & Bebas.`,
          type: 'info'
        },
        ...prev
      ]);
      showToast(`Mutex Lock dirilis. Konsol kini bebas`);
    }
  };

  const handleTriggerRaceCondition = () => {
    const timeStr = `00:${(Math.random() * 5 + 20).toFixed(1)}s`;
    setMutexLocked(false);
    setMutexHolder('P1 & P2');
    setRaceConditionHazard(true);
    setMasterFaderDB(135); // Overload
    setSyncLogs(prev => [
      {
        id: Date.now(),
        time: timeStr,
        actor: 'P1 × P2',
        action: 'RACE_CONDITION_HAZARD',
        result: 'BAHAYA TABRAKAN: Dua kru mengakses Master Audio Fader secara konkuren tanpa Mutex! Level audio melonjak ke 135 dB (Clipping Distortion Hazard).',
        type: 'danger'
      },
      ...prev
    ]);
    showToast('Simulasi Race Condition: Dua kru menimpa fader bersamaan!');
  };

  const handleAcquireSemaphore = (procId) => {
    if (semaphoreCount > 0) {
      const newCount = semaphoreCount - 1;
      setSemaphoreCount(newCount);
      setSyncLogs(prev => [
        {
          id: Date.now(),
          time: `00:${(Math.random() * 5 + 25).toFixed(1)}s`,
          actor: procId,
          action: 'SEM_WAIT',
          result: `${procId} memanggil wait(mic_sem). Kuota Wireless Mic berkurang menjadi ${newCount}/${semaphoreMax}.`,
          type: 'success'
        },
        ...prev
      ]);
      showToast(`${procId} mengambil 1 unit Wireless Mic Pack`);
    } else {
      showToast('Kupon Semaphore Habis! Kuota Wireless Mic 0/3. Kru harus menunggu release()');
    }
  };

  const handleReleaseSemaphore = (procId) => {
    if (semaphoreCount < semaphoreMax) {
      const newCount = semaphoreCount + 1;
      setSemaphoreCount(newCount);
      setSyncLogs(prev => [
        {
          id: Date.now(),
          time: `00:${(Math.random() * 5 + 30).toFixed(1)}s`,
          actor: procId,
          action: 'SEM_SIGNAL',
          result: `${procId} memanggil signal(mic_sem). Kuota Wireless Mic dikembalikan menjadi ${newCount}/${semaphoreMax}.`,
          type: 'info'
        },
        ...prev
      ]);
      showToast(`${procId} mengembalikan 1 unit Wireless Mic Pack`);
    }
  };

  const handleResetSync = () => {
    setMutexLocked(false);
    setMutexHolder(null);
    setWaitingQueue([]);
    setMasterFaderDB(100);
    setRaceConditionHazard(false);
    setSemaphoreCount(3);
    setSyncLogs([
      {
        id: Date.now(),
        time: '00:00.0s',
        actor: 'System',
        action: 'RESET',
        result: 'State sinkronisasi di-reset. Mutex dibuka dan kuota Semaphore diisi penuh 3/3.',
        type: 'info'
      }
    ]);
    showToast('Simulasi sinkronisasi di-reset');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* 1. TOP STATUS HEADER BAR */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 pb-6 hairline-b">
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-sm bg-[#1b1b1d] border border-[#cfa07e]/40 text-[#cfa07e] font-mono text-[10px] uppercase tracking-widest font-bold">
              MODUL 03 // {isFestival ? 'LOGISTIK ALAT PANGGUNG' : 'CONCURRENCY & DEADLOCK'}
            </span>
            <span className="text-[#363230] font-mono text-xs">/</span>
            <span className="font-mono text-xs text-[#cdc5bd] uppercase tracking-wider">
              {isFestival ? 'RAG • PROTOKOL BANKER • MUTEX' : 'RAG • BANKERS ALGORITHM • MUTEX LOCK'}
            </span>
            <span className="text-[#363230] font-mono text-xs">•</span>
            <span
              className={`font-mono text-xs flex items-center gap-1.5 font-bold ${
                isDeadlocked ? 'text-[#e25c50]' : 'text-[#10b981]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isDeadlocked ? 'bg-[#e25c50] animate-ping' : 'bg-[#10b981]'
                }`}
              ></span>
              {isDeadlocked
                ? 'DEADLOCK DETECTED (CIRCULAR WAIT)'
                : 'SAFE STATE (SISTEM AMAN)'}
            </span>
          </div>

          <h1 className="font-headline text-3xl sm:text-4xl text-[#f5efe6] uppercase tracking-wide font-bold">
            {labels.deadlock_desk}
          </h1>

          <p className="font-body text-xs sm:text-sm text-[#dec0b9] max-w-3xl leading-relaxed">
            {isFestival
              ? 'Kelola alokasi peralatan panggung (Mixer, Mic, Rigging Lighting) antar tim kru. Cegah insiden saling mengunci alat (Circular Wait) menggunakan Graf Alokasi Sumber Daya (RAG) dan validasi Banker.'
              : 'Deteksi dan mitigasi Deadlock pada sistem operasi multi-threaded (Silberschatz Chapter 8). Visualisasi siklus graf RAG, perhitungan safe sequence matriks Banker, dan mekanisme pemulihan lewat terminasi atau preemption.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap xl:ml-6">
          <div className="hidden sm:flex flex-col items-end font-mono text-xs text-[#dec0b9] pr-4 mr-1 border-r border-[#222228] whitespace-nowrap">
            <span className="text-[10px] text-[#a68b85] uppercase">INSIDEN DICEGAH:</span>
            <span className="text-[#cfa07e] font-bold text-sm">{preventedCount} Kasus</span>
          </div>

          <button
            onClick={() => {
              addSimulationHistory({
                module: 'deadlock',
                moduleTitle: isFestival ? 'Alat Panggung & Deadlock Desk' : 'Deadlock & Synchronization Desk',
                algorithm: activeStrategy === 'sync' ? 'Mutex & Counting Semaphore' : "Banker's Algorithm & RAG",
                parameters: `${processes.length} Kru, ${resources.length} Jenis Peralatan`,
                metrics: {
                  'Status Keamanan': isDeadlocked ? 'DEADLOCK DETECTED' : 'SAFE STATE',
                  'Siklus RAG': ragResult.hasDeadlock ? 'Aktif (Deadlock)' : '0 Siklus (Aman)',
                  'Safe Sequence': bankerResult.safeSequence.length > 0 ? bankerResult.safeSequence.join(' → ') : 'Tidak Ada',
                  'Mutex State': mutexLocked ? `LOCKED by ${mutexHolder}` : 'IDLE / UNLOCKED'
                },
                notes: `Evaluasi ${activeStrategy.toUpperCase()} pada ${processes.length} kru lapangan.`
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#f47558] text-[#f47558] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
            title="Simpan konfigurasi & status deadlock/sinkronisasi ke Riwayat"
          >
            <Zap size={14} />
            <span>Simpan Riwayat</span>
          </button>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#cfa07e] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
          >
            <ArrowLeft size={14} />
            <span>Command Center</span>
          </Link>
        </div>
      </div>

      {/* 2. STRATEGY SWITCHER & SIMULATION CONTROL BAR */}
      <div className="bg-[#141417] border border-[#222228] p-4 sm:p-5 rounded-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Strategy Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#0d0d10] border border-[#222228] p-1 rounded-sm">
          <button
            onClick={() => setActiveStrategy('rag')}
            className={`px-3.5 py-1.5 font-headline text-xs uppercase tracking-wider flex items-center gap-2 transition-all rounded-sm font-semibold ${
              activeStrategy === 'rag'
                ? 'bg-[#1e1e24] text-[#f47558] border-b-2 border-[#f47558]'
                : 'text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#18181f]'
            }`}
          >
            <Share2 size={14} />
            <span>1. Deteksi RAG & Siklus</span>
          </button>

          <button
            onClick={() => setActiveStrategy('banker')}
            className={`px-3.5 py-1.5 font-headline text-xs uppercase tracking-wider flex items-center gap-2 transition-all rounded-sm font-semibold ${
              activeStrategy === 'banker'
                ? 'bg-[#1e1e24] text-[#cfa07e] border-b-2 border-[#cfa07e]'
                : 'text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#18181f]'
            }`}
          >
            <Calculator size={14} />
            <span>2. Algoritma Banker</span>
          </button>

          <button
            onClick={() => setActiveStrategy('recovery')}
            className={`px-3.5 py-1.5 font-headline text-xs uppercase tracking-wider flex items-center gap-2 transition-all rounded-sm font-semibold ${
              activeStrategy === 'recovery'
                ? 'bg-[#1e1e24] text-[#10b981] border-b-2 border-[#10b981]'
                : 'text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#18181f]'
            }`}
          >
            <Wrench size={14} />
            <span>3. Mekanisme Pemulihan</span>
          </button>

          <button
            onClick={() => setActiveStrategy('sync')}
            className={`px-3.5 py-1.5 font-headline text-xs uppercase tracking-wider flex items-center gap-2 transition-all rounded-sm font-semibold ${
              activeStrategy === 'sync'
                ? 'bg-[#1e1e24] text-[#f47558] border-b-2 border-[#f47558]'
                : 'text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#18181f]'
            }`}
          >
            <Lock size={14} />
            <span>4. Sinkronisasi (Mutex & Kupon)</span>
          </button>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            onClick={handleTriggerChaos}
            className="px-3 py-1.5 bg-[#2c1313] border border-[#e25c50]/50 text-[#e25c50] hover:bg-[#e25c50] hover:text-white font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all rounded-sm"
          >
            <AlertOctagon size={14} />
            <span>Simulasi Deadlock (Chaos)</span>
          </button>

          <button
            onClick={handleApplySafeState}
            className="px-3 py-1.5 bg-[#17171d] border border-[#222228] hover:border-[#cfa07e] text-[#cfa07e] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all rounded-sm"
          >
            <ShieldCheck size={14} />
            <span>Skenario Aman (Safe)</span>
          </button>

          <button
            onClick={handleAutoResolve}
            className="px-3 py-1.5 bg-[#17171d] border border-[#f47558]/40 hover:bg-[#f47558] hover:text-black text-[#f47558] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all rounded-sm"
          >
            <Zap size={14} />
            <span>Pulihkan Otomatis</span>
          </button>

          <button
            onClick={handleResetDefaults}
            title="Reset Nilai Default"
            className="w-8 h-8 border border-[#222228] bg-[#17171d] hover:bg-[#222228] text-[#dec0b9] hover:text-[#f5efe6] flex items-center justify-center rounded-sm transition-all"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {/* 3. ACTIVE DEADLOCK ALERT BANNER */}
      {isDeadlocked && (
        <div className="bg-[#2a1314] border border-[#e25c50]/70 p-4 sm:p-5 rounded-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 border border-[#e25c50]/60 bg-[#e25c50]/10 flex items-center justify-center shrink-0 rounded-sm text-[#e25c50]">
              <ShieldAlert size={24} />
            </div>
            <div>
              <div className="font-headline text-base uppercase tracking-wider font-bold text-[#ffdcd8] flex items-center gap-2">
                <span>DEADLOCK TERDETEKSI — SIKLUS CIRCULAR WAIT AKTIF</span>
                <span className="px-1.5 py-0.2 bg-[#e25c50] text-black font-mono text-[9px] tracking-widest uppercase font-bold rounded-sm">
                  CRITICAL LOCK
                </span>
              </div>
              <p className="font-body text-xs sm:text-sm text-[#ffdcd8]/90 mt-1 leading-relaxed">
                {ragResult.hasDeadlock && ragResult.cyclePath.length > 0 ? (
                  <>
                    Siklus saling mengunci (Mutual Exclusion Dependency) terdeteksi pada RAG:{' '}
                    <code className="font-mono text-xs font-bold text-[#f47558] bg-[#101014] px-1.5 py-0.5 border border-[#e25c50]/30 rounded">
                      {ragResult.cyclePath.join(' → ')}
                    </code>
                    . Tim kru saling menahan alat yang dibutuhkan untuk melanjutkan soundcheck!
                  </>
                ) : (
                  'Sistem berada dalam kondisi UNSAFE STATE! Vektor sumber daya bebas tidak dapat menjamin alokasi aman tanpa terjadi kebuntuan.'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveStrategy('recovery')}
            className="px-4 py-2 bg-[#e25c50] hover:bg-[#ff7b6f] text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shrink-0 rounded-sm"
          >
            <span>Solusi Pemulihan</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* 4. MAIN WORKSPACE: STRATEGY CONTENT PANELS */}
      {activeStrategy === 'rag' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Left (7 Cols): Interactive SVG RAG Canvas */}
          <div className="xl:col-span-7 flex flex-col gap-4 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#222228] pb-3">
              <div>
                <h2 className="font-headline text-base sm:text-lg uppercase tracking-wider text-[#f5efe6] font-bold">
                  Resource Allocation Graph (RAG)
                </h2>
                <span className="font-body text-xs text-[#dec0b9]">
                  Topologi real-time relasi Kru Panggung (Proses) vs Peralatan (Resource)
                </span>
              </div>
              <div className="flex items-center gap-4 font-mono text-[11px]">
                <span className="flex items-center gap-1.5 text-[#f5efe6]">
                  <span className="w-3 h-1 bg-[#cfa07e] inline-block"></span>
                  Alokasi (R → P)
                </span>
                <span className="flex items-center gap-1.5 text-[#f5efe6]">
                  <span className="w-3 h-1 bg-[#f47558] inline-block"></span>
                  Request (P → R)
                </span>
              </div>
            </div>

            {/* SVG Canvas Box */}
            <div className="relative w-full h-[360px] bg-[#0a0a0d] border border-[#222228] p-4 flex items-center justify-center overflow-hidden rounded-sm">
              {/* Subtle grid pattern background */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1b1b22_1px,transparent_1px),linear-gradient(to_bottom,#1b1b22_1px,transparent_1px)] bg-[size:36px_36px] opacity-40"></div>

              <svg
                viewBox="0 0 640 330"
                className="w-full h-full relative z-10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  {/* Arrow markers */}
                  <marker
                    id="arrow-ochre"
                    markerWidth="6"
                    markerHeight="6"
                    refX="7"
                    refY="5"
                    viewBox="0 0 10 10"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#cfa07e" />
                  </marker>
                  <marker
                    id="arrow-coral"
                    markerWidth="6"
                    markerHeight="6"
                    refX="7"
                    refY="5"
                    viewBox="0 0 10 10"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#f47558" />
                  </marker>
                  <marker
                    id="arrow-crimson"
                    markerWidth="7"
                    markerHeight="7"
                    refX="7"
                    refY="5"
                    viewBox="0 0 10 10"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 9 5 L 0 9 z" fill="#e25c50" />
                  </marker>
                </defs>

                {/* GRAPH EDGES */}
                <g id="normal-edges">
                  {/* Edges dynamically mapped based on RAG connections */}
                  {/* R1 (160, 85) -> P1 (160, 235) : Allocation */}
                  <path
                    d="M 160 110 L 160 205"
                    stroke="#cfa07e"
                    strokeWidth="1.75"
                    strokeDasharray="3 3"
                    markerEnd="url(#arrow-ochre)"
                  />
                  {/* P1 (160, 235) -> R2 (320, 85) : Request */}
                  <path
                    d="M 185 220 L 300 110"
                    stroke="#f47558"
                    strokeWidth="1.75"
                    markerEnd="url(#arrow-coral)"
                  />
                  {/* R2 (320, 85) -> P2 (320, 235) : Allocation */}
                  <path
                    d="M 320 110 L 320 205"
                    stroke="#cfa07e"
                    strokeWidth="1.75"
                    strokeDasharray="3 3"
                    markerEnd="url(#arrow-ochre)"
                  />
                  {/* P2 (320, 235) -> R3 (480, 85) : Request */}
                  <path
                    d="M 345 220 L 460 110"
                    stroke="#f47558"
                    strokeWidth="1.75"
                    markerEnd="url(#arrow-coral)"
                  />
                  {/* R3 (480, 85) -> P3 (480, 235) : Allocation */}
                  <path
                    d="M 480 110 L 480 205"
                    stroke="#cfa07e"
                    strokeWidth="1.75"
                    strokeDasharray="3 3"
                    markerEnd="url(#arrow-ochre)"
                  />
                </g>

                {/* Deadlock Cycle Edges (Highlighted in red pulse when deadlocked) */}
                {ragResult.hasDeadlock && (
                  <g id="deadlock-cycle-edges">
                    <path
                      d="M 185 220 L 300 110"
                      stroke="#e25c50"
                      strokeWidth="2.5"
                      strokeDasharray="5 3"
                      markerEnd="url(#arrow-crimson)"
                      className="animate-pulse"
                    />
                    <path
                      d="M 320 110 L 320 205"
                      stroke="#e25c50"
                      strokeWidth="2.5"
                      strokeDasharray="5 3"
                      markerEnd="url(#arrow-crimson)"
                      className="animate-pulse"
                    />
                    <path
                      d="M 295 225 C 230 195, 210 155, 185 110"
                      stroke="#e25c50"
                      strokeWidth="2.5"
                      strokeDasharray="5 3"
                      markerEnd="url(#arrow-crimson)"
                      className="animate-pulse"
                    />
                    <path
                      d="M 160 110 L 160 205"
                      stroke="#e25c50"
                      strokeWidth="2.5"
                      strokeDasharray="5 3"
                      markerEnd="url(#arrow-crimson)"
                      className="animate-pulse"
                    />
                  </g>
                )}

                {/* RESOURCE NODES (Rectangles with instance dots) */}
                {/* R1: Mixer Audio */}
                <g>
                  <rect
                    x="108"
                    y="62"
                    width="104"
                    height="48"
                    rx="2"
                    fill="#17171d"
                    stroke={ragResult.cyclePath.includes('R1') ? '#e25c50' : '#343440'}
                    strokeWidth={ragResult.cyclePath.includes('R1') ? '2' : '1'}
                  />
                  <text
                    x="160"
                    y="80"
                    fill="#f3eee7"
                    fontFamily="Oswald"
                    fontSize="11"
                    fontWeight="600"
                    textAnchor="middle"
                  >
                    R1 // MIXER AUDIO
                  </text>
                  <rect x="142" y="93" width="8" height="4" fill="#cfa07e" />
                  <rect x="156" y="93" width="8" height="4" fill="#cfa07e" />
                  <rect x="170" y="93" width="8" height="4" fill="#343440" />
                </g>

                {/* R2: Wireless Mic Rack */}
                <g>
                  <rect
                    x="268"
                    y="62"
                    width="104"
                    height="48"
                    rx="2"
                    fill="#17171d"
                    stroke={ragResult.cyclePath.includes('R2') ? '#e25c50' : '#343440'}
                    strokeWidth={ragResult.cyclePath.includes('R2') ? '2' : '1'}
                  />
                  <text
                    x="320"
                    y="80"
                    fill="#f3eee7"
                    fontFamily="Oswald"
                    fontSize="11"
                    fontWeight="600"
                    textAnchor="middle"
                  >
                    R2 // MIC RACK
                  </text>
                  <rect x="310" y="93" width="8" height="4" fill="#cfa07e" />
                  <rect x="324" y="93" width="8" height="4" fill="#343440" />
                </g>

                {/* R3: Lighting Rig Truss */}
                <g>
                  <rect
                    x="428"
                    y="62"
                    width="104"
                    height="48"
                    rx="2"
                    fill="#17171d"
                    stroke={ragResult.cyclePath.includes('R3') ? '#e25c50' : '#343440'}
                    strokeWidth={ragResult.cyclePath.includes('R3') ? '2' : '1'}
                  />
                  <text
                    x="480"
                    y="80"
                    fill="#f3eee7"
                    fontFamily="Oswald"
                    fontSize="11"
                    fontWeight="600"
                    textAnchor="middle"
                  >
                    R3 // LIGHT TRUSS
                  </text>
                  <rect x="476" y="93" width="8" height="4" fill="#cfa07e" />
                </g>

                {/* PROCESS NODES (Circular nodes) */}
                {/* P1: Sound Kru */}
                <g>
                  <circle
                    cx="160"
                    cy="235"
                    r="26"
                    fill="#1b1b22"
                    stroke={ragResult.cyclePath.includes('P1') ? '#e25c50' : '#f47558'}
                    strokeWidth="2"
                  />
                  <text
                    x="160"
                    y="233"
                    fill="#f3eee7"
                    fontFamily="Oswald"
                    fontSize="13"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    P1
                  </text>
                  <text
                    x="160"
                    y="247"
                    fill="#dec0b9"
                    fontFamily="JetBrains Mono"
                    fontSize="8.5"
                    textAnchor="middle"
                  >
                    KRU AUDIO
                  </text>
                </g>

                {/* P2: Light Kru */}
                <g>
                  <circle
                    cx="320"
                    cy="235"
                    r="26"
                    fill="#1b1b22"
                    stroke={ragResult.cyclePath.includes('P2') ? '#e25c50' : '#f47558'}
                    strokeWidth="2"
                  />
                  <text
                    x="320"
                    y="233"
                    fill="#f3eee7"
                    fontFamily="Oswald"
                    fontSize="13"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    P2
                  </text>
                  <text
                    x="320"
                    y="247"
                    fill="#dec0b9"
                    fontFamily="JetBrains Mono"
                    fontSize="8.5"
                    textAnchor="middle"
                  >
                    LIGHTING
                  </text>
                </g>

                {/* P3: Visual LED Kru */}
                <g>
                  <circle
                    cx="480"
                    cy="235"
                    r="26"
                    fill="#1b1b22"
                    stroke={ragResult.cyclePath.includes('P3') ? '#e25c50' : '#cfa07e'}
                    strokeWidth="2"
                  />
                  <text
                    x="480"
                    y="233"
                    fill="#f3eee7"
                    fontFamily="Oswald"
                    fontSize="13"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    P3
                  </text>
                  <text
                    x="480"
                    y="247"
                    fill="#dec0b9"
                    fontFamily="JetBrains Mono"
                    fontSize="8.5"
                    textAnchor="middle"
                  >
                    LED KRU
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* Right (5 Cols): Equipment Allocation Status & RAG Legend */}
          <div className="xl:col-span-5 flex flex-col justify-between gap-4 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
            <div className="flex flex-col gap-3">
              <div className="border-b border-[#222228] pb-3">
                <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-bold">
                  Status Alokasi Peralatan Panggung
                </h3>
                <span className="font-body text-xs text-[#dec0b9]">
                  Ketersediaan fisik peralatan di arena konser Nocturne
                </span>
              </div>

              {/* Resource Status Cards */}
              <div className="flex flex-col gap-2.5">
                {resources.map((res, rIdx) => {
                  const avail = availableVector[rIdx] || 0;
                  const inUse = res.total - avail;
                  const usePercent = Math.round((inUse / res.total) * 100);

                  return (
                    <div
                      key={res.id}
                      className="p-3 bg-[#0d0d10] border border-[#222228] rounded-sm flex flex-col gap-2 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#f5efe6] flex items-center gap-1.5">
                          <span className="text-[#cfa07e]">[{res.id}]</span>
                          <span>{res.name}</span>
                        </span>
                        <span className="text-[11px] text-[#dec0b9]">
                          Bebas: <strong className="text-[#10b981]">{avail}</strong> / Total:{' '}
                          <strong>{res.total}</strong>
                        </span>
                      </div>

                      <div className="w-full bg-[#1b1b22] h-2 rounded-none overflow-hidden flex border border-[#262630]">
                        <div
                          className="bg-[#cfa07e] h-full"
                          style={{ width: `${usePercent}%` }}
                        ></div>
                        <div
                          className="bg-[#10b981] h-full"
                          style={{ width: `${100 - usePercent}%` }}
                        ></div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[#a68b85]">
                        <span>Terpakai: {inUse} Unit ({usePercent}%)</span>
                        <span className={avail > 0 ? 'text-[#10b981]' : 'text-[#e25c50]'}>
                          {avail > 0 ? 'AVAILABLE' : 'EXHAUSTED (0)'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* RAG Rules Pedagogical Note */}
            <div className="p-3 bg-[#0d0d10] border border-[#222228] rounded-sm font-mono text-[11px] text-[#dec0b9] space-y-1">
              <div className="flex items-center gap-1.5 text-[#cfa07e] font-bold uppercase text-[10px]">
                <Info size={14} />
                <span>Teorema Deteksi Siklus RAG (Silberschatz):</span>
              </div>
              <p className="leading-snug text-[#a68b85]">
                • Jika setiap jenis sumber daya hanya memiliki <strong>1 instansi</strong>, maka keberadaan siklus pada RAG menjadi syarat perlu &amp; cukup terjadinya Deadlock.
              </p>
              <p className="leading-snug text-[#a68b85]">
                • Jika sumber daya memiliki <strong>beberapa instansi</strong>, siklus pada RAG belum tentu deadlock kecuali tidak ada proses di luar siklus yang dapat melepaskan resource.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* STRATEGY 2: BANKER ALGORITHM TABLE & SAFE SEQUENCE */}
      {activeStrategy === 'banker' && (
        <div className="flex flex-col gap-6 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#222228] pb-3">
            <div>
              <h2 className="font-headline text-base sm:text-lg uppercase tracking-wider text-[#f5efe6] font-bold">
                {isFestival ? 'Matriks Alokasi & Algoritma Banker' : "Banker's Safety Algorithm Matrix"}
              </h2>
              <span className="font-mono text-xs text-[#dec0b9]">
                Validasi Need Matrix (Need = Max - Allocation) dan ketersediaan Vektor Work (Available)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-[#a68b85] uppercase">VEKTOR AVAILABLE (W):</span>
              <span className="px-2.5 py-1 bg-[#0a0a0d] border border-[#222228] font-mono text-xs text-[#10b981] font-bold rounded-sm">
                [{availableVector.join(', ')}]
              </span>
            </div>
          </div>

          {/* Allocation & Max & Need Matrix Table */}
          <div className="w-full overflow-x-auto pb-2 scrollbar-none">
            <table className="w-full text-center border-collapse font-mono text-xs">
              <thead>
                <tr className="bg-[#0a0a0d] text-[#a68b85] border-b border-[#222228]">
                  <th className="py-2.5 px-3 text-left uppercase text-[10px]">Kru / Proses</th>
                  <th className="py-2.5 px-3 uppercase text-[10px] text-[#cfa07e]" colSpan={resources.length}>
                    Allocation (Saat Ini)
                  </th>
                  <th className="py-2.5 px-3 uppercase text-[10px] text-[#a68b85]" colSpan={resources.length}>
                    Max Demand (Maksimal)
                  </th>
                  <th className="py-2.5 px-3 uppercase text-[10px] text-[#f47558]" colSpan={resources.length}>
                    Need (Max - Allocation)
                  </th>
                </tr>
                <tr className="bg-[#101014] text-[11px] text-[#a68b85] border-b border-[#222228]">
                  <th className="py-1 px-3 text-left">ID & Nama</th>
                  {resources.map(r => (
                    <th key={`alloc-h-${r.id}`} className="py-1 px-2 text-[#cfa07e]">
                      {r.id}
                    </th>
                  ))}
                  {resources.map(r => (
                    <th key={`max-h-${r.id}`} className="py-1 px-2 text-[#a68b85]">
                      {r.id}
                    </th>
                  ))}
                  {resources.map(r => (
                    <th key={`need-h-${r.id}`} className="py-1 px-2 text-[#f47558]">
                      {r.id}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e1e24]">
                {processes.map((proc, pIdx) => {
                  const procNeed = bankerResult.needMatrix[pIdx]?.need || [];

                  return (
                    <tr key={proc.id} className="hover:bg-[#1a1a22] transition-colors">
                      <td className="py-2.5 px-3 text-left font-bold text-[#f5efe6] flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-[#f47558]"></span>
                        <span>{proc.id}</span>
                        <span className="text-[11px] text-[#a68b85] font-normal truncate max-w-[140px]">
                          ({proc.name})
                        </span>
                      </td>

                      {/* Allocation Values */}
                      {resources.map((_, rIdx) => (
                        <td key={`alloc-${proc.id}-${rIdx}`} className="py-2.5 px-2 text-[#cfa07e] font-semibold">
                          {proc.allocation[rIdx] || 0}
                        </td>
                      ))}

                      {/* Max Values */}
                      {resources.map((_, rIdx) => (
                        <td key={`max-${proc.id}-${rIdx}`} className="py-2.5 px-2 text-[#dec0b9]">
                          {proc.max[rIdx] || 0}
                        </td>
                      ))}

                      {/* Need Values */}
                      {resources.map((_, rIdx) => (
                        <td
                          key={`need-${proc.id}-${rIdx}`}
                          className="py-2.5 px-2 font-bold text-[#f47558] bg-[#f47558]/5"
                        >
                          {procNeed[rIdx] || 0}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Safe Sequence Display Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-[#0d0d10] border border-[#222228] rounded-sm font-mono">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] text-[#a68b85] uppercase tracking-wider">
                STATUS KESELAMATAN &amp; SAFE SEQUENCE:
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {bankerResult.isSafe ? (
                  bankerResult.safeSequence.map((stepId, sIdx) => (
                    <div key={stepId} className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-[#10b981]/15 border border-[#10b981]/40 text-[#10b981] font-bold text-xs rounded-sm">
                        {stepId}
                      </span>
                      {sIdx < bankerResult.safeSequence.length - 1 && (
                        <ArrowRight size={14} className="text-[#a68b85]" />
                      )}
                    </div>
                  ))
                ) : (
                  <span className="px-3 py-1 bg-[#e25c50]/20 border border-[#e25c50]/50 text-[#e25c50] font-bold text-xs rounded-sm">
                    TIDAK ADA SAFE SEQUENCE (DEADLOCK RISK)
                  </span>
                )}
              </div>
            </div>

            <span className="text-xs text-[#dec0b9]">
              {bankerResult.isSafe
                ? 'Semua kru dijamin dapat menyelesaikan soundcheck secara bergiliran.'
                : 'Sistem menolak alokasi baru untuk mencegah kemacetan total.'}
            </span>
          </div>

          {/* Step Log Stepper */}
          <div className="flex flex-col gap-2 pt-2">
            <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider font-semibold">
              LOG EVALUASI VEKTOR WORK STEP-BY-STEP:
            </span>
            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto font-mono text-xs">
              {bankerResult.stepLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="p-2.5 bg-[#0a0a0d] border border-[#222228] rounded-sm flex items-start gap-2 text-[#dec0b9]"
                >
                  <span className="text-[#cfa07e] font-bold shrink-0">Step {log.step}:</span>
                  <span>{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STRATEGY 3: DEADLOCK RECOVERY (TERMINATION & PREEMPTION) */}
      {activeStrategy === 'recovery' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Action 1: Process Termination (SIGKILL) */}
          <div className="bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 border-b border-[#222228] pb-3">
                <Trash2 size={20} className="text-[#e25c50]" />
                <div>
                  <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-bold">
                    1. Terminasi Kru / Proses (SIGKILL)
                  </h3>
                  <span className="font-body text-xs text-[#dec0b9]">
                    Batalkan tugas satu tim kru untuk membebaskan semua alat yang mereka tahan
                  </span>
                </div>
              </div>

              <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                Pilih kru panggung yang akan dibatalkan jadwal soundcheck-nya. Semua mixer, mic, dan truss yang saat ini dipegang oleh kru tersebut akan langsung dikembalikan ke pool bebas.
              </p>

              <div className="flex flex-col gap-1.5 pt-2 font-mono text-xs">
                <label className="text-[10px] text-[#a68b85] uppercase">Pilih Kru Sasaran:</label>
                <select
                  value={victimProcessId}
                  onChange={e => setVictimProcessId(e.target.value)}
                  className="bg-[#0d0d10] border border-[#222228] p-2 text-[#f5efe6] rounded-sm focus:outline-none"
                >
                  {processes.map(proc => (
                    <option key={proc.id} value={proc.id}>
                      {proc.id} - {proc.name} (Alokasi: [{proc.allocation.join(', ')}])
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleTerminateProcess}
              className="w-full py-2.5 bg-[#e25c50] hover:bg-[#ff7a6d] text-black font-headline uppercase tracking-wider text-sm font-bold transition-all rounded-sm flex items-center justify-center gap-2"
            >
              <Trash2 size={16} />
              <span>Eksekusi Terminasi ({victimProcessId})</span>
            </button>
          </div>

          {/* Action 2: Resource Preemption */}
          <div className="bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 border-b border-[#222228] pb-3">
                <Wrench size={20} className="text-[#cfa07e]" />
                <div>
                  <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-bold">
                    2. Penyitaan Paksa Sumber Daya (Preemption)
                  </h3>
                  <span className="font-body text-xs text-[#dec0b9]">
                    Ambil paksa unit alat tertentu dari kru tanpa membatalkan seluruh tugasnya
                  </span>
                </div>
              </div>

              <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                Manajer logistik dapat menyita unit peralatan tertentu dari tim kru yang sedang menahannya untuk diberikan kepada kru prioritas lain yang dapat segera selesai.
              </p>

              <div className="grid grid-cols-3 gap-2 pt-2 font-mono text-xs">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-[#a68b85] uppercase">Kru:</label>
                  <select
                    value={preemptProcessId}
                    onChange={e => setPreemptProcessId(e.target.value)}
                    className="bg-[#0d0d10] border border-[#222228] p-2 text-[#f5efe6] rounded-sm focus:outline-none"
                  >
                    {processes.map(proc => (
                      <option key={proc.id} value={proc.id}>
                        {proc.id}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-[#a68b85] uppercase">Alat:</label>
                  <select
                    value={preemptResourceIndex}
                    onChange={e => setPreemptResourceIndex(Number(e.target.value))}
                    className="bg-[#0d0d10] border border-[#222228] p-2 text-[#f5efe6] rounded-sm focus:outline-none"
                  >
                    {resources.map((res, idx) => (
                      <option key={res.id} value={idx}>
                        {res.id} ({res.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-[#a68b85] uppercase">Jumlah Unit:</label>
                  <select
                    value={preemptUnits}
                    onChange={e => setPreemptUnits(Number(e.target.value))}
                    className="bg-[#0d0d10] border border-[#222228] p-2 text-[#f5efe6] rounded-sm focus:outline-none"
                  >
                    <option value={1}>1 Unit</option>
                    <option value={2}>2 Unit</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              onClick={handlePreemptResource}
              className="w-full py-2.5 bg-[#cfa07e] hover:bg-[#ffc69c] text-black font-headline uppercase tracking-wider text-sm font-bold transition-all rounded-sm flex items-center justify-center gap-2"
            >
              <Zap size={16} />
              <span>Sita Alat dari {preemptProcessId}</span>
            </button>
          </div>
        </div>
      )}

      {/* STRATEGY 4: SYNCHRONIZATION (MUTEX LOCK & COUNTING SEMAPHORE) */}
      {activeStrategy === 'sync' && (
        <div className="flex flex-col gap-6">
          {/* Top Info Banner */}
          <div className="bg-[#141417] border border-[#222228] p-5 rounded-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-[#f47558] animate-pulse"></span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#f47558] font-bold">
                  MUTUAL EXCLUSION & CRITICAL SECTION CONTROL
                </span>
              </div>
              <h2 className="font-headline text-xl text-[#f5efe6] uppercase tracking-wide font-bold">
                Simulasi Akses Konkuren &amp; Sinkronisasi
              </h2>
              <p className="font-body text-xs text-[#dec0b9] max-w-2xl leading-relaxed mt-0.5">
                Mencegah <em>Race Condition</em> pada konsol mixer utama dan mengelola kuota peralatan menggunakan mekanisme penguncian atomik Mutex (Mutual Exclusion) dan Counting Semaphore.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleTriggerRaceCondition}
                className="px-3 py-1.5 bg-[#2c1313] hover:bg-[#e25c50] text-[#e25c50] hover:text-black border border-[#e25c50]/50 font-mono text-xs font-bold uppercase tracking-wider transition-all rounded-sm"
              >
                Simulasikan Race Condition
              </button>
              <button
                onClick={handleResetSync}
                className="p-1.5 bg-[#1b1b1d] border border-[#222228] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] rounded-sm transition-colors"
                title="Reset State Sinkronisasi"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left (7 Cols): Critical Section & Mutex Visualizer */}
            <div className="lg:col-span-7 flex flex-col gap-5 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
              <div className="flex items-center justify-between border-b border-[#222228] pb-3">
                <div className="flex items-center gap-2">
                  <Sliders size={18} className="text-[#f47558]" />
                  <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-bold">
                    Critical Section: Konsol Mixer Soundcheck Utama
                  </h3>
                </div>
                <span className={`px-2 py-0.5 rounded-sm font-mono text-xs font-bold ${
                  raceConditionHazard
                    ? 'bg-[#e25c50]/20 text-[#e25c50] border border-[#e25c50]/50 animate-pulse'
                    : mutexLocked
                    ? 'bg-[#cfa07e]/20 text-[#cfa07e] border border-[#cfa07e]/50'
                    : 'bg-[#10b981]/20 text-[#10b981] border border-[#10b981]/50'
                }`}>
                  {raceConditionHazard ? 'RACE HAZARD' : mutexLocked ? 'MUTEX LOCKED' : 'IDLE / AVAILABLE'}
                </span>
              </div>

              {/* Hardware Console Box */}
              <div className={`p-5 rounded-sm border transition-all flex flex-col gap-4 ${
                raceConditionHazard
                  ? 'bg-[#2a1314] border-[#e25c50] shadow-lg shadow-[#e25c50]/15'
                  : mutexLocked
                  ? 'bg-[#1e1c18] border-[#cfa07e] shadow-lg shadow-[#cfa07e]/15'
                  : 'bg-[#0d0d10] border-[#222228]'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#262630] pb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-sm flex items-center justify-center font-bold ${
                      raceConditionHazard ? 'bg-[#e25c50] text-black' : mutexLocked ? 'bg-[#cfa07e] text-black' : 'bg-[#222228] text-[#dec0b9]'
                    }`}>
                      {mutexLocked ? <Lock size={18} /> : <Unlock size={18} />}
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider block">
                        Pemegang Akses Saat Ini:
                      </span>
                      <span className="font-headline text-base text-[#f5efe6] font-bold uppercase">
                        {raceConditionHazard ? 'Kru Audio (P1) × Kru Lighting (P2) [TABRAKAN!]' : mutexHolder ? `${mutexHolder} (Akses Eksklusif)` : 'Tidak Ada (Siap Menerima Kru)'}
                      </span>
                    </div>
                  </div>

                  {mutexLocked && (
                    <button
                      onClick={handleReleaseMutex}
                      className="px-3 py-1.5 bg-[#10b981] hover:bg-[#20cf97] text-black font-mono text-xs font-bold uppercase tracking-wider rounded-sm transition-all shrink-0 flex items-center gap-1.5"
                    >
                      <Unlock size={14} />
                      <span>Release Mutex Lock</span>
                    </button>
                  )}
                </div>

                {/* Master Audio Fader DB Meter */}
                <div className="flex flex-col gap-2 font-mono text-xs">
                  <div className="flex justify-between uppercase text-[11px]">
                    <span className="text-[#a68b85]">Master Audio Fader Level:</span>
                    <span className={`font-bold ${raceConditionHazard ? 'text-[#e25c50] animate-bounce' : 'text-[#cfa07e]'}`}>
                      {masterFaderDB} dB {raceConditionHazard && '(DISTORSI CLIPPING!)'}
                    </span>
                  </div>
                  <div className="w-full bg-[#1b1b22] h-3 rounded-none overflow-hidden flex border border-[#262630]">
                    <div
                      className={`h-full transition-all duration-300 ${
                        raceConditionHazard ? 'bg-[#e25c50]' : 'bg-[#cfa07e]'
                      }`}
                      style={{ width: `${Math.min(100, (masterFaderDB / 140) * 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-[#a68b85]">
                    <span>0 dB (Mute)</span>
                    <span>100 dB (Standar Konser)</span>
                    <span className="text-[#e25c50]">140 dB (Peak Hazard)</span>
                  </div>
                </div>

                {/* Hazard description if race condition occurred */}
                {raceConditionHazard && (
                  <div className="p-3 bg-[#1e0d0e] border border-[#e25c50]/60 rounded-sm font-mono text-xs text-[#ffdcd8] leading-relaxed">
                    <strong>Peringatan Race Condition:</strong> Dua proses mengakses memori bersama secara konkuren tanpa sinkronisasi atomik. Nilai fader saling bertimpa dan menghasilkan state yang tidak konsisten.
                  </div>
                )}
              </div>

              {/* Waiting Queue (Sleep state) */}
              <div className="flex flex-col gap-2 font-mono text-xs">
                <span className="text-[10px] uppercase tracking-wider text-[#a68b85] font-bold">
                  ANTREAN BLOCKED / SLEEP (MENUNGGU MUTEX DIRILIS):
                </span>
                <div className="min-h-[46px] p-2.5 bg-[#0d0d10] border border-[#222228] rounded-sm flex items-center gap-2 flex-wrap">
                  {waitingQueue.length > 0 ? (
                    waitingQueue.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-[#1a1a1f] border border-[#2d2d38] text-[#cfa07e] rounded-sm flex items-center gap-1.5 font-bold"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#cfa07e]"></span>
                        {item} (Antrean #{idx + 1})
                      </span>
                    ))
                  ) : (
                    <span className="text-[#555] italic text-[11px]">
                      Tidak ada kru yang terblokir. Antrean kosong.
                    </span>
                  )}
                </div>
              </div>

              {/* Crew Action Buttons */}
              <div className="flex flex-col gap-2 pt-2 border-t border-[#222228]">
                <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider font-semibold">
                  Minta Akses Konsol Soundcheck (Acquire Lock):
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-xs">
                  {processes.slice(0, 3).map(proc => (
                    <button
                      key={proc.id}
                      onClick={() => handleRequestMutex(proc.id)}
                      className="p-2.5 bg-[#0d0d10] hover:bg-[#1a1a20] border border-[#222228] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] rounded-sm transition-all flex flex-col items-center gap-1 text-center"
                    >
                      <span className="font-bold text-[#f5efe6]">{proc.id}</span>
                      <span className="text-[10px] text-[#a68b85] truncate max-w-full">{proc.name}</span>
                      <span className="text-[9px] text-[#f47558] mt-0.5">acquire(mutex)</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right (5 Cols): Counting Semaphore & Atomic Logs */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-5 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
              {/* Counting Semaphore Section */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between border-b border-[#222228] pb-3">
                  <div className="flex items-center gap-2">
                    <Radio size={18} className="text-[#cfa07e]" />
                    <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-bold">
                      Counting Semaphore: Wireless Mic
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-[#cfa07e] font-bold">
                    {semaphoreCount} / {semaphoreMax} Kuota Bebas
                  </span>
                </div>

                <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                  Semaphore bertipe <em>Counting</em> mengontrol akses ke pool instansi alat fisik (3 unit Mic Pack). Jika kuota habis (0), pemanggilan <code>wait()</code> berikutnya akan terblokir.
                </p>

                {/* Mic Slots Grid */}
                <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs">
                  {[1, 2, 3].map(slotNum => {
                    const isAvailable = slotNum <= semaphoreCount;
                    return (
                      <div
                        key={slotNum}
                        className={`p-2.5 rounded-sm border flex flex-col items-center gap-1 ${
                          isAvailable
                            ? 'bg-[#0f1f18] border-[#10b981]/50 text-[#10b981]'
                            : 'bg-[#1b1b22] border-[#262630] text-[#a68b85]'
                        }`}
                      >
                        <Radio size={16} />
                        <span className="font-bold text-[11px]">MIC #{slotNum}</span>
                        <span className="text-[9px] uppercase font-semibold">
                          {isAvailable ? 'BEBAS' : 'TERPAKAI'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Semaphore Operation Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
                  <button
                    onClick={() => handleAcquireSemaphore('Kru Lapangan')}
                    className="py-2 px-3 bg-[#17171d] hover:bg-[#202028] border border-[#222228] hover:border-[#cfa07e] text-[#cfa07e] rounded-sm font-bold uppercase transition-all"
                  >
                    wait(mic_sem) -1
                  </button>
                  <button
                    onClick={() => handleReleaseSemaphore('Kru Lapangan')}
                    className="py-2 px-3 bg-[#17171d] hover:bg-[#202028] border border-[#222228] hover:border-[#10b981] text-[#10b981] rounded-sm font-bold uppercase transition-all"
                  >
                    signal(mic_sem) +1
                  </button>
                </div>
              </div>

              {/* Atomic Event Stream Log */}
              <div className="flex flex-col gap-2 pt-2 border-t border-[#222228]">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#a68b85] uppercase">
                  <span>ATOMIC OPERATION LOG (STD_SYNC)</span>
                  <span>{syncLogs.length} Records</span>
                </div>

                <div className="max-h-44 overflow-y-auto flex flex-col gap-1.5 font-mono text-xs">
                  {syncLogs.map(log => (
                    <div
                      key={log.id}
                      className="p-2 bg-[#0d0d10] border border-[#1a1a1f] rounded-sm flex items-start gap-2 text-[#dec0b9]"
                    >
                      <span className="text-[#a68b85] text-[10px] shrink-0">[{log.time}]</span>
                      <span className={`px-1 py-0.2 rounded-xs text-[9px] font-bold shrink-0 uppercase ${
                        log.type === 'danger'
                          ? 'bg-[#e25c50]/20 text-[#e25c50]'
                          : log.type === 'warning'
                          ? 'bg-[#cfa07e]/20 text-[#cfa07e]'
                          : log.type === 'success'
                          ? 'bg-[#10b981]/20 text-[#10b981]'
                          : 'bg-[#1a1a1f] text-[#dec0b9]'
                      }`}>
                        {log.action}
                      </span>
                      <span className="text-[11px] leading-snug">{log.result}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

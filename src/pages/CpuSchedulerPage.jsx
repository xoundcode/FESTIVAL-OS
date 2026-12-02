import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  simulateFCFS, 
  simulateSJF, 
  simulateSRTF, 
  simulatePriority, 
  simulatePriorityPreemptive,
  simulateRoundRobin, 
  compareAllAlgorithms,
  getProcessColor 
} from '../algorithms/cpuScheduling';
import { 
  Cpu, 
  Play, 
  Pause, 
  RotateCcw, 
  SkipForward, 
  SkipBack, 
  Plus, 
  Trash2, 
  ArrowLeft, 
  BarChart3, 
  Zap, 
  Layers, 
  Info,
  Award
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Legend
} from 'recharts';

/**
 * Modul Simulasi CPU Scheduling FESTIVAL-OS
 * Analogi: Penjadwalan giliran tampil musisi/band di Panggung Utama (CPU Core)
 * dengan antrean Backstage (Ready Queue) dan visualisasi Gantt Chart.
 *
 * Rumus metrik utama:
 * - Turnaround Time (TAT) = Completion Time (CT) - Arrival Time (AT)
 * - Waiting Time (WT) = Turnaround Time (TAT) - Burst Time (BT)
 * - Response Time (RT) = Waktu pertama kali mendapat akses CPU - Arrival Time (AT)
 */

// Preset dataset bawaan untuk eksplorasi akademik dan skenario demo presentasi
const PRESET_DATASETS = {
  default: [
    { id: 'P1', name: 'Sheila On 7', arrivalTime: 0, burstTime: 6, priority: 2 },
    { id: 'P2', name: 'NOAH', arrivalTime: 2, burstTime: 4, priority: 3 },
    { id: 'P3', name: 'Dewa 19', arrivalTime: 4, burstTime: 8, priority: 1 },
    { id: 'P4', name: 'Hindia', arrivalTime: 6, burstTime: 3, priority: 4 },
    { id: 'P5', name: 'Reality Club', arrivalTime: 8, burstTime: 5, priority: 2 },
  ],
  rush: [
    { id: 'P1', name: 'Sheila On 7', arrivalTime: 0, burstTime: 6, priority: 2 },
    { id: 'P2', name: 'NOAH', arrivalTime: 1, burstTime: 4, priority: 1 },
    { id: 'P3', name: 'Dewa 19', arrivalTime: 2, burstTime: 7, priority: 3 },
    { id: 'P4', name: 'Hindia', arrivalTime: 3, burstTime: 3, priority: 2 },
    { id: 'P5', name: 'Reality Club', arrivalTime: 4, burstTime: 2, priority: 1 },
  ],
  convoy: [
    { id: 'P1', name: 'Mega Giant Band', arrivalTime: 0, burstTime: 18, priority: 3 },
    { id: 'P2', name: 'Pocket Indie Trio', arrivalTime: 1, burstTime: 2, priority: 2 },
    { id: 'P3', name: 'Quick Solo Beat', arrivalTime: 2, burstTime: 2, priority: 1 },
    { id: 'P4', name: 'Micro Synth Act', arrivalTime: 3, burstTime: 3, priority: 4 },
  ],
  headliner: [
    { id: 'P1', name: 'Warmup Crew A', arrivalTime: 0, burstTime: 8, priority: 4 },
    { id: 'P2', name: 'Opening DJ Set', arrivalTime: 2, burstTime: 7, priority: 3 },
    { id: 'P3', name: 'Star Headliner X', arrivalTime: 3, burstTime: 6, priority: 1 },
    { id: 'P4', name: 'Support Act Neo', arrivalTime: 5, burstTime: 4, priority: 2 },
  ],
  lineup6: [
    { id: 'P1', name: 'Band A', arrivalTime: 0, burstTime: 8, priority: 3 },
    { id: 'P2', name: 'Band B', arrivalTime: 1, burstTime: 4, priority: 1 },
    { id: 'P3', name: 'Band C', arrivalTime: 2, burstTime: 9, priority: 4 },
    { id: 'P4', name: 'Band D', arrivalTime: 3, burstTime: 5, priority: 2 },
    { id: 'P5', name: 'Band E', arrivalTime: 4, burstTime: 2, priority: 4 },
    { id: 'P6', name: 'Band F', arrivalTime: 5, burstTime: 6, priority: 3 },
  ],
  equal: [
    { id: 'P1', name: 'Stage Act Alpha', arrivalTime: 0, burstTime: 4, priority: 2 },
    { id: 'P2', name: 'Stage Act Beta', arrivalTime: 1, burstTime: 4, priority: 2 },
    { id: 'P3', name: 'Stage Act Gamma', arrivalTime: 2, burstTime: 4, priority: 1 },
    { id: 'P4', name: 'Stage Act Delta', arrivalTime: 3, burstTime: 4, priority: 3 },
  ]
};

// Ringkasan singkat karakteristik tiap algoritma untuk panduan cepat saat simulasi/presentasi
const ALGORITHM_NOTES = {
  FCFS: 'Non-preemptive berdasarkan urutan kedatangan (Arrival Time). Mudah diimplementasikan, namun berpotensi memicu Convoy Effect.',
  SJF: 'Non-preemptive memilih proses dengan Burst Time terpendek di antrean siap; meminimalkan rata-rata waktu tunggu untuk set statis.',
  SRTF: 'Versi preemptive dari SJF: jika ada proses baru datang dengan sisa waktu lebih singkat, CPU dapat beralih.',
  PRIORITY: 'Non-preemptive berdasarkan prioritas (angka kecil = prioritas lebih tinggi); proses selesai dulu sebelum berpindah.',
  PRIORITY_P: 'Preemptive berbasis prioritas: penampil berprioritas lebih tinggi (misal Headliner prio 1) dapat mengambil alih panggung.',
  RR: 'Preemptive berbasis Time Quantum: tiap proses mendapat jatah waktu maksimal sesuai Quantum sebelum giliran berputar.',
};

export default function CpuSchedulerPage() {
  const { isFestival, labels, showToast, addSimulationHistory } = useAppContext();

  // State konfigurasi algoritma
  const [selectedAlgo, setSelectedAlgo] = useState('PRIORITY');
  const [quantum, setQuantum] = useState(2);
  const [processes, setProcesses] = useState(() => {
    return PRESET_DATASETS.default.map((p, idx) => ({ ...p, color: getProcessColor(idx) }));
  });

  // State simulasi playback
  const [currentTick, setCurrentTick] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1); // 0.5x, 1x, 2x

  // State input form tambah penampil
  const [newName, setNewName] = useState('');
  const [newAT, setNewAT] = useState('0');
  const [newBT, setNewBT] = useState('4');
  const [newPriority, setNewPriority] = useState('2');

  const playbackTimerRef = useRef(null);

  // Jalankan algoritma yang dipilih
  const simulationResult = useMemo(() => {
    switch (selectedAlgo) {
      case 'FCFS':
        return simulateFCFS(processes);
      case 'SJF':
        return simulateSJF(processes);
      case 'SRTF':
        return simulateSRTF(processes);
      case 'PRIORITY':
        return simulatePriority(processes);
      case 'PRIORITY_P':
        return simulatePriorityPreemptive(processes);
      case 'RR':
        return simulateRoundRobin(processes, quantum);
      default:
        return simulateFCFS(processes);
    }
  }, [selectedAlgo, processes, quantum]);

  // Hitung komparasi seluruh algoritma untuk Recharts
  const comparisonData = useMemo(() => {
    return compareAllAlgorithms(processes, quantum);
  }, [processes, quantum]);

  // State tick saat ini dalam simulasi
  const totalTicks = simulationResult.totalTicks || 1;
  const clampedTick = Math.min(currentTick, Math.max(0, totalTicks - 1));
  const currentStepData = simulationResult.timeline[clampedTick] || {
    tick: clampedTick,
    activeProcess: null,
    readyQueue: [],
    reason: 'Panggung siap untuk simulasi.',
  };

  // Playback Loop Effect
  useEffect(() => {
    if (isPlaying) {
      playbackTimerRef.current = setInterval(() => {
        setCurrentTick(prev => {
          if (prev >= totalTicks - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1000 / speed);
    } else {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    }

    return () => {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    };
  }, [isPlaying, totalTicks, speed]);

  // Reset tick saat algoritma berubah
  const handleSelectAlgo = (algoKey) => {
    setSelectedAlgo(algoKey);
    setIsPlaying(false);
    setCurrentTick(0);
  };

  const handleTogglePlay = () => {
    if (currentTick >= totalTicks - 1) {
      setCurrentTick(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setCurrentTick(prev => Math.min(totalTicks - 1, prev + 1));
  };

  const handleStepBack = () => {
    setIsPlaying(false);
    setCurrentTick(prev => Math.max(0, prev - 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentTick(0);
  };

  const handleLoadPreset = (presetKey) => {
    const data = PRESET_DATASETS[presetKey];
    if (data) {
      setProcesses(data.map((p, idx) => ({ ...p, color: getProcessColor(idx) })));
      setCurrentTick(0);
      setIsPlaying(false);
      showToast(`Preset "${presetKey}" berhasil dimuat!`);
    }
  };

  const handleAddProcess = (e) => {
    e.preventDefault();
    const at = Math.min(30, Math.max(0, parseInt(newAT, 10) || 0));
    const bt = Math.min(30, Math.max(1, parseInt(newBT, 10) || 1));
    const prio = Math.min(4, Math.max(1, parseInt(newPriority, 10) || 1));
    const maxId = processes.reduce((m, p) => Math.max(m, parseInt(String(p.id).replace(/\D/g, ''), 10) || 0), 0);
    const nextIndex = maxId + 1;
    const name = newName.trim() || `${isFestival ? 'Band' : 'Process'} ${nextIndex}`;

    const newProc = {
      id: `P${nextIndex}`,
      name,
      arrivalTime: at,
      burstTime: bt,
      priority: prio,
      color: getProcessColor(processes.length),
    };

    setProcesses(prev => [...prev, newProc]);
    setNewName('');
    setCurrentTick(0);
    setIsPlaying(false);
    showToast(`Penampil "${name}" ditambahkan ke jadwal.`);
  };

  const handleDeleteProcess = (id) => {
    if (processes.length <= 1) {
      showToast('Minimal harus ada satu penampil dalam jadwal.');
      return;
    }
    setProcesses(prev => prev.filter(p => p.id !== id));
    setCurrentTick(0);
    setIsPlaying(false);
    showToast(`Penampil ${id} dihapus.`);
  };

  // Hitung progress bar musisi aktif
  const activeProc = currentStepData.activeProcess;
  const activeProgressPct = activeProc 
    ? Math.min(100, Math.round(((activeProc.burstTime - activeProc.remainingTime) / activeProc.burstTime) * 100))
    : 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* 1. TOP HEADER & BREADCRUMB */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 pb-6 hairline-b">
        <div className="space-y-3 min-w-0">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-sm bg-[#1b1b1d] border border-[#f47558]/40 text-[#f47558] font-mono text-[10px] uppercase tracking-widest font-bold">
              MODUL 01 // CPU STAGE SCHEDULER
            </span>
            <span className="text-[#363230] font-mono text-xs">/</span>
            <span className="font-mono text-xs text-[#cfa07e] uppercase tracking-wider">
              {isFestival ? 'SIMULATOR PANGGUNG UTAMA' : 'CPU CORE DISPATCHER ENGINE'}
            </span>
          </div>
          <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl text-[#f5efe6] uppercase tracking-wide font-bold">
            {labels.cpu}
          </h1>
          <p className="font-body text-xs sm:text-sm text-[#dec0b9] max-w-3xl leading-relaxed">
            Eksplorasi deterministik 6 algoritma penjadwalan CPU: FCFS, SJF (Non-Preemptive &amp; Preemptive/SRTF), Priority (Non-Preemptive &amp; Preemptive), serta Round Robin. Amati peralihan penampil (context-switch), antrean backstage, live Gantt chart, serta bandingkan efisiensi waktu tunggu (AWT) secara real-time.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap xl:ml-6">
          <button
            onClick={() => {
              addSimulationHistory({
                module: 'cpu',
                moduleTitle: isFestival ? 'Penjadwalan Panggung (CPU)' : 'CPU Scheduling Simulator',
                algorithm: simulationResult.algorithmName,
                parameters: `${processes.length} Artis / Proses${selectedAlgo === 'RR' ? `, Q = ${quantum}s` : ''}`,
                metrics: {
                  'Avg Waiting Time (AWT)': `${simulationResult.metrics.awt}s`,
                  'Avg Turnaround Time (ATAT)': `${simulationResult.metrics.atat}s`,
                  'CPU Utilization': `${simulationResult.metrics.cpuUtilization}%`,
                  'Context Switches': `${simulationResult.metrics.contextSwitches}x`
                },
                notes: `Simulasi ${simulationResult.algorithmName} pada ${processes.length} penampil selesai dieksekusi.`
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#f47558] text-[#f47558] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
            title="Simpan konfigurasi & hasil simulasi saat ini ke Riwayat"
          >
            <Zap size={14} />
            <span>Simpan Riwayat</span>
          </button>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-colors shrink-0 whitespace-nowrap"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Konsol</span>
          </Link>
        </div>
      </div>

      {/* 2. MASTER TRANSPORT & ALGORITHM TABS BAR */}
      <div className="px-4 py-3 bg-[#121216] border border-[#262424] rounded-sm flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
        {/* Algorithm Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#1b1b1d] p-1 rounded-sm border border-[#262424]">
          {[
            { key: 'FCFS', label: 'FCFS', sub: 'Urutan Tiba' },
            { key: 'SJF', label: 'SJF (NP)', sub: 'Durasi Terpendek' },
            { key: 'SRTF', label: 'SRTF (P)', sub: 'Sisa Terpendek' },
            { key: 'PRIORITY', label: 'Priority (NP)', sub: 'Non-Preemptive' },
            { key: 'PRIORITY_P', label: 'Priority (P)', sub: 'Preemptive Headliner' },
            { key: 'RR', label: 'Round Robin', sub: 'Time Quantum' },
          ].map(tab => {
            const isActive = selectedAlgo === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => handleSelectAlgo(tab.key)}
                className={`px-3 py-1.5 rounded-sm font-mono text-xs tracking-wide transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#f47558] text-[#0e0e10] font-bold shadow-md'
                    : 'text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#201f21]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`text-[9px] hidden sm:inline ${isActive ? 'text-[#0e0e10]/80' : 'text-[#a68b85]'}`}>
                  ({tab.sub})
                </span>
              </button>
            );
          })}
        </div>

        {/* Quantum Selector & Playback Controls */}
        <div className="flex items-center gap-3 flex-wrap w-full xl:w-auto justify-between xl:justify-end">
          {/* Quantum Selector (Active when RR selected) */}
          <div className={`flex items-center gap-2 bg-[#1b1b1d] border border-[#262424] px-3 py-1 rounded-sm ${
            selectedAlgo === 'RR' ? 'opacity-100' : 'opacity-30 pointer-events-none'
          }`}>
            <span className="font-mono text-[10px] text-[#cfa07e] uppercase tracking-widest font-semibold flex items-center gap-1">
              QUANTUM:
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(q => (
                <button
                  key={q}
                  onClick={() => setQuantum(q)}
                  className={`px-2 py-0.5 rounded-sm font-mono text-xs transition-colors ${
                    quantum === q
                      ? 'bg-[#cfa07e] text-[#0e0e10] font-bold'
                      : 'bg-[#201f21] text-[#dec0b9] hover:text-[#f5efe6]'
                  }`}
                >
                  {q}s
                </button>
              ))}
            </div>
          </div>

          {/* Transport Controller */}
          <div className="flex items-center gap-1 bg-[#1b1b1d] border border-[#262424] px-2 py-1 rounded-sm">
            {/* Step Back */}
            <button
              onClick={handleStepBack}
              disabled={currentTick === 0}
              className="w-7 h-7 flex items-center justify-center rounded-sm text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#201f21] disabled:opacity-30 transition-all"
              title="Mundur 1 Tick (-1s)"
            >
              <SkipBack size={15} />
            </button>

            {/* Play / Pause */}
            <button
              onClick={handleTogglePlay}
              className="w-8 h-8 flex items-center justify-center rounded-sm bg-[#f47558] hover:bg-[#ff8162] text-[#0e0e10] font-bold transition-all shadow-sm"
              title={isPlaying ? 'Pause Simulasi' : 'Jalankan Otomatis'}
            >
              {isPlaying ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}
            </button>

            {/* Step Forward */}
            <button
              onClick={handleStepForward}
              disabled={currentTick >= totalTicks - 1}
              className="w-7 h-7 flex items-center justify-center rounded-sm text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#201f21] disabled:opacity-30 transition-all"
              title="Maju 1 Tick (+1s)"
            >
              <SkipForward size={15} />
            </button>

            {/* Reset */}
            <button
              onClick={handleReset}
              className="w-7 h-7 flex items-center justify-center rounded-sm text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#201f21] transition-all"
              title="Reset ke Awal (t=0)"
            >
              <RotateCcw size={15} />
            </button>

            <div className="h-4 w-[1px] bg-[#262424] mx-1"></div>

            {/* Speed Selector */}
            <div className="flex items-center gap-1 font-mono text-[10px]">
              <span className="text-[#a68b85] text-[9px] uppercase mr-0.5">Speed:</span>
              {[0.5, 1, 2].map(s => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-1.5 py-0.5 rounded-sm transition-colors ${
                    speed === s
                      ? 'bg-[#2a2a2c] text-[#f5efe6] font-bold border border-[#363230]'
                      : 'text-[#a68b85] hover:text-[#f5efe6]'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan Singkat Karakteristik Algoritma Aktif */}
      <div className="px-4 py-2.5 bg-[#16161b] border border-[#262424] rounded-sm flex items-start sm:items-center gap-2.5 font-mono text-[11px] text-[#dec0b9]">
        <span className="px-2 py-0.5 rounded-sm bg-[#201f21] border border-[#262424] text-[#cfa07e] font-bold shrink-0">
          {selectedAlgo}
        </span>
        <span className="leading-relaxed">{ALGORITHM_NOTES[selectedAlgo]}</span>
      </div>

      {/* 3. MAIN DASHBOARD SPLIT GRID (Col 8 Left, Col 4 Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN: Stage Core, Ready Queue, Gantt Chart, Table (Col 8) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Active Stage & Ready Queue Cards */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Active Stage (CPU Core) */}
            <div className="md:col-span-7 bg-[#16161b] border border-[#262424] p-5 rounded-sm flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-[#262424]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#f47558] animate-pulse"></span>
                  <span className="font-headline text-xs uppercase tracking-widest text-[#f5efe6] font-semibold">
                    {isFestival ? 'PANGGUNG UTAMA // CPU CORE 01' : 'CPU EXECUTION CORE'}
                  </span>
                </div>
                <span className="font-mono text-[10px] border border-[#f47558]/30 bg-[#f47558]/10 px-2 py-0.5 rounded-sm text-[#f47558] font-bold uppercase tracking-wider">
                  {activeProc ? 'LIVE ON STAGE' : 'STAGE IDLE'}
                </span>
              </div>

              {/* Band / Process Info */}
              <div className="my-5 flex items-center gap-4">
                <div className="relative w-16 h-16 rounded-sm bg-[#201f21] border border-[#262424] flex items-center justify-center shrink-0">
                  <Cpu size={30} className={activeProc ? 'text-[#f47558]' : 'text-[#a68b85]'} />
                  {activeProc && (
                    <div className="absolute bottom-1 inset-x-2 flex items-end justify-between h-2.5 gap-0.5 opacity-90">
                      <span className="w-1 bg-[#cfa07e] h-full rounded-xs"></span>
                      <span className="w-1 bg-[#f47558] h-3/4 rounded-xs"></span>
                      <span className="w-1 bg-[#e8a87c] h-1/2 rounded-xs"></span>
                      <span className="w-1 bg-[#cfa07e] h-5/6 rounded-xs"></span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  {activeProc ? (
                    <>
                      <div className="flex items-center gap-2 mb-1">
                        <span 
                          className="px-2 py-0.5 rounded-sm text-[#0e0e10] font-mono text-[11px] font-bold"
                          style={{ backgroundColor: activeProc.color }}
                        >
                          {activeProc.id}
                        </span>
                        <span className="px-2 py-0.5 rounded-sm bg-[#201f21] border border-[#262424] text-[#cfa07e] font-mono text-[10px] tracking-wide">
                          Priority #{activeProc.priority} ({activeProc.priority === 1 ? 'Headliner' : 'Support'})
                        </span>
                      </div>
                      <h2 className="font-headline text-xl sm:text-2xl uppercase tracking-wide text-[#f5efe6] truncate font-bold">
                        {activeProc.name}
                      </h2>
                      <p className="font-mono text-xs text-[#dec0b9] flex items-center gap-2 mt-0.5">
                        <span>Total Set: <strong className="text-[#f5efe6]">{activeProc.burstTime}s</strong></span>
                        <span className="text-[#a68b85]">•</span>
                        <span>Sisa: <strong className="text-[#cfa07e]">{activeProc.remainingTime}s</strong></span>
                      </p>
                    </>
                  ) : (
                    <div className="py-2 text-[#a68b85] font-mono text-xs">
                      Tidak ada penampil di panggung utama. Menunggu musisi di antrean backstage.
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Bar & Elapsed */}
              <div className="flex flex-col gap-1.5 pt-2 border-t border-[#262424]">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#a68b85] uppercase text-[10px] tracking-wider">
                    {isFestival ? 'Set Progress' : 'Burst Progress'}
                  </span>
                  <span className="text-[#cfa07e] font-bold">{activeProgressPct}%</span>
                </div>
                <div className="w-full bg-[#201f21] h-2 rounded-xs overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#cfa07e] to-[#f47558] transition-all duration-200" 
                    style={{ width: `${activeProgressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between pt-1 text-[11px] font-mono text-[#dec0b9]">
                  <span>Tick Aktif: <strong className="text-[#f5efe6]">{clampedTick}.0s</strong></span>
                  <span className="text-[#cfa07e]">
                    Context Switches: <strong className="text-[#f5efe6]">{simulationResult.metrics.contextSwitches}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Ready Queue (Backstage Waiting Room) */}
            <div className="md:col-span-5 bg-[#16161b] border border-[#262424] p-5 rounded-sm flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-[#262424]">
                <span className="font-headline text-xs uppercase tracking-widest text-[#f5efe6] flex items-center gap-1.5 font-semibold">
                  <Layers size={14} className="text-[#cfa07e]" />
                  {labels.ready_queue}
                </span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded-sm bg-[#201f21] text-[#cfa07e] font-semibold border border-[#262424]">
                  {currentStepData.readyQueue.length} Menunggu
                </span>
              </div>

              {/* Queue Cards List */}
              <div className="flex flex-col gap-2 my-3 overflow-y-auto max-h-[160px] pr-1">
                {currentStepData.readyQueue.length === 0 ? (
                  <div className="py-6 text-center text-[#a68b85] font-mono text-xs">
                    Antrean backstage kosong saat ini.
                  </div>
                ) : (
                  currentStepData.readyQueue.map((item) => (
                    <div 
                      key={item.id} 
                      className="flex items-center justify-between p-2.5 bg-[#1b1b1d] border border-[#262424] rounded-sm hover:border-[#363230] transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span 
                          className="w-6 h-6 rounded-sm text-[#0e0e10] flex items-center justify-center font-mono text-[10px] font-bold"
                          style={{ backgroundColor: item.color }}
                        >
                          {item.id}
                        </span>
                        <div className="flex flex-col truncate">
                          <span className="font-body text-xs text-[#f5efe6] truncate font-medium">
                            {item.name}
                          </span>
                          <span className="font-mono text-[10px] text-[#a68b85]">
                            AT: {item.arrivalTime}s | Sisa: {item.remainingTime}s
                          </span>
                        </div>
                      </div>
                      <span className="px-1.5 py-0.5 rounded-sm bg-[#201f21] border border-[#262424] text-[#cfa07e] font-mono text-[10px]">
                        Prio: {item.priority}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-2 border-t border-[#262424] flex items-center justify-between font-mono text-[11px] text-[#dec0b9]">
                <span>Aturan: <strong className="text-[#f5efe6]">{selectedAlgo}</strong></span>
                <span className="text-[#cfa07e]">
                  Next: {currentStepData.readyQueue[0]?.id || '-'}
                </span>
              </div>
            </div>
          </div>

          {/* Gantt Chart Timeline Module */}
          <div className="bg-[#16161b] border border-[#262424] p-5 rounded-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 size={18} className="text-[#f47558]" />
                <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-semibold">
                  {labels.gantt_chart}
                </h3>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-[#a68b85] uppercase text-[10px]">CURRENT TIME:</span>
                <span className="px-2.5 py-0.5 rounded-sm bg-[#201f21] text-[#f47558] border border-[#f47558]/30 font-bold">
                  {clampedTick < 10 ? `0${clampedTick}.0s` : `${clampedTick}.0s`}
                </span>
              </div>
            </div>

            {/* Gantt Horizontal Bars Container */}
            <div className="w-full overflow-x-auto bg-[#0e0e10] p-4 rounded-sm border border-[#262424]">
              {/* Timeline Axis Markers */}
              <div className="flex items-center text-[#a68b85] font-mono text-[10px] mb-2 min-w-[680px] select-none uppercase tracking-wider">
                {Array.from({ length: Math.ceil(totalTicks / 2) + 1 }).map((_, i) => {
                  const tickVal = i * 2;
                  if (tickVal > totalTicks) return null;
                  return (
                    <span 
                      key={tickVal} 
                      style={{ width: `${(2 / totalTicks) * 100}%` }}
                      className="text-left truncate"
                    >
                      {tickVal}s
                    </span>
                  );
                })}
              </div>

              {/* Gantt Blocks Bar */}
              <div className="relative h-12 w-full min-w-[680px] bg-[#1b1b1d] rounded-sm flex overflow-hidden border border-[#262424]">
                {simulationResult.ganttBlocks.map((block, idx) => {
                  const widthPct = (block.duration / totalTicks) * 100;
                  const isCurrent = clampedTick >= block.startTime && clampedTick < block.endTime;

                  return (
                    <div
                      key={idx}
                      className={`h-full border-r border-[#0e0e10] flex flex-col items-center justify-center font-mono text-xs font-bold px-1 transition-all relative ${
                        block.isIdle 
                          ? 'bg-[#1b1b1d] text-[#a68b85]' 
                          : isCurrent 
                            ? 'ring-2 ring-[#f47558] ring-inset' 
                            : ''
                      }`}
                      style={{ 
                        width: `${widthPct}%`,
                        backgroundColor: block.isIdle ? '#1b1b1d' : block.color,
                        color: block.isIdle ? '#a68b85' : '#0e0e10'
                      }}
                      title={`${block.id}: ${block.startTime}s - ${block.endTime}s (${block.duration}s)`}
                    >
                      <span className="truncate max-w-full text-[11px] leading-tight">
                        {block.id}
                      </span>
                      <span className="text-[9px] opacity-80 leading-tight">
                        {block.duration}s
                      </span>
                    </div>
                  );
                })}

                {/* Needle Time Indicator */}
                <div 
                  className="absolute top-0 bottom-0 w-[2px] bg-[#f47558] z-20 pointer-events-none transition-all duration-150"
                  style={{ left: `${(clampedTick / totalTicks) * 100}%` }}
                >
                  <div className="w-2.5 h-2.5 -ml-[4px] -top-1 bg-[#f47558] rotate-45 shadow-md"></div>
                </div>
              </div>

              {/* Palette Legend */}
              <div className="flex items-center gap-4 mt-3 flex-wrap font-mono text-[11px]">
                <span className="text-[#a68b85] uppercase text-[10px] tracking-wider">Palet Musisi:</span>
                {processes.map(p => (
                  <div key={p.id} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: p.color }}></span>
                    <span className="text-[#dec0b9]">{p.id}: {p.name.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Scheduler Reasoning Log Box */}
            <div className="bg-[#121217] border border-[#262424] p-3.5 rounded-sm flex items-start gap-3">
              <Zap size={18} className="text-[#cfa07e] mt-0.5 shrink-0" />
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#cfa07e] font-semibold">
                  ANALISIS LOGIKA SCHEDULER // TICK {clampedTick}.0s
                </span>
                <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                  {currentStepData.reason}
                </p>
              </div>
            </div>
          </div>

          {/* Process Table & Add Form */}
          <div className="bg-[#16161b] border border-[#262424] p-5 rounded-sm space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-semibold">
                  {isFestival ? 'Rundown Penampil Festival (Process Table)' : 'Process Control Block (PCB Table)'}
                </h3>
                <p className="font-mono text-[11px] text-[#a68b85] mt-0.5">
                  Aturan: Priority angka kecil = Prioritas panggung lebih tinggi (Prio 1 = Headliner). TAT = CT - AT | WT = TAT - BT.
                </p>
              </div>

              {/* Preset Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono text-[10px] uppercase text-[#a68b85] mr-1">Presets:</span>
                <button
                  onClick={() => handleLoadPreset('default')}
                  className="px-2.5 py-1 rounded-sm bg-[#201f21] border border-[#262424] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-[11px] transition-all"
                >
                  Default Lineup
                </button>
                <button
                  onClick={() => handleLoadPreset('rush')}
                  className="px-2.5 py-1 rounded-sm bg-[#201f21] border border-[#262424] hover:border-[#f47558] text-[#f47558] hover:text-[#f5efe6] font-mono text-[11px] font-bold transition-all"
                >
                  Rush Hour
                </button>
                <button
                  onClick={() => handleLoadPreset('convoy')}
                  className="px-2.5 py-1 rounded-sm bg-[#201f21] border border-[#262424] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-[11px] transition-all"
                >
                  Convoy Effect
                </button>
                <button
                  onClick={() => handleLoadPreset('headliner')}
                  className="px-2.5 py-1 rounded-sm bg-[#201f21] border border-[#262424] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-[11px] transition-all"
                >
                  Headliner Jump
                </button>
                <button
                  onClick={() => handleLoadPreset('lineup6')}
                  className="px-2.5 py-1 rounded-sm bg-[#201f21] border border-[#262424] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-[11px] transition-all"
                >
                  Lineup 6 Band
                </button>
                <button
                  onClick={() => handleLoadPreset('equal')}
                  className="px-2.5 py-1 rounded-sm bg-[#201f21] border border-[#262424] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-[11px] transition-all"
                >
                  Equal Burst
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-sm border border-[#262424] bg-[#0e0e10]">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="bg-[#1b1b1d] border-b border-[#262424] text-[#a68b85] text-[10px] uppercase tracking-wider">
                    <th className="py-2.5 pl-4 pr-2">ID</th>
                    <th className="py-2.5 px-3">{isFestival ? 'Penampil (Process)' : 'Process Name'}</th>
                    <th className="py-2.5 px-3">{isFestival ? 'Tiba (AT)' : 'Arrival Time'}</th>
                    <th className="py-2.5 px-3">{isFestival ? 'Durasi (BT)' : 'Burst Time'}</th>
                    <th className="py-2.5 px-3">Prioritas</th>
                    <th className="py-2.5 px-3">Selesai (CT)</th>
                    <th className="py-2.5 px-3">TAT (CT - AT)</th>
                    <th className="py-2.5 px-3">WT (TAT - BT)</th>
                    {simulationResult.processResults[0]?.responseTime !== undefined && (
                      <th className="py-2.5 px-3">RT</th>
                    )}
                    <th className="py-2.5 pr-4 pl-2 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#201f21]">
                  {simulationResult.processResults.map(p => {
                    const isCurrentlyRunning = activeProc?.id === p.id;
                    return (
                      <tr 
                        key={p.id} 
                        className={`transition-colors ${isCurrentlyRunning ? 'bg-[#f47558]/10' : 'hover:bg-[#1b1b1d]'}`}
                      >
                        <td className="py-2.5 pl-4 pr-2 font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-xs" style={{ backgroundColor: p.color }}></span>
                          <span style={{ color: p.color }}>{p.id}</span>
                        </td>
                        <td className="py-2.5 px-3 font-body text-xs text-[#f5efe6] font-medium">
                          {p.name}
                        </td>
                        <td className="py-2.5 px-3 text-[#dec0b9]">{p.arrivalTime}s</td>
                        <td className="py-2.5 px-3 text-[#f5efe6] font-bold">{p.burstTime}s</td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-sm bg-[#1b1b1d] border border-[#262424] text-[#cfa07e] text-[11px]">
                            {p.priority} {p.priority === 1 ? '★ Headliner' : ''}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#f5efe6]">{p.completionTime}s</td>
                        <td className="py-2.5 px-3 text-[#cfa07e] font-semibold">{p.turnaroundTime}s</td>
                        <td className="py-2.5 px-3 text-[#f47558] font-semibold">{p.waitingTime}s</td>
                        {p.responseTime !== undefined && (
                          <td className="py-2.5 px-3 text-[#dec0b9]">{p.responseTime}s</td>
                        )}
                        <td className="py-2.5 pr-4 pl-2 text-right">
                          <button
                            onClick={() => handleDeleteProcess(p.id)}
                            className="text-[#a68b85] hover:text-[#e25c50] transition-colors p-1"
                            title="Hapus Musisi"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Quick Add Performer Bar */}
            <div className="space-y-1.5">
              <form onSubmit={handleAddProcess} className="bg-[#121217] border border-[#262424] p-3 rounded-sm flex flex-col md:flex-row items-center gap-2.5">
                <div className="flex items-center gap-1.5 w-full md:w-auto text-[#f5efe6] font-body text-xs font-semibold shrink-0">
                  <Plus size={16} className="text-[#f47558]" />
                  <span>Tambah Penampil:</span>
                </div>
                <input 
                  type="text"
                  placeholder={isFestival ? 'Nama Band / Musisi (e.g. Neon Wave)' : 'Process Name'}
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="bg-[#1b1b1d] border border-[#262424] px-3 py-1.5 rounded-sm text-[#f5efe6] font-body text-xs flex-1 w-full outline-none focus:border-[#f47558] placeholder:text-[#a68b85]"
                />
                <input 
                  type="number"
                  min="0"
                  max="30"
                  value={newAT}
                  onChange={e => setNewAT(e.target.value)}
                  placeholder="AT (s)"
                  className="bg-[#1b1b1d] border border-[#262424] px-2.5 py-1.5 rounded-sm text-[#f5efe6] font-mono text-xs w-full md:w-20 outline-none focus:border-[#f47558]"
                  title="Arrival Time (Waktu Tiba, 0-30s)"
                />
                <input 
                  type="number"
                  min="1"
                  max="30"
                  value={newBT}
                  onChange={e => setNewBT(e.target.value)}
                  placeholder="BT (s)"
                  className="bg-[#1b1b1d] border border-[#262424] px-2.5 py-1.5 rounded-sm text-[#f5efe6] font-mono text-xs w-full md:w-20 outline-none focus:border-[#f47558]"
                  title="Burst Time (Durasi Tampil, 1-30s)"
                />
                <select
                  value={newPriority}
                  onChange={e => setNewPriority(e.target.value)}
                  className="bg-[#1b1b1d] border border-[#262424] px-2.5 py-1.5 rounded-sm text-[#f5efe6] font-mono text-xs w-full md:w-36 outline-none focus:border-[#f47558]"
                  title="Prioritas (1 = Tertinggi)"
                >
                  <option value="1">Prio 1 (Headliner)</option>
                  <option value="2">Prio 2 (Support)</option>
                  <option value="3">Prio 3 (Regular)</option>
                  <option value="4">Prio 4 (Opening)</option>
                </select>
                <button 
                  type="submit"
                  className="w-full md:w-auto px-4 py-1.5 rounded-sm bg-[#f47558] text-[#0e0e10] font-mono text-xs font-bold hover:bg-[#ff8162] transition-all shrink-0"
                >
                  + Sisipkan
                </button>
              </form>
              <p className="font-mono text-[10px] text-[#a68b85] px-1">
                Batas input: Arrival Time (0–30s), Burst Time (1–30s), Prioritas (1–4, angka lebih kecil = prioritas lebih tinggi).
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Telemetry Analytics, VU Decibel Meters & Recharts Matrix (Col 4) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Live Telemetry KPI Cards */}
          <div className="bg-[#16161b] border border-[#262424] p-5 rounded-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#262424]">
              <span className="font-headline text-xs uppercase tracking-widest text-[#f5efe6] flex items-center gap-1.5 font-semibold">
                <Zap size={15} className="text-[#f47558]" />
                TELEMETRI LIVE ({selectedAlgo})
              </span>
              <span className="font-mono text-[10px] text-[#cfa07e] bg-[#201f21] border border-[#262424] px-2 py-0.5 rounded-sm font-semibold">
                DSP REALTIME
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#121216] border border-[#262424] p-3 rounded-sm flex flex-col">
                <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider">
                  Avg Waiting Time
                </span>
                <span className="font-headline text-2xl text-[#f47558] font-bold mt-1">
                  {simulationResult.metrics.awt}s
                </span>
                <span className="font-mono text-[10px] text-[#dec0b9] mt-0.5">
                  Waktu Antre Rerata
                </span>
              </div>

              <div className="bg-[#121216] border border-[#262424] p-3 rounded-sm flex flex-col">
                <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider">
                  Avg Turnaround
                </span>
                <span className="font-headline text-2xl text-[#cfa07e] font-bold mt-1">
                  {simulationResult.metrics.atat}s
                </span>
                <span className="font-mono text-[10px] text-[#dec0b9] mt-0.5">
                  Tiba s/d Selesai
                </span>
              </div>

              <div className="bg-[#121216] border border-[#262424] p-3 rounded-sm flex flex-col">
                <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider">
                  Stage Utilization
                </span>
                <span className="font-headline text-2xl text-[#f5efe6] font-bold mt-1">
                  {simulationResult.metrics.cpuUtilization}%
                </span>
                <span className="font-mono text-[10px] text-[#dec0b9] mt-0.5">
                  Efisiensi Panggung
                </span>
              </div>

              <div className="bg-[#121216] border border-[#262424] p-3 rounded-sm flex flex-col">
                <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider">
                  Throughput Rate
                </span>
                <span className="font-headline text-2xl text-[#cdc5bd] font-bold mt-1">
                  {simulationResult.metrics.throughput}
                </span>
                <span className="font-mono text-[10px] text-[#dec0b9] mt-0.5">
                  Band / Detik
                </span>
              </div>
            </div>

            {/* Stage VU Meter */}
            <div className="bg-[#121216] border border-[#262424] p-3.5 rounded-sm flex flex-col gap-2">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#a68b85] uppercase text-[10px] tracking-wider">
                  Stage Audio Engine Load (VU)
                </span>
                <span className="text-[#cfa07e] font-semibold">
                  {simulationResult.metrics.cpuUtilization}% LOAD
                </span>
              </div>
              <div className="flex items-center gap-1 w-full h-2.5 bg-[#1b1b1d] p-0.5 rounded-xs overflow-hidden border border-[#262424]">
                {Array.from({ length: 16 }).map((_, i) => {
                  const threshold = (i / 16) * 100;
                  const isLit = simulationResult.metrics.cpuUtilization >= threshold;
                  let colorClass = 'bg-[#4ade80]';
                  if (i >= 10 && i < 14) colorClass = 'bg-[#cfa07e]';
                  if (i >= 14) colorClass = 'bg-[#f47558]';

                  return (
                    <div 
                      key={i} 
                      className={`h-full flex-1 rounded-xs transition-all ${isLit ? colorClass : 'bg-[#201f21]'}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Comparative Benchmarking Table */}
          <div className="bg-[#16161b] border border-[#262424] p-5 rounded-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#262424]">
              <div className="flex items-center gap-2">
                <Award size={16} className="text-[#cfa07e]" />
                <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-semibold">
                  Matriks Komparasi Algoritma
                </h3>
              </div>
              <span className="font-mono text-[10px] text-[#a68b85] uppercase">Dataset Aktif</span>
            </div>

            <div className="overflow-x-auto rounded-sm border border-[#262424] bg-[#0e0e10]">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="bg-[#1b1b1d] border-b border-[#262424] text-[#a68b85] text-[10px] uppercase tracking-wider">
                    <th className="py-2 pl-3">Algoritma</th>
                    <th className="py-2 text-center">AWT</th>
                    <th className="py-2 text-center">ATAT</th>
                    <th className="py-2 text-center pr-3">CS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#201f21]">
                  {comparisonData.map(item => {
                    const isSelected = selectedAlgo === item.key;
                    return (
                      <tr 
                        key={item.key} 
                        className={`transition-colors ${isSelected ? 'bg-[#f47558]/10' : 'hover:bg-[#1b1b1d]'}`}
                      >
                        <td className="py-2 pl-3 font-semibold text-[#f5efe6]">
                          {item.name}
                        </td>
                        <td className="py-2 text-center text-[#f47558] font-bold">{item.awt}s</td>
                        <td className="py-2 text-center text-[#cfa07e]">{item.atat}s</td>
                        <td className="py-2 text-center text-[#a68b85] pr-3">{item.contextSwitches}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Recharts Visual Comparison */}
            <div className="space-y-2 pt-2">
              <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider block">
                Grafik Perbandingan AWT &amp; ATAT (Rendah = Lebih Efisien)
              </span>
              <div className="h-48 w-full bg-[#0e0e10] p-2 rounded-sm border border-[#262424]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#262424" />
                    <XAxis dataKey="name" stroke="#a68b85" fontSize={10} tickLine={false} />
                    <YAxis stroke="#a68b85" fontSize={10} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1b1b1d', borderColor: '#363230', borderRadius: '2px', fontSize: '11px', fontFamily: 'JetBrains Mono' }}
                      itemStyle={{ color: '#f5efe6' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'JetBrains Mono' }} />
                    <Bar dataKey="awt" name="AWT (s)" fill="#f47558" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="atat" name="ATAT (s)" fill="#cfa07e" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Educational Note */}
            <div className="p-3 rounded-sm bg-[#121217] border border-[#262424] flex items-start gap-2.5">
              <Info size={16} className="text-[#cfa07e] shrink-0 mt-0.5" />
              <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                <strong className="text-[#f5efe6]">Konsep OS ke Panggung:</strong> Turnaround Time (TAT = CT - AT) merefleksikan total durasi dari artis tiba hingga selesai tampil, Waiting Time (WT = TAT - BT) adalah total waktu tunggu, dan Response Time (RT) mengukur jeda hingga pertama kali mendapat giliran panggung.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
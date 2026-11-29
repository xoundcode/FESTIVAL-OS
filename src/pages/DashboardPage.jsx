import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import {
  Cpu,
  ArrowRight,
  ShieldCheck,
  Clock,
  PlayCircle,
  Trash2,
  Armchair,
  Disc3,
  TrendingUp,
  History,
  BookOpen
} from 'lucide-react';

export default function DashboardPage() {
  const { isFestival, labels, showToast } = useAppContext();
  const navigate = useNavigate();

  // State untuk filter log terminal
  const [logFilter, setLogFilter] = useState('ALL'); // 'ALL' | 'CPU' | 'MEM' | 'RES' | 'DISK'
  const [logs, setLogs] = useState([
    {
      id: 1,
      time: '00:15.8s',
      category: 'DISK_HEAD',
      type: 'disk',
      badgeColor: 'bg-[#CFA07E]/20 border-[#CFA07E]/40 text-[#CFA07E]',
      text: 'Crane logistik SCAN bergerak: Track 50 → Track 95 melayani Titik Panggung B. Arah gerak: MENAIK (Batas: 199).'
    },
    {
      id: 2,
      time: '00:14.2s',
      category: 'CPU_CORE',
      type: 'cpu',
      badgeColor: 'bg-[#f47558]/20 border-[#f47558]/30 text-[#f47558]',
      text: 'Context switch dipicu: P1 (Sheila On 7) selesai giliran tampil → P2 (NOAH) dijadwalkan (Quantum = 2.0s).'
    },
    {
      id: 3,
      time: '00:14.0s',
      category: 'MEM_PAGING',
      type: 'mem',
      badgeColor: 'bg-[#FAB982]/20 border-[#FAB982]/30 text-[#FAB982]',
      text: 'Page Hit terdeteksi pada Slot VIP 0: Spotify Lounge. Counter pemakaian LRU aging diperbarui.'
    },
    {
      id: 4,
      time: '00:13.8s',
      category: 'RESOURCE',
      type: 'res',
      badgeColor: 'bg-[#10b981]/20 border-[#10b981]/30 text-[#10b981]',
      text: 'Unit Audio Console Mixer #2 dialokasikan ke Kru Tata Suara. Validasi Banker: SAFE (Sequence P1 → P3 → P2 terjaga).'
    },
    {
      id: 5,
      time: '00:13.1s',
      category: 'PAGE_FAULT',
      type: 'mem',
      badgeColor: 'bg-[#e25c50]/20 border-[#e25c50]/40 text-[#e25c50]',
      text: 'Interrupt Page Fault: Sponsor Pod #04 meminta slot sofa kosong. Eviksi LRU dieksekusi pada Frame 2 (Cold).'
    },
    {
      id: 6,
      time: '00:12.5s',
      category: 'MUTEX_SYNC',
      type: 'res',
      badgeColor: 'bg-amber-400/20 border-amber-500/30 text-amber-400',
      text: 'Master Sound Mixer Lock diperoleh oleh Thread Kru Audio 1. Proteksi race condition fader 0.0 dB aktif.'
    },
    {
      id: 7,
      time: '00:11.9s',
      category: 'CPU_CORE',
      type: 'cpu',
      badgeColor: 'bg-[#f47558]/20 border-[#f47558]/30 text-[#f47558]',
      text: 'Penampil baru tiba di backstage: P5 (Reality Club). Waktu Tiba: 4.0s, Durasi Set: 2.0s, Prioritas: HIGH (1).'
    }
  ]);

  // Handler apply quick preset scenario
  const handleApplyScenario = (scenarioId) => {
    if (scenarioId === 'cpu-rush') {
      showToast('Skenario #01 Diterapkan: Headliner Rush Hour diaktifkan di Modul CPU!');
      navigate('/cpu-scheduler');
    } else if (scenarioId === 'mem-thrash') {
      showToast('Skenario #02 Diterapkan: VIP Area Crowd Surge dimuat di Modul Memori!');
      navigate('/memory-paging');
    } else if (scenarioId === 'deadlock-battle') {
      showToast('Skenario #03 Diterapkan: Soundcheck Mixer Battle (Deadlock Active) diaktifkan!');
      navigate('/deadlock');
    } else if (scenarioId === 'disk-logistics') {
      showToast('Skenario #04 Diterapkan: Antrean Logistik Genset (SCAN vs LOOK) dimuat di Modul Disk!');
      navigate('/disk-scheduler');
    }
  };

  const handleClearLogs = () => {
    setLogs([]);
    showToast('Terminal event log dikosongkan');
  };

  // Filtered log list
  const filteredLogs = logs.filter(item => {
    if (logFilter === 'ALL') return true;
    if (logFilter === 'CPU') return item.type === 'cpu';
    if (logFilter === 'MEM') return item.type === 'mem';
    if (logFilter === 'RES') return item.type === 'res';
    if (logFilter === 'DISK') return item.type === 'disk';
    return true;
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* 1. HERO COMMAND CENTER HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-white/10">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-sm bg-[#1b1b1d] border border-[#f47558]/40 text-[#f47558] font-mono text-[10px] uppercase tracking-widest font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f47558] animate-ping"></span>
              CORE KERNEL v4.19-RT-FEST
            </span>
            <span className="text-[#363230] font-mono text-xs">/</span>
            <span className="font-mono text-xs text-[#cfa07e] uppercase tracking-wider font-semibold">
              {isFestival ? 'FESTIVAL COMMAND CENTER' : 'OPERATING SYSTEM KERNEL BENCHMARK'}
            </span>
          </div>

          <h1 className="font-headline text-3xl sm:text-4xl text-[#f5efe6] uppercase tracking-wide font-bold">
            Arena Festival Command Center
          </h1>

          <p className="font-body text-xs sm:text-sm text-[#dec0b9] max-w-3xl leading-relaxed">
            Pusat pemantauan real-time terintegrasi: Penjadwalan {labels.cpu_short}, alokasi ruang sofa fisik{' '}
            {labels.memory_short}, koordinasi alat panggung &amp; sinkronisasi {labels.resource_short}, serta lintasan logistik panggung {labels.disk_algo || 'Disk Head'}.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2.5 px-3 py-1.5 bg-[#141417] rounded-sm border border-[#222228] font-mono text-xs">
            <Clock size={14} className="text-[#cfa07e]" />
            <span className="text-[#a68b85] text-[10px] uppercase">SIM BUS:</span>
            <span className="text-[#f5efe6] font-bold">1 TICK = 1.0 SEC</span>
          </div>
        </div>
      </div>

      {/* 2. KPI MATRIX METRICS (4 CARDS) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: CPU Load */}
        <div className="bg-[#141417] border border-[#222228] hover:border-[#2d2d38] p-5 rounded-sm flex flex-col justify-between gap-4 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-sm bg-[#1a1a1f] border border-[#2d2d38] text-[#f47558] flex items-center justify-center">
                <Cpu size={18} />
              </div>
              <div>
                <span className="font-headline text-xs uppercase tracking-wider text-[#a68b85] block font-semibold">
                  {isFestival ? 'PANGGUNG UTAMA' : 'CPU CORE LOAD'}
                </span>
                <span className="font-mono text-[11px] text-[#f47558] flex items-center gap-1.5 font-bold uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f47558] animate-pulse"></span>
                  BUSY (DISPATCHED)
                </span>
              </div>
            </div>
            <span className="font-headline text-2xl text-[#f47558] font-bold">92.4%</span>
          </div>

          <div className="flex flex-col gap-1.5 font-mono text-[10px]">
            <div className="flex justify-between uppercase text-[#a68b85]">
              <span>GANTT SCHEDULER</span>
              <span className="text-[#f5efe6] font-bold">ROUND ROBIN (Q=2)</span>
            </div>
            <div className="w-full bg-[#222228] h-2 rounded-none overflow-hidden">
              <div className="bg-[#f47558] h-full w-[92.4%]"></div>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-1 font-mono text-[11px] bg-[#0d0d10] p-2.5 rounded-sm border border-[#1a1a1f]">
            <div className="flex justify-between">
              <span className="text-[#a68b85] uppercase text-[10px]">Aktif Sekarang:</span>
              <span className="text-[#f5efe6] font-bold truncate max-w-[140px]">Neon Pulse (P1)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a68b85] uppercase text-[10px]">Antrean Backstage:</span>
              <span className="text-[#cfa07e] font-medium">4 Musisi Ready</span>
            </div>
          </div>
        </div>

        {/* KPI 2: VIP Area Frame Hit Rate */}
        <div className="bg-[#141417] border border-[#222228] hover:border-[#2d2d38] p-5 rounded-sm flex flex-col justify-between gap-4 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-sm bg-[#1a1a1f] border border-[#2d2d38] text-[#FAB982] flex items-center justify-center">
                <Armchair size={18} />
              </div>
              <div>
                <span className="font-headline text-xs uppercase tracking-wider text-[#a68b85] block font-semibold">
                  {isFestival ? 'SOFA VIP & RAM' : 'PAGE HIT RATIO'}
                </span>
                <span className="font-mono text-[11px] text-[#FAB982] flex items-center gap-1.5 font-bold uppercase">
                  4 FRAMES ACTIVE
                </span>
              </div>
            </div>
            <span className="font-headline text-2xl text-[#FAB982] font-bold">78.5%</span>
          </div>

          <div className="flex flex-col gap-1.5 font-mono text-[10px]">
            <div className="flex justify-between uppercase tracking-wider">
              <span className="text-[#10b981] flex items-center gap-1 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>28 HITS
              </span>
              <span className="text-[#f47558] flex items-center gap-1 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f47558]"></span>8 FAULTS
              </span>
            </div>
            <div className="w-full bg-[#222228] h-2 rounded-none overflow-hidden flex">
              <div className="bg-[#10b981] h-full w-[78.5%]"></div>
              <div className="bg-[#f47558] h-full w-[21.5%]"></div>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-1 font-mono text-[11px] bg-[#0d0d10] p-2.5 rounded-sm border border-[#1a1a1f]">
            <div className="flex justify-between">
              <span className="text-[#a68b85] uppercase text-[10px]">Kebijakan Aktif:</span>
              <span className="text-[#f5efe6] font-bold">LRU (Aging Vector)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a68b85] uppercase text-[10px]">Anomali Bélády:</span>
              <span className="text-emerald-400 font-medium">Bebas (Stack Algo)</span>
            </div>
          </div>
        </div>

        {/* KPI 3: Stage Equipment Deadlock Safety */}
        <div className="bg-[#141417] border border-[#222228] hover:border-[#2d2d38] p-5 rounded-sm flex flex-col justify-between gap-4 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-sm bg-[#1a1a1f] border border-[#2d2d38] text-[#10b981] flex items-center justify-center">
                <ShieldCheck size={18} />
              </div>
              <div>
                <span className="font-headline text-xs uppercase tracking-wider text-[#a68b85] block font-semibold">
                  {isFestival ? 'STATUS ALAT PANGGUNG' : 'CONCURRENCY MUTEX'}
                </span>
                <span className="font-mono text-[11px] text-[#10b981] font-bold uppercase tracking-wide">
                  BANKER VERIFIED
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d38] text-[#10b981] font-mono text-xs font-bold">
              SAFE
            </span>
          </div>

          <div className="flex flex-col gap-1.5 font-mono text-[10px]">
            <span className="text-[#a68b85] uppercase">AVAILABLE RESOURCES (VECTOR W)</span>
            <div className="grid grid-cols-3 gap-1.5 text-center text-xs">
              <div className="bg-[#1a1a1f] border border-[#222228] py-1 px-1.5 rounded-sm flex flex-col items-center">
                <span className="text-[#a68b85] text-[9px] uppercase">MIXER</span>
                <span className="text-[#cfa07e] font-bold">2/4</span>
              </div>
              <div className="bg-[#1a1a1f] border border-[#222228] py-1 px-1.5 rounded-sm flex flex-col items-center">
                <span className="text-[#a68b85] text-[9px] uppercase">W-MIC</span>
                <span className="text-[#f47558] font-bold">3/6</span>
              </div>
              <div className="bg-[#1a1a1f] border border-[#222228] py-1 px-1.5 rounded-sm flex flex-col items-center">
                <span className="text-[#a68b85] text-[9px] uppercase">TRUSS</span>
                <span className="text-[#10b981] font-bold">1/3</span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-1 font-mono text-[11px] bg-[#0d0d10] p-2.5 rounded-sm border border-[#1a1a1f]">
            <div className="flex justify-between">
              <span className="text-[#a68b85] uppercase text-[10px]">Hazard:</span>
              <span className="text-[#10b981] font-bold">0 Active Cycles</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a68b85] uppercase text-[10px]">Safe Path:</span>
              <span className="text-[#cfa07e] font-medium">P1 → P3 → P2</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Antrean Logistik & Disk Head */}
        <div className="bg-[#141417] border border-[#222228] hover:border-[#2d2d38] p-5 rounded-sm flex flex-col justify-between gap-4 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-sm bg-[#1a1a1f] border border-[#2d2d38] text-[#CFA07E] flex items-center justify-center">
                <Disc3 size={18} />
              </div>
              <div>
                <span className="font-headline text-xs uppercase tracking-wider text-[#a68b85] block font-semibold">
                  {isFestival ? 'LOGISTIK & CRANE' : 'DISK HEAD SEEK'}
                </span>
                <span className="font-mono text-[11px] text-[#CFA07E] font-bold uppercase tracking-wide">
                  SCAN (ELEVATOR)
                </span>
              </div>
            </div>
            <span className="font-headline text-2xl text-[#CFA07E] font-bold">248 Trk</span>
          </div>

          <div className="flex flex-col gap-1.5 font-mono text-[10px]">
            <div className="flex justify-between uppercase">
              <span className="text-[#a68b85]">AVERAGE SEEK DISTANCE</span>
              <span className="text-[#CFA07E] font-bold">35.4 TRK/REQ</span>
            </div>
            <div className="w-full bg-[#222228] h-2 rounded-none overflow-hidden">
              <div className="bg-[#CFA07E] h-full w-[72%]"></div>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-1 font-mono text-[11px] bg-[#0d0d10] p-2.5 rounded-sm border border-[#1a1a1f]">
            <div className="flex justify-between">
              <span className="text-[#a68b85] uppercase text-[10px]">Head Sekarang:</span>
              <span className="text-[#f5efe6] font-bold">Track 50 (Arah: Kanan)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#a68b85] uppercase text-[10px]">Titik Antrean:</span>
              <span className="text-[#CFA07E] font-medium">7 Panggung Terjadwal</span>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK WORKSPACE NAVIGATION STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/benchmark"
          className="flex items-center justify-between p-4 bg-[#141417] hover:bg-[#18181D] border border-white/10 hover:border-[#F47558]/50 rounded-sm transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#F47558]/10 text-[#F47558] rounded-sm">
              <TrendingUp size={16} />
            </div>
            <div>
              <span className="font-display text-xs uppercase font-bold text-[#E6DED5] block group-hover:text-[#F47558] transition-colors">
                Perbandingan Performa
              </span>
              <span className="text-[10px] font-mono text-zinc-500">
                Komparasi multi-algoritma berdampingan
              </span>
            </div>
          </div>
          <ArrowRight size={14} className="text-zinc-600 group-hover:text-[#F47558] transition-colors" />
        </Link>

        <Link
          to="/simulation-history"
          className="flex items-center justify-between p-4 bg-[#141417] hover:bg-[#18181D] border border-white/10 hover:border-[#FAB982]/50 rounded-sm transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#FAB982]/10 text-[#FAB982] rounded-sm">
              <History size={16} />
            </div>
            <div>
              <span className="font-display text-xs uppercase font-bold text-[#E6DED5] block group-hover:text-[#FAB982] transition-colors">
                Riwayat Simulasi
              </span>
              <span className="text-[10px] font-mono text-zinc-500">
                Arsip eksekusi &amp; export JSON/CSV
              </span>
            </div>
          </div>
          <ArrowRight size={14} className="text-zinc-600 group-hover:text-[#FAB982] transition-colors" />
        </Link>

        <Link
          to="/learning-hub"
          className="flex items-center justify-between p-4 bg-[#141417] hover:bg-[#18181D] border border-white/10 hover:border-[#CFA07E]/50 rounded-sm transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#CFA07E]/10 text-[#CFA07E] rounded-sm">
              <BookOpen size={16} />
            </div>
            <div>
              <span className="font-display text-xs uppercase font-bold text-[#E6DED5] block group-hover:text-[#CFA07E] transition-colors">
                Pusat Pembelajaran
              </span>
              <span className="text-[10px] font-mono text-zinc-500">
                Pedoman teori OS &amp; glosarium interaktif
              </span>
            </div>
          </div>
          <ArrowRight size={14} className="text-zinc-600 group-hover:text-[#CFA07E] transition-colors" />
        </Link>
      </div>

      {/* 3. FOUR INTERACTIVE MODULE SPOTLIGHT CARDS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f47558] font-bold">
              MODULAR ENGINE RUNTIMES
            </span>
            <h2 className="font-headline text-2xl text-[#f5efe6] uppercase tracking-wide font-bold">
              Simulasi Aktif: 4 Sub-Sistem Operasi
            </h2>
          </div>
          <div className="font-mono text-xs uppercase tracking-wider text-[#a68b85] hidden md:block">
            Sinkronisasi Bus: <span className="text-[#10b981] font-bold">LOCKED (0 LATENCY)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {/* MODULE 1: PANGGUNG UTAMA (CPU SCHEDULING) */}
          <div className="flex flex-col justify-between bg-[#141417] border border-[#2d2d35] rounded-sm p-5 shadow-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#f47558]"></div>
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#f47558] animate-pulse"></span>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#f47558] font-bold">
                      MODUL 01 • CPU
                    </span>
                  </div>
                  <h3 className="font-headline text-base text-[#f5efe6] uppercase tracking-wide font-bold">
                    {labels.cpu_scheduler}
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d35] font-mono text-[10px] text-[#f47558] font-bold">
                  RR (Q=2)
                </span>
              </div>

              {/* Gantt Strip */}
              <div className="space-y-1.5 font-mono text-[10px]">
                <div className="flex justify-between text-[#a68b85] uppercase">
                  <span>DISPATCHED RUNNER</span>
                  <span className="text-[#f47558]">92.4% UTIL</span>
                </div>
                <div className="flex h-5 w-full bg-[#0d0d10] border border-[#222228] rounded-sm overflow-hidden text-center text-[9px] font-bold leading-5">
                  <div className="w-[30%] bg-[#f47558] text-black">P1</div>
                  <div className="w-[25%] bg-[#cfa07e] text-black">P2</div>
                  <div className="w-[25%] bg-[#FAB982] text-black">P3</div>
                  <div className="w-[20%] bg-[#555] text-zinc-300">P4</div>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#1a1a1f] border border-[#222228] px-3 py-2 rounded-sm font-mono text-xs">
                <span className="text-[10px] text-[#a68b85] uppercase">AVG METRICS</span>
                <span className="text-xs text-[#f5efe6] font-bold">AWT: 4.8s | ATAT: 8.2s</span>
              </div>
            </div>

            <div className="pt-4 mt-2 border-t border-[#222228]">
              <Link
                to="/cpu-scheduler"
                className="w-full flex items-center justify-center gap-2 bg-[#1a1a1f] border border-[#2d2d35] hover:border-[#f47558] text-[#f47558] hover:text-[#f5efe6] py-2 px-3 rounded-sm font-headline uppercase tracking-wider text-xs font-bold transition-all"
              >
                <span>Buka Modul 01</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* MODULE 2: SOFA VIP & BOOTH (RAM PAGING) */}
          <div className="flex flex-col justify-between bg-[#141417] border border-[#2d2d35] rounded-sm p-5 shadow-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#FAB982]"></div>
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#FAB982] animate-pulse"></span>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#FAB982] font-bold">
                      MODUL 02 • RAM
                    </span>
                  </div>
                  <h3 className="font-headline text-base text-[#f5efe6] uppercase tracking-wide font-bold">
                    {labels.memory_paging}
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d35] font-mono text-[10px] text-[#FAB982] font-bold">
                  LRU (4 Frames)
                </span>
              </div>

              {/* Frame Allocation Grid Preview */}
              <div className="space-y-1.5 font-mono text-[10px]">
                <div className="flex justify-between text-[#a68b85] uppercase">
                  <span>SLOT SOFA VIP ACTIVE</span>
                  <span className="text-[#FAB982]">78.5% HIT</span>
                </div>
                <div className="grid grid-cols-4 gap-1 text-center">
                  <div className="p-1 bg-[#1a1a1f] border border-white/10 rounded-sm text-[#f5efe6] font-bold text-[10px]">VIP 7</div>
                  <div className="p-1 bg-[#1a1a1f] border border-white/10 rounded-sm text-[#f5efe6] font-bold text-[10px]">VIP 0</div>
                  <div className="p-1 bg-[#1a1a1f] border border-white/10 rounded-sm text-[#f5efe6] font-bold text-[10px]">VIP 1</div>
                  <div className="p-1 bg-[#1a1a1f] border border-[#FAB982]/40 rounded-sm text-[#FAB982] font-bold text-[10px]">VIP 2</div>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#1a1a1f] border border-[#222228] px-3 py-2 rounded-sm font-mono text-xs">
                <span className="text-[10px] text-[#a68b85] uppercase">BÉLÁDY TEST</span>
                <span className="text-xs text-emerald-400 font-bold">Immune / Safe</span>
              </div>
            </div>

            <div className="pt-4 mt-2 border-t border-[#222228]">
              <Link
                to="/memory-paging"
                className="w-full flex items-center justify-center gap-2 bg-[#1a1a1f] border border-[#2d2d35] hover:border-[#FAB982] text-[#FAB982] hover:text-[#f5efe6] py-2 px-3 rounded-sm font-headline uppercase tracking-wider text-xs font-bold transition-all"
              >
                <span>Buka Modul 02</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* MODULE 3: DEADLOCK & CONCURRENCY */}
          <div className="flex flex-col justify-between bg-[#141417] border border-[#2d2d35] rounded-sm p-5 shadow-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#10b981]"></div>
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse"></span>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#10b981] font-bold">
                      MODUL 03 • DEADLOCK
                    </span>
                  </div>
                  <h3 className="font-headline text-base text-[#f5efe6] uppercase tracking-wide font-bold">
                    {labels.deadlock_desk}
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d35] font-mono text-[10px] text-[#10b981] font-bold">
                  SAFE STATE
                </span>
              </div>

              {/* RAG & Mutex Preview */}
              <div className="space-y-1.5 font-mono text-[10px]">
                <div className="flex justify-between text-[#a68b85] uppercase">
                  <span>RAG &amp; MUTEX ACTIVE</span>
                  <span className="text-[#10b981]">0 CYCLES</span>
                </div>
                <div className="p-2 bg-[#0d0d10] border border-[#222228] rounded-sm flex items-center justify-between text-[10px]">
                  <span className="text-[#cfa07e]">Mixer Console</span>
                  <span className="text-emerald-400 font-bold bg-emerald-950/40 border border-emerald-500/30 px-1 rounded-xs">MUTEX LOCKED</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#1a1a1f] border border-[#222228] px-3 py-2 rounded-sm font-mono text-xs">
                <span className="text-[10px] text-[#a68b85] uppercase">SAFE SEQ</span>
                <span className="text-xs text-[#10b981] font-bold truncate max-w-[140px]">P1 → P3 → P2</span>
              </div>
            </div>

            <div className="pt-4 mt-2 border-t border-[#222228]">
              <Link
                to="/deadlock"
                className="w-full flex items-center justify-center gap-2 bg-[#1a1a1f] border border-[#2d2d35] hover:border-[#10b981] text-[#10b981] hover:text-[#f5efe6] py-2 px-3 rounded-sm font-headline uppercase tracking-wider text-xs font-bold transition-all"
              >
                <span>Buka Modul 03</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* MODULE 4: DISK HEAD & LOGISTICS */}
          <div className="flex flex-col justify-between bg-[#141417] border border-[#2d2d35] rounded-sm p-5 shadow-sm relative group overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#CFA07E]"></div>
            <div className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#CFA07E] animate-pulse"></span>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#CFA07E] font-bold">
                      MODUL 04 • DISK
                    </span>
                  </div>
                  <h3 className="font-headline text-base text-[#f5efe6] uppercase tracking-wide font-bold">
                    {labels.disk_algo || 'Logistik & Disk'}
                  </h3>
                </div>
                <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d35] font-mono text-[10px] text-[#CFA07E] font-bold">
                  SCAN (0–199)
                </span>
              </div>

              {/* Mini Cylinder Bar */}
              <div className="space-y-1.5 font-mono text-[10px]">
                <div className="flex justify-between text-[#a68b85] uppercase">
                  <span>HEAD POSITION</span>
                  <span className="text-[#CFA07E]">TRACK 50 &gt; 95</span>
                </div>
                <div className="w-full bg-[#0d0d10] border border-[#222228] h-5 rounded-sm relative overflow-hidden flex items-center px-1">
                  <div className="absolute left-[25%] top-0 bottom-0 w-1 bg-[#CFA07E]"></div>
                  <span className="text-[9px] text-zinc-500 font-mono">0</span>
                  <span className="text-[9px] text-zinc-500 font-mono ml-auto">199</span>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#1a1a1f] border border-[#222228] px-3 py-2 rounded-sm font-mono text-xs">
                <span className="text-[10px] text-[#a68b85] uppercase">TOTAL SEEK</span>
                <span className="text-xs text-[#CFA07E] font-bold">248 Tracks</span>
              </div>
            </div>

            <div className="pt-4 mt-2 border-t border-[#222228]">
              <Link
                to="/disk-scheduler"
                className="w-full flex items-center justify-center gap-2 bg-[#1a1a1f] border border-[#2d2d35] hover:border-[#CFA07E] text-[#CFA07E] hover:text-[#f5efe6] py-2 px-3 rounded-sm font-headline uppercase tracking-wider text-xs font-bold transition-all"
              >
                <span>Buka Modul 04</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 4. SKENARIO DEMO PRAKTIKUM CEPAT (ONE-CLICK PRESETS) */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#f47558] font-bold">
              ONE-CLICK PEDAGOGICAL PRESETS
            </span>
            <h2 className="font-headline text-2xl text-[#f5efe6] uppercase tracking-wide font-bold">
              Skenario Demo Praktikum Cepat
            </h2>
          </div>
          <p className="font-body text-xs text-[#dec0b9]">
            Pilih skenario siap-pakai untuk mendemonstrasikan kasus ekstrem sistem operasi kepada mahasiswa
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Preset 1 */}
          <button
            onClick={() => handleApplyScenario('cpu-rush')}
            className="text-left bg-[#141417] hover:bg-[#1a1a20] border border-[#222228] hover:border-[#f47558]/50 p-5 rounded-sm flex flex-col justify-between gap-4 transition-all group"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d35] text-[#f47558] font-mono text-[10px] font-bold uppercase tracking-wider">
                  SKENARIO #01
                </span>
                <PlayCircle size={18} className="text-[#a68b85] group-hover:text-[#f47558] transition-colors" />
              </div>
              <h3 className="font-headline text-base text-[#f5efe6] uppercase tracking-wide group-hover:text-[#f47558] transition-colors font-bold">
                Headliner Rush Hour
              </h3>
              <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                Injeksi 5 penampil bersamaan menjelang prime time. Peragakan responsivitas Round Robin vs Non-Preemptive.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between font-mono text-xs text-[#a68b85] border-t border-[#1a1a1f]">
              <span className="flex items-center gap-1.5 uppercase text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#f47558]"></span>
                CPU Heavy
              </span>
              <span className="text-[#f5efe6] group-hover:text-[#f47558] font-semibold text-[11px] uppercase tracking-wider">
                Terapkan →
              </span>
            </div>
          </button>

          {/* Preset 2 */}
          <button
            onClick={() => handleApplyScenario('mem-thrash')}
            className="text-left bg-[#141417] hover:bg-[#1a1a20] border border-[#222228] hover:border-[#FAB982]/50 p-5 rounded-sm flex flex-col justify-between gap-4 transition-all group"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d35] text-[#FAB982] font-mono text-[10px] font-bold uppercase tracking-wider">
                  SKENARIO #02
                </span>
                <PlayCircle size={18} className="text-[#a68b85] group-hover:text-[#FAB982] transition-colors" />
              </div>
              <h3 className="font-headline text-base text-[#f5efe6] uppercase tracking-wide group-hover:text-[#FAB982] transition-colors font-bold">
                VIP Area Crowd Surge
              </h3>
              <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                Pola kedatangan tamu VIP melonjak ekstrem. Peragakan anomali Bélády pada FIFO vs keunggulan LRU dan Optimal.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between font-mono text-xs text-[#a68b85] border-t border-[#1a1a1f]">
              <span className="flex items-center gap-1.5 uppercase text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FAB982]"></span>
                Memory Thrash
              </span>
              <span className="text-[#f5efe6] group-hover:text-[#FAB982] font-semibold text-[11px] uppercase tracking-wider">
                Terapkan →
              </span>
            </div>
          </button>

          {/* Preset 3 */}
          <button
            onClick={() => handleApplyScenario('deadlock-battle')}
            className="text-left bg-[#141417] hover:bg-[#1a1a20] border border-[#222228] hover:border-amber-500/50 p-5 rounded-sm flex flex-col justify-between gap-4 transition-all group"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d35] text-amber-400 font-mono text-[10px] font-bold uppercase tracking-wider">
                  SKENARIO #03
                </span>
                <PlayCircle size={18} className="text-[#a68b85] group-hover:text-amber-400 transition-colors" />
              </div>
              <h3 className="font-headline text-base text-[#f5efe6] uppercase tracking-wide group-hover:text-amber-400 transition-colors font-bold">
                Soundcheck Mixer Battle
              </h3>
              <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                Dua tim teknisi saling menahan Sound Mixer dan Mic. Memeragakan Circular Wait pada RAG &amp; proteksi Mutex Lock.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between font-mono text-xs text-[#a68b85] border-t border-[#1a1a1f]">
              <span className="flex items-center gap-1.5 uppercase text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                Deadlock Active
              </span>
              <span className="text-[#f5efe6] group-hover:text-amber-400 font-semibold text-[11px] uppercase tracking-wider">
                Terapkan →
              </span>
            </div>
          </button>

          {/* Preset 4 */}
          <button
            onClick={() => handleApplyScenario('disk-logistics')}
            className="text-left bg-[#141417] hover:bg-[#1a1a20] border border-[#222228] hover:border-[#CFA07E]/50 p-5 rounded-sm flex flex-col justify-between gap-4 transition-all group"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-sm bg-[#1a1a1f] border border-[#2d2d35] text-[#CFA07E] font-mono text-[10px] font-bold uppercase tracking-wider">
                  SKENARIO #04
                </span>
                <PlayCircle size={18} className="text-[#a68b85] group-hover:text-[#CFA07E] transition-colors" />
              </div>
              <h3 className="font-headline text-base text-[#f5efe6] uppercase tracking-wide group-hover:text-[#CFA07E] transition-colors font-bold">
                Logistik Genset &amp; Panggung
              </h3>
              <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
                Pengiriman perlengkapan panggung darurat ke silinder trek 0–199. Uji efisiensi SCAN vs LOOK dan SSTF.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-between font-mono text-xs text-[#a68b85] border-t border-[#1a1a1f]">
              <span className="flex items-center gap-1.5 uppercase text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CFA07E]"></span>
                Disk Head Seek
              </span>
              <span className="text-[#f5efe6] group-hover:text-[#CFA07E] font-semibold text-[11px] uppercase tracking-wider">
                Terapkan →
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* 5. REAL-TIME OS EVENT LOG TERMINAL */}
      <div className="flex flex-col gap-3 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#f47558] animate-pulse"></div>
            <h2 className="font-headline text-lg text-[#f5efe6] uppercase tracking-wide font-bold">
              Real-Time Kernel Event Log Terminal
            </h2>
            <span className="px-2 py-0.5 rounded-sm bg-[#141417] border border-[#222228] font-mono text-[10px] text-[#a68b85] uppercase tracking-wider hidden sm:inline">
              STD_OUT /DEV/ARENA0
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-xs">
            {['ALL', 'CPU', 'MEM', 'RES', 'DISK'].map(flt => (
              <button
                key={flt}
                onClick={() => setLogFilter(flt)}
                className={`px-2.5 py-1 rounded-sm uppercase tracking-wider font-bold transition-all ${
                  logFilter === flt
                    ? 'bg-[#f47558] text-black'
                    : 'bg-[#141417] border border-[#222228] text-[#dec0b9] hover:text-[#f5efe6]'
                }`}
              >
                {flt}
              </button>
            ))}

            <button
              onClick={handleClearLogs}
              title="Clear Console"
              className="p-1.5 rounded-sm text-[#a68b85] hover:text-[#f5efe6] bg-[#141417] border border-[#222228] ml-1 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Console Box */}
        <div className="w-full bg-[#0a0a0d] border border-[#222228] rounded-sm p-4 font-mono text-xs flex flex-col gap-2 max-h-72 overflow-y-auto">
          {filteredLogs.length > 0 ? (
            filteredLogs.map(log => (
              <div
                key={log.id}
                className="flex items-start gap-3 py-1.5 border-b border-[#1a1a1f] last:border-0"
              >
                <span className="text-[#a68b85] shrink-0">[{log.time}]</span>
                <span
                  className={`px-1.5 py-0.2 rounded-sm border font-bold shrink-0 text-[10px] ${log.badgeColor}`}
                >
                  {log.category}
                </span>
                <span className="text-[#f5efe6] leading-relaxed">{log.text}</span>
              </div>
            ))
          ) : (
            <div className="py-6 text-center text-[#555] font-mono text-xs italic">
              Terminal log kosong. Jalankan simulasi untuk merekam event kernel.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

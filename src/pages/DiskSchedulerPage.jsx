import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import {
  simulateDiskFCFS,
  simulateDiskSSTF,
  simulateDiskSCAN,
  simulateDiskLOOK,
  compareAllDiskAlgorithms,
  PRESET_DISK_SCENARIOS
} from '../algorithms/diskScheduling';
import {
  Truck,
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  ArrowLeft,
  Zap,
  Navigation,
  Compass
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
  Cell
} from 'recharts';

export default function DiskSchedulerPage() {
  const { isFestival, labels, showToast, addSimulationHistory } = useAppContext();

  // State konfigurasi algoritma & rute
  const [algorithm, setAlgorithm] = useState('SCAN'); // 'FCFS' | 'SSTF' | 'SCAN' | 'LOOK'
  const [initialHead, setInitialHead] = useState(50);
  const [direction, setDirection] = useState('right'); // 'right' | 'left'
  const [inputRequests, setInputRequests] = useState('82, 170, 43, 140, 24, 16, 190');
  const [requests, setRequests] = useState([82, 170, 43, 140, 24, 16, 190]);
  const maxTrack = 199;

  // Playback state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timerRef = useRef(null);

  // Jalankan simulasi untuk algoritma terpilih
  const simulationResult = useMemo(() => {
    switch (algorithm) {
      case 'FCFS':
        return simulateDiskFCFS(requests, initialHead);
      case 'SJF':
      case 'SSTF':
        return simulateDiskSSTF(requests, initialHead);
      case 'LOOK':
        return simulateDiskLOOK(requests, initialHead, direction, maxTrack);
      case 'SCAN':
      default:
        return simulateDiskSCAN(requests, initialHead, direction, maxTrack);
    }
  }, [algorithm, requests, initialHead, direction]);

  // Komparasi keempat algoritma
  const comparisonData = useMemo(() => {
    return compareAllDiskAlgorithms(requests, initialHead, direction, maxTrack);
  }, [requests, initialHead, direction]);

  // Step aktif saat ini (clamped)
  const safeStepIndex = Math.min(
    currentStepIndex,
    Math.max(0, simulationResult.steps.length)
  );

  const activePosition = simulationResult.sequence[safeStepIndex] ?? initialHead;
  const activeStepLog = safeStepIndex > 0 ? simulationResult.steps[safeStepIndex - 1] : {
    fromTrack: initialHead,
    toTrack: initialHead,
    seekDistance: 0,
    cumulativeSeek: 0,
    direction: 'READY',
    reason: `Arm crane siap di Track awal ${initialHead}. Menunggu inisiasi navigasi.`
  };

  // Playback Timer Loop
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.max(300, 1000 / speed);
      timerRef.current = setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= simulationResult.steps.length) {
            setIsPlaying(false);
            showToast('Seluruh titik bongkar logistik telah terlayani');
            return prev;
          }
          return prev + 1;
        });
      }, intervalMs);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, speed, simulationResult.steps.length, showToast]);

  // Handlers
  const handleUpdateRequests = () => {
    const parsed = inputRequests
      .split(/[,;\s]+/)
      .map(item => item.trim())
      .filter(item => item !== '' && !isNaN(Number(item)))
      .map(Number)
      .map(n => Math.max(0, Math.min(maxTrack, n)));

    if (parsed.length === 0) {
      showToast('Masukkan deret nomor track silinder yang valid (0 - 199)');
      return;
    }

    setRequests(parsed);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    showToast(`Rute diperbarui: ${parsed.length} titik antrean bongkar`);
  };

  const handleApplyPreset = (presetKey) => {
    const p = PRESET_DISK_SCENARIOS[presetKey] || PRESET_DISK_SCENARIOS.default;
    setInputRequests(p.requests.join(', '));
    setRequests(p.requests);
    setInitialHead(p.initialHead);
    setDirection(p.direction);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    showToast(`Preset [${p.name}] berhasil diterapkan`);
  };

  const handleStepForward = () => {
    if (currentStepIndex < simulationResult.steps.length) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handleStepBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    showToast('Simulasi logistik di-reset ke posisi awal (Track ' + initialHead + ')');
  };

  const togglePlayPause = () => {
    if (currentStepIndex >= simulationResult.steps.length) {
      setCurrentStepIndex(0);
    }
    setIsPlaying(prev => !prev);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* 1. TOP HEADER & METADATA BAR */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 pb-6 hairline-b">
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-sm bg-[#1b1b1d] border border-[#cfa07e]/40 text-[#cfa07e] font-mono text-[10px] uppercase tracking-widest font-bold">
              MODUL 04 // {isFestival ? 'LOGISTIK & TRUK PANGGUNG' : 'DISK HEAD SCHEDULING'}
            </span>
            <span className="text-[#363230] font-mono text-xs">/</span>
            <span className="font-mono text-xs text-[#f47558] uppercase tracking-wider font-semibold">
              {simulationResult.algorithmName}
            </span>
            <span className="text-[#363230] font-mono text-xs">•</span>
            <span className="font-mono text-xs text-[#10b981] flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse"></span>
              Head Saat Ini: Track {activePosition}
            </span>
          </div>

          <h1 className="font-headline text-2xl sm:text-3xl lg:text-4xl text-[#f5efe6] uppercase tracking-wide font-bold">
            {labels.disk}
          </h1>

          <p className="font-body text-xs sm:text-sm text-[#dec0b9] max-w-3xl leading-relaxed">
            {isFestival
              ? 'Simulasikan rute pergerakan forklift dan crane truk logistik pengangkut alat panggung di sepanjang lintasan track silinder (0 - 199). Uji efisiensi FCFS, SSTF, SCAN (Elevator), dan LOOK untuk meminimalkan waktu tempuh (Total Seek).'
              : 'Analisis pergerakan head read/write disk drive pada sistem operasi modern (Silberschatz Chapter 10). Evaluasi algoritma FCFS, SSTF, SCAN, dan LOOK dalam meminimalkan jarak seek arm dan mencegah disk thrashing.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap xl:ml-6">
          <button
            onClick={() => {
              addSimulationHistory({
                module: 'disk',
                moduleTitle: isFestival ? 'Antrean Logistik Panggung (Disk)' : 'Disk Scheduling Simulator',
                algorithm: simulationResult.algorithmName,
                parameters: `Head: ${initialHead}, Arah: ${direction === 'right' ? 'Kanan' : 'Kiri'}, ${requests.length} Titik Permintaan`,
                metrics: {
                  'Total Seek Distance': `${simulationResult.totalSeekDistance} Track`,
                  'Average Seek Distance': `${simulationResult.averageSeekDistance} Track/Req`,
                  'Total Stops': `${simulationResult.totalSteps} Titik`,
                  'Arah': direction === 'right' ? 'Naik' : 'Turun'
                },
                notes: `Simulasi ${simulationResult.algorithmName} pada ${requests.length} titik request selesai.`
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#cfa07e] text-[#cfa07e] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
            title="Simpan konfigurasi & hasil simulasi saat ini ke Riwayat"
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

      {/* 2. CONTROLLER GRID: ALGORITHM TABS, TRACK QUEUE, & TRANSPORT STEPPER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (8 Cols): Algorithm Selection & Queue Input */}
        <div className="lg:col-span-8 flex flex-col justify-between gap-5 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
          {/* Algorithm Strategy Tabs */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="font-mono text-[11px] text-[#a68b85] uppercase tracking-wider font-semibold">
                PILIH ALGORITMA DISK SCHEDULING
              </label>
              <span className="font-mono text-[10px] text-[#dec0b9]">
                Mode: <strong className="text-[#f5efe6]">{labels.mode_label}</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { key: 'FCFS', name: 'FCFS', sub: 'Urutan Tiba', desc: 'Melayani sesuai antrean datang' },
                { key: 'SSTF', name: 'SSTF', sub: 'Jarak Terdekat', desc: 'Pilih titik dengan jarak minimal' },
                { key: 'SCAN', name: 'SCAN', sub: 'Elevator Penuh', desc: 'Menyapu hingga batas 0/199' },
                { key: 'LOOK', name: 'LOOK', sub: 'Look-Ahead', desc: 'Menyapu hanya sampai batas request' }
              ].map(item => {
                const isActive = algorithm === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      setAlgorithm(item.key);
                      setCurrentStepIndex(0);
                      showToast(`Algoritma ${item.name} diaktifkan`);
                    }}
                    className={`p-3 text-left rounded-sm border transition-all flex flex-col justify-between ${
                      isActive
                        ? 'bg-[#1e1e24] border-[#cfa07e] text-[#f5efe6] shadow-sm'
                        : 'bg-[#101014] border-[#222228] text-[#dec0b9] hover:border-[#383742]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-xs font-bold uppercase text-[#cfa07e]">{item.name}</span>
                      <span className="font-mono text-[9px] px-1 py-0.2 rounded bg-[#101014] border border-[#222228] text-[#dec0b9]">
                        {item.sub}
                      </span>
                    </div>
                    <span className="font-headline text-xs uppercase font-semibold text-[#f5efe6] truncate">
                      {item.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reference Request Input & Presets */}
          <div className="flex flex-col gap-2.5 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="font-mono text-[11px] text-[#a68b85] uppercase tracking-wider font-semibold">
                Antrean Titik Track Silinder (Request Queue):
              </label>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono text-[10px] text-[#a68b85] uppercase">PRESETS:</span>
                <button
                  onClick={() => handleApplyPreset('default')}
                  className="px-2 py-0.5 rounded bg-[#1a1a1f] hover:bg-[#25252e] border border-[#222228] font-mono text-[10px] text-[#cfa07e] transition-colors"
                >
                  Standar
                </button>
                <button
                  onClick={() => handleApplyPreset('swing')}
                  className="px-2 py-0.5 rounded bg-[#1a1a1f] hover:bg-[#25252e] border border-[#222228] font-mono text-[10px] text-[#f47558] transition-colors"
                >
                  Extreme Swing
                </button>
                <button
                  onClick={() => handleApplyPreset('clustered')}
                  className="px-2 py-0.5 rounded bg-[#1a1a1f] hover:bg-[#25252e] border border-[#222228] font-mono text-[10px] text-[#10b981] transition-colors"
                >
                  Clustered
                </button>
                <button
                  onClick={() => handleApplyPreset('elevator')}
                  className="px-2 py-0.5 rounded bg-[#1a1a1f] hover:bg-[#25252e] border border-[#222228] font-mono text-[10px] text-[#dec0b9] transition-colors"
                >
                  Silberschatz
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-[#0d0d10] border border-[#222228] px-3 py-2 rounded-sm">
              <Truck size={16} className="text-[#cfa07e] shrink-0" />
              <input
                type="text"
                value={inputRequests}
                onChange={e => setInputRequests(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleUpdateRequests()}
                placeholder="e.g. 82, 170, 43, 140, 24, 16, 190"
                className="bg-transparent font-mono text-xs sm:text-sm text-[#f5efe6] w-full focus:outline-none tracking-wide"
              />
              <button
                onClick={handleUpdateRequests}
                className="px-3 py-1 bg-[#1e1e24] border border-[#2d2d38] hover:border-[#cfa07e] text-[#f5efe6] font-mono text-xs rounded-sm uppercase tracking-wider transition-all shrink-0"
              >
                Update
              </button>
            </div>

            {/* Quick Request Badges */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 font-mono text-[11px] text-[#dec0b9]">
              <span className="text-[#a68b85] uppercase text-[10px] tracking-wider">Titik Antrean:</span>
              {requests.map((r, i) => (
                <span
                  key={i}
                  className={`px-1.5 py-0.2 rounded bg-[#1b1b1d] border text-[10px] font-bold ${
                    activePosition === r ? 'border-[#cfa07e] text-[#cfa07e]' : 'border-[#222228] text-[#dec0b9]'
                  }`}
                >
                  #{r}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right (4 Cols): Initial Head Position & Simulation Transport */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-5 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
          {/* Head & Direction Config */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-[#222228] pb-3">
              <div className="flex items-center gap-2">
                <Compass size={18} className="text-[#cfa07e]" />
                <span className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-semibold">
                  Posisi Awal &amp; Arah Arm
                </span>
              </div>
              <span className="font-mono text-xs text-[#cfa07e] font-bold">
                Track {initialHead}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-[#a68b85] uppercase">Posisi Head Awal (0-199):</label>
                <input
                  type="number"
                  min="0"
                  max="199"
                  value={initialHead}
                  onChange={e => {
                    const val = Math.max(0, Math.min(199, Number(e.target.value) || 0));
                    setInitialHead(val);
                    setCurrentStepIndex(0);
                  }}
                  className="bg-[#0d0d10] border border-[#222228] p-2 text-[#f5efe6] rounded-sm focus:outline-none font-bold"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] text-[#a68b85] uppercase">Arah Gerak Awal:</label>
                <select
                  value={direction}
                  onChange={e => {
                    setDirection(e.target.value);
                    setCurrentStepIndex(0);
                  }}
                  className="bg-[#0d0d10] border border-[#222228] p-2 text-[#f5efe6] rounded-sm focus:outline-none font-bold"
                >
                  <option value="right">Kanan (→ 199)</option>
                  <option value="left">Kiri (← 0)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex flex-col gap-2.5 pt-2 bg-[#0d0d10] border border-[#222228] p-3.5 rounded-sm">
            <div className="flex items-center justify-between mb-1 font-mono text-[10px]">
              <span className="text-[#a68b85] uppercase tracking-wider">SIMULATION TRANSPORT</span>
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-[#10b981] animate-ping' : 'bg-[#cfa07e]'}`}></span>
                <span className="text-[#cfa07e] uppercase font-semibold">
                  {isPlaying ? 'CRANE MOVING' : 'IDLE READY'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              <button
                onClick={handleReset}
                title="Reset ke Posisi Awal"
                className="flex flex-col items-center justify-center py-2 bg-[#17171d] hover:bg-[#22222a] border border-[#222228] rounded-sm text-[#dec0b9] hover:text-[#f5efe6] transition-all"
              >
                <RotateCcw size={16} />
                <span className="font-mono text-[9px] uppercase mt-1">Reset</span>
              </button>

              <button
                onClick={handleStepBack}
                disabled={currentStepIndex <= 0}
                title="Langkah Mundur (-1)"
                className="flex flex-col items-center justify-center py-2 bg-[#17171d] hover:bg-[#22222a] border border-[#222228] rounded-sm text-[#dec0b9] hover:text-[#f5efe6] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <SkipBack size={16} />
                <span className="font-mono text-[9px] uppercase mt-1">Prev</span>
              </button>

              <button
                onClick={togglePlayPause}
                title={isPlaying ? 'Jeda Navigasi' : 'Jalankan Otomatis'}
                className="flex flex-col items-center justify-center py-2 bg-[#cfa07e] hover:bg-[#e0b292] text-black border border-[#cfa07e] rounded-sm font-bold transition-all"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} className="fill-current" />}
                <span className="font-mono text-[9px] uppercase mt-1">{isPlaying ? 'Pause' : 'Auto'}</span>
              </button>

              <button
                onClick={handleStepForward}
                disabled={currentStepIndex >= simulationResult.steps.length}
                title="Langkah Maju (+1)"
                className="flex flex-col items-center justify-center py-2 bg-[#17171d] hover:bg-[#22222a] border border-[#222228] text-[#cfa07e] hover:text-[#f5efe6] disabled:opacity-30 disabled:cursor-not-allowed rounded-sm font-bold transition-all"
              >
                <SkipForward size={16} />
                <span className="font-mono text-[9px] uppercase mt-1">Next</span>
              </button>
            </div>

            {/* Speed Selector */}
            <div className="flex items-center justify-between pt-1 border-t border-[#1a1a1f] font-mono text-[10px]">
              <span className="text-[#a68b85]">SPEED:</span>
              <div className="flex items-center gap-1">
                {[0.5, 1, 2].map(spd => (
                  <button
                    key={spd}
                    onClick={() => setSpeed(spd)}
                    className={`px-1.5 py-0.5 rounded-sm ${
                      speed === spd
                        ? 'bg-[#cfa07e] text-black font-bold'
                        : 'text-[#dec0b9] hover:text-[#f5efe6]'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. PHYSICAL CYLINDER TRACK BAR & TRAJECTORY CHART */}
      <div className="flex flex-col gap-5 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#222228] pb-3">
          <div>
            <h2 className="font-headline text-base sm:text-lg uppercase tracking-wider text-[#f5efe6] font-bold">
              Visualisasi Lintasan Arm Crane (Head Trajectory Chart)
            </h2>
            <span className="font-mono text-xs text-[#dec0b9]">
              Lacak perpindahan fisik head pada silinder 0 s.d. 199 dari langkah ke langkah
            </span>
          </div>

          <div className="flex items-center gap-2 bg-[#0a0a0d] border border-[#222228] px-3 py-1 rounded-sm font-mono text-xs">
            <span className="text-[#a68b85] uppercase text-[10px]">POSISI AKTIF:</span>
            <span className="text-[#cfa07e] font-bold">
              Step {safeStepIndex} // Track {activePosition}
            </span>
          </div>
        </div>

        {/* Physical 0 - 199 Cylinder Track Bar */}
        <div className="flex flex-col gap-2 p-4 bg-[#0d0d10] border border-[#222228] rounded-sm font-mono text-xs">
          <div className="flex justify-between text-[10px] text-[#a68b85] uppercase">
            <span>Track 0 (Pusat / Ujung Kiri)</span>
            <span>Track 100 (Tengah)</span>
            <span>Track 199 (Ujung Luar Kanan)</span>
          </div>

          {/* Track Bar with Dots */}
          <div className="relative w-full h-8 bg-[#17171d] border border-[#262630] rounded-sm overflow-hidden flex items-center">
            {/* Request Points Markers */}
            {requests.map((req, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0 w-1 bg-[#f47558]/60 z-10"
                style={{ left: `${(req / maxTrack) * 100}%` }}
                title={`Request Point: Track ${req}`}
              ></div>
            ))}

            {/* Current Head Crane Needle */}
            <div
              className="absolute top-0 bottom-0 w-3 bg-[#cfa07e] border border-black shadow-lg z-20 transition-all duration-300 flex items-center justify-center -translate-x-1/2"
              style={{ left: `${(activePosition / maxTrack) * 100}%` }}
              title={`Arm Crane Saat Ini: Track ${activePosition}`}
            >
              <div className="w-1 h-3 bg-black"></div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#dec0b9] pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#cfa07e]"></span>
              Posisi Arm Crane (Track {activePosition})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#f47558]/60"></span>
              Titik Permintaan Bongkar ({requests.length} Request)
            </span>
          </div>
        </div>

        {/* Recharts Head Movement Trajectory LineChart */}
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={simulationResult.chartData}
              margin={{ top: 10, right: 20, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#222228" vertical={false} />
              <XAxis
                dataKey="stepLabel"
                stroke="#a68b85"
                fontSize={11}
                fontFamily="JetBrains Mono"
                tickLine={false}
              />
              <YAxis
                stroke="#a68b85"
                fontSize={10}
                fontFamily="JetBrains Mono"
                domain={[0, 200]}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0d0d10',
                  border: '1px solid #2d2d38',
                  borderRadius: '2px',
                  fontFamily: 'JetBrains Mono',
                  fontSize: '11px',
                  color: '#f5efe6'
                }}
                formatter={(val, name) => [
                  `Track ${val}`,
                  name === 'track' ? 'Posisi Head' : name
                ]}
              />
              <Line
                type="linear"
                dataKey="track"
                name="Posisi Head"
                stroke="#cfa07e"
                strokeWidth={2}
                dot={{ r: 4, fill: '#f47558', stroke: '#cfa07e' }}
                activeDot={{ r: 6, fill: '#10b981' }}
              />
              {/* Highlight active step dot */}
              <ReferenceDot
                x={simulationResult.chartData[safeStepIndex]?.stepLabel}
                y={activePosition}
                r={7}
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Action Reason Audit Strip */}
        <div className="flex items-center gap-3 p-3 bg-[#0d0d10] border border-[#222228] rounded-sm font-mono text-xs">
          <Navigation size={18} className="text-[#cfa07e] shrink-0" />
          <div className="flex flex-col">
            <span className="font-bold text-[#f5efe6] uppercase">
              Navigasi Step {safeStepIndex}: {activeStepLog.direction}
            </span>
            <span className="text-[#dec0b9] text-[11px] mt-0.5">
              {activeStepLog.reason}
            </span>
          </div>
        </div>
      </div>

      {/* 4. CHRONOLOGICAL STEPS TABLE & PERFORMANCE COMPARISON */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 Cols): Step-by-Step Table */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-4 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
          <div className="flex items-center justify-between border-b border-[#222228] pb-3">
            <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-bold">
              Matriks Kronologis Perjalanan Arm Crane
            </h3>
            <span className="font-mono text-xs text-[#a68b85]">
              Total Jarak Tempuh: <strong className="text-[#cfa07e]">{simulationResult.totalSeekDistance} Track</strong>
            </span>
          </div>

          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-center border-collapse font-mono text-xs">
              <thead>
                <tr className="bg-[#0d0d10] text-[#a68b85] border-b border-[#222228]">
                  <th className="py-2 px-2 text-left text-[10px] uppercase">Step</th>
                  <th className="py-2 px-2 text-[10px] uppercase">Rute</th>
                  <th className="py-2 px-2 text-[#cfa07e] text-[10px] uppercase">Jarak Seek</th>
                  <th className="py-2 px-2 text-[#a68b85] text-[10px] uppercase">Kumulatif</th>
                  <th className="py-2 px-2 text-left text-[10px] uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e1e24]">
                {simulationResult.steps.map((st, idx) => {
                  const isCurrent = idx === safeStepIndex - 1;
                  return (
                    <tr
                      key={st.stepIndex}
                      onClick={() => setCurrentStepIndex(st.stepIndex)}
                      className={`cursor-pointer transition-colors ${
                        isCurrent ? 'bg-[#cfa07e]/15 text-[#f5efe6] font-bold' : 'hover:bg-[#1a1a22] text-[#dec0b9]'
                      }`}
                    >
                      <td className="py-2 px-2 text-left font-bold text-[#cfa07e]">
                        t{st.stepIndex}
                      </td>
                      <td className="py-2 px-2">
                        {st.fromTrack} → <strong className="text-[#f5efe6]">{st.toTrack}</strong>
                      </td>
                      <td className="py-2 px-2 font-bold text-[#cfa07e]">
                        {st.seekDistance}
                      </td>
                      <td className="py-2 px-2 text-[#a68b85]">
                        {st.cumulativeSeek}
                      </td>
                      <td className="py-2 px-2 text-left text-[11px] truncate max-w-[140px]">
                        {st.isBoundary ? (
                          <span className="text-[#f47558]">Balik Arah (Batas)</span>
                        ) : (
                          <span>Bongkar Muat</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right (5 Cols): Recharts Comparison & Metric Telemetry */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
          <div className="flex items-center justify-between border-b border-[#222228] pb-3">
            <h3 className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-bold">
              Komparasi Efisiensi 4 Algoritma
            </h3>
            <span className="font-mono text-[10px] text-[#dec0b9] uppercase">
              Total Seek (Semakin kecil = makin efisien)
            </span>
          </div>

          {/* Recharts BarChart */}
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222228" vertical={false} />
                <XAxis dataKey="algorithm" stroke="#a68b85" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} />
                <YAxis stroke="#a68b85" fontSize={10} fontFamily="JetBrains Mono" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0d0d10',
                    border: '1px solid #2d2d38',
                    borderRadius: '2px',
                    fontFamily: 'JetBrains Mono',
                    fontSize: '11px',
                    color: '#f5efe6'
                  }}
                  formatter={(val) => [`${val} Track`, 'Total Seek']}
                />
                <Bar dataKey="totalSeek" name="Total Seek" radius={[2, 2, 0, 0]}>
                  {comparisonData.map(entry => (
                    <Cell
                      key={entry.algorithm}
                      fill={
                        entry.algorithm === algorithm
                          ? '#cfa07e'
                          : entry.algorithm === 'LOOK'
                          ? '#10b981'
                          : entry.algorithm === 'SSTF'
                          ? '#f47558'
                          : '#6c6a7a'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* KPI Summaries */}
          <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
            <div className="p-3 bg-[#0d0d10] border border-[#222228] rounded-sm flex flex-col justify-between">
              <span className="text-[10px] text-[#a68b85] uppercase">TOTAL SEEK DISTANCE</span>
              <span className="font-headline text-2xl text-[#cfa07e] font-bold mt-1">
                {simulationResult.totalSeekDistance} Track
              </span>
              <span className="text-[10px] text-[#dec0b9]">Jarak tempuh total arm</span>
            </div>

            <div className="p-3 bg-[#0d0d10] border border-[#222228] rounded-sm flex flex-col justify-between">
              <span className="text-[10px] text-[#a68b85] uppercase">AVERAGE SEEK TIME</span>
              <span className="font-headline text-2xl text-[#10b981] font-bold mt-1">
                {simulationResult.averageSeekDistance}
              </span>
              <span className="text-[10px] text-[#dec0b9]">Rata-rata track per titik</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import {
  simulateFIFO,
  simulateLRU,
  simulateOPT,
  comparePageReplacement,
  checkBeladyAnomaly,
  getGuestInfo,
  PRESET_REFERENCE_STRINGS
} from '../algorithms/pageReplacement';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Brain,
  Armchair,
  Table,
  Zap,
  AlertOctagon,
  Sparkles,
  Info
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function MemoryPagingPage() {
  const { isFestival, labels, showToast, scenarioData, addSimulationHistory } = useAppContext();

  // State konfigurasi simulasi
  const [algorithm, setAlgorithm] = useState('LRU'); // 'FIFO' | 'LRU' | 'OPT'
  const [frameCount, setFrameCount] = useState(4); // 3, 4, 5, 6
  const [inputString, setInputString] = useState(
    scenarioData?.scenarios?.[1]?.memoryPreset?.referenceString?.join(', ') ||
    PRESET_REFERENCE_STRINGS.default.join(', ')
  );
  const [referenceString, setReferenceString] = useState(
    scenarioData?.scenarios?.[1]?.memoryPreset?.referenceString ||
    PRESET_REFERENCE_STRINGS.default
  );

  // Playback state
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(1); // 1x, 2x, 0.5x
  const [showBeladyDetails, setShowBeladyDetails] = useState(false);
  const timerRef = useRef(null);

  // Jalankan simulasi untuk algoritma yang dipilih
  const simulationResult = useMemo(() => {
    if (algorithm === 'FIFO') {
      return simulateFIFO(referenceString, frameCount);
    } else if (algorithm === 'OPT') {
      return simulateOPT(referenceString, frameCount);
    }
    return simulateLRU(referenceString, frameCount);
  }, [algorithm, referenceString, frameCount]);

  // Data komparasi 3 algoritma untuk chart Recharts
  const comparisonResult = useMemo(() => {
    return comparePageReplacement(referenceString, frameCount);
  }, [referenceString, frameCount]);

  // Evaluasi Anomali Bélády pada deret saat ini
  const beladyStatus = useMemo(() => {
    return checkBeladyAnomaly(referenceString);
  }, [referenceString]);

  // Step aktif saat ini (clamped)
  const safeStepIndex = Math.min(
    currentStepIndex,
    Math.max(0, simulationResult.steps.length - 1)
  );
  const activeStep = simulationResult.steps[safeStepIndex] || {
    stepIndex: 0,
    stepLabel: 't1',
    page: referenceString[0],
    frames: Array(frameCount).fill(null),
    isHit: false,
    status: 'START',
    evictedPage: null,
    targetFrameIndex: -1,
    reason: 'Memulai simulasi alokasi sofa VIP...'
  };

  // Playback Timer Loop
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.max(300, 1000 / playSpeed);
      timerRef.current = setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= simulationResult.steps.length - 1) {
            setIsPlaying(false);
            showToast('Simulasi antrean tamu telah mencapai akhir rundown');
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
  }, [isPlaying, playSpeed, simulationResult.steps.length, showToast]);

  // Handlers
  const handleUpdateString = () => {
    const parsed = inputString
      .split(/[,;\s]+/)
      .map(item => item.trim())
      .filter(item => item !== '' && !isNaN(Number(item)))
      .map(Number);

    if (parsed.length === 0) {
      showToast('Masukkan deret angka yang valid (contoh: 7, 0, 1, 2)');
      return;
    }

    setReferenceString(parsed);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    showToast(`Deret diperbarui: ${parsed.length} antrean tamu termuat`);
  };

  const handleApplyPreset = (presetKey) => {
    const list = PRESET_REFERENCE_STRINGS[presetKey] || PRESET_REFERENCE_STRINGS.default;
    setInputString(list.join(', '));
    setReferenceString(list);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    showToast(`Preset [${presetKey.toUpperCase()}] berhasil diterapkan`);
  };

  const handleStepForward = () => {
    if (currentStepIndex < simulationResult.steps.length - 1) {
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
    showToast('Simulasi di-reset ke langkah awal (t1)');
  };

  const togglePlayPause = () => {
    if (currentStepIndex >= simulationResult.steps.length - 1) {
      setCurrentStepIndex(0);
    }
    setIsPlaying(prev => !prev);
  };

  // Helper pod names
  const podLabels = ['POD ALPHA', 'POD BRAVO', 'POD CHARLIE', 'POD DELTA', 'POD ECHO', 'POD FOXTROT'];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* 1. TOP HEADER & METADATA BAR */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 pb-6 hairline-b">
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-sm bg-[#1b1b1d] border border-[#e8a87c]/40 text-[#e8a87c] font-mono text-[10px] uppercase tracking-widest font-bold">
              MODUL 02 // {isFestival ? 'LOGISTIK SOFA VIP' : 'VIRTUAL MEMORY PAGING'}
            </span>
            <span className="text-[#363230] font-mono text-xs">/</span>
            <span className="font-mono text-xs text-[#cfa07e] uppercase tracking-wider">
              {algorithm === 'FIFO'
                ? 'FIFO (First-In, First-Out)'
                : algorithm === 'OPT'
                ? 'Optimal (Oracle Belady)'
                : 'LRU (Least Recently Used)'}
            </span>
            <span className="text-[#363230] font-mono text-xs">•</span>
            <span className="font-mono text-xs text-[#10b981] flex items-center gap-1 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse"></span>
              {frameCount} {isFestival ? 'Slot Sofa Fisik' : 'Page Frames'}
            </span>
          </div>

          <h1 className="font-headline text-3xl sm:text-4xl text-[#f5efe6] uppercase tracking-wide font-bold">
            {labels.memory}
          </h1>

          <p className="font-body text-xs sm:text-sm text-[#dec0b9] max-w-3xl leading-relaxed">
            {isFestival
              ? 'Kelola alokasi tamu VIP eksklusif pada sejumlah sofa terbatas. Evaluasi efisiensi penggantian tamu dengan kebijakan FIFO, LRU, dan Optimal untuk meminimalkan pengusiran (Page Fault).'
              : 'Simulasi pergantian page pada sistem operasi modern (Silberschatz Chapter 9). Peragakan penanganan Page Fault, pelacakan aging register LRU, dan evaluasi performa terhadap batas teoritis Optimal.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap xl:ml-6">
          <button
            onClick={() => {
              addSimulationHistory({
                module: 'memory',
                moduleTitle: isFestival ? 'Area VIP & Booth (RAM Paging)' : 'Page Replacement Simulator',
                algorithm: simulationResult.name,
                parameters: `${frameCount} Slot Sofa (Frames), ${referenceString.length} Kedatangan Tamu`,
                metrics: {
                  'Total Page Hits': `${simulationResult.hits} Hits`,
                  'Total Page Faults': `${simulationResult.faults} Faults`,
                  'Hit Efficiency Ratio': `${simulationResult.hitRate}%`,
                  'Fault Ratio': `${simulationResult.faultRate}%`
                },
                notes: `Simulasi ${simulationResult.name} pada ${frameCount} frame selesai. ${
                  beladyStatus.hasAnomaly ? 'Peringatan: Anomali Bélády aktif pada deret ini!' : 'Rasio hit stabil.'
                }`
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#e8a87c] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-colors whitespace-nowrap"
          >
            <ArrowLeft size={14} />
            <span>Command Center</span>
          </Link>
        </div>
      </div>

      {/* 2. CONTROLLER GRID: ALGORITHM SELECTION, REFERENCE STRING, & STEPPER TRANSPORT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (8 Cols): Algorithm Tabs & Reference String Presets */}
        <div className="lg:col-span-8 flex flex-col justify-between gap-5 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
          {/* Algorithm Strategy Tabs */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="font-mono text-[11px] text-[#a68b85] uppercase tracking-wider font-semibold">
                {isFestival ? 'PILIH KEBIJAKAN PERGANTIAN SOFA' : 'PAGE REPLACEMENT ALGORITHM'}
              </label>
              <span className="font-mono text-[10px] text-[#dec0b9]">
                Mode: <strong className="text-[#f5efe6]">{labels.mode_label}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* Tab FIFO */}
              <button
                onClick={() => {
                  setAlgorithm('FIFO');
                  showToast('Algoritma FIFO diaktifkan');
                }}
                className={`p-3 text-left rounded-sm border transition-all flex flex-col justify-between ${
                  algorithm === 'FIFO'
                    ? 'bg-[#1e1e24] border-[#f47558] text-[#f5efe6]'
                    : 'bg-[#101014] border-[#222228] text-[#dec0b9] hover:border-[#383742]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs font-bold uppercase text-[#f47558]">FIFO</span>
                  <span className="font-mono text-[9px] px-1 py-0.5 rounded bg-[#101014] border border-[#222228] text-[#dec0b9]">
                    Kolektif
                  </span>
                </div>
                <span className="font-headline text-sm font-semibold uppercase">
                  {isFestival ? 'Antrean Urutan Tiba' : 'First-In, First-Out'}
                </span>
                <p className="font-body text-[11px] text-[#a68b85] mt-1 leading-snug">
                  {isFestival
                    ? 'Eviksi tamu yang pertama kali masuk ke sofa tanpa melihat frekuensi berkunjung.'
                    : 'Menggusur page tertua dalam memori. Rentan anomali Bélády.'}
                </p>
              </button>

              {/* Tab LRU */}
              <button
                onClick={() => {
                  setAlgorithm('LRU');
                  showToast('Algoritma LRU diaktifkan');
                }}
                className={`p-3 text-left rounded-sm border transition-all flex flex-col justify-between ${
                  algorithm === 'LRU'
                    ? 'bg-[#1e1e24] border-[#f47558] text-[#f5efe6]'
                    : 'bg-[#101014] border-[#222228] text-[#dec0b9] hover:border-[#383742]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs font-bold uppercase text-[#cfa07e]">LRU</span>
                  <span className="font-mono text-[9px] px-1 py-0.5 rounded bg-[#101014] border border-[#222228] text-[#cfa07e]">
                    Standar OS
                  </span>
                </div>
                <span className="font-headline text-sm font-semibold uppercase">
                  {isFestival ? 'Riwayat Keaktifan' : 'Least Recently Used'}
                </span>
                <p className="font-body text-[11px] text-[#a68b85] mt-1 leading-snug">
                  {isFestival
                    ? 'Tamu yang paling lama tidak berkunjung ke sofa VIP akan dipindahkan pertama kali.'
                    : 'Melacak waktu akses terakhir via register aging. Sangat efektif di dunia nyata.'}
                </p>
              </button>

              {/* Tab OPT */}
              <button
                onClick={() => {
                  setAlgorithm('OPT');
                  showToast('Algoritma Optimal (Oracle) diaktifkan');
                }}
                className={`p-3 text-left rounded-sm border transition-all flex flex-col justify-between ${
                  algorithm === 'OPT'
                    ? 'bg-[#1e1e24] border-[#10b981] text-[#f5efe6]'
                    : 'bg-[#101014] border-[#222228] text-[#dec0b9] hover:border-[#383742]'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs font-bold uppercase text-[#10b981]">OPTIMAL</span>
                  <span className="font-mono text-[9px] px-1 py-0.5 rounded bg-[#101014] border border-[#222228] text-[#10b981]">
                    Ideal Min.
                  </span>
                </div>
                <span className="font-headline text-sm font-semibold uppercase">
                  {isFestival ? 'Oracle Rundown Stage' : 'Belady Optimal (MIN)'}
                </span>
                <p className="font-body text-[11px] text-[#a68b85] mt-1 leading-snug">
                  {isFestival
                    ? 'Membaca rundown masa depan: eviksi tamu yang paling lama tidak datang lagi.'
                    : 'Batas teoretis performa terendah untuk Page Fault. Mengetahui masa depan.'}
                </p>
              </button>
            </div>
          </div>

          {/* Reference String & Preset Buttons */}
          <div className="flex flex-col gap-2.5 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="font-mono text-[11px] text-[#a68b85] uppercase tracking-wider font-semibold">
                {isFestival ? 'Rangkaian Kedatangan Tamu (Reference String)' : 'Page Reference String'}
              </label>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mono text-[10px] text-[#a68b85] uppercase">PRESETS:</span>
                <button
                  onClick={() => handleApplyPreset('belady')}
                  className="px-2 py-0.5 rounded bg-[#1a1a1f] hover:bg-[#25252e] border border-[#222228] font-mono text-[10px] text-[#cfa07e] transition-colors"
                >
                  Bélády Anomaly
                </button>
                <button
                  onClick={() => handleApplyPreset('locality')}
                  className="px-2 py-0.5 rounded bg-[#1a1a1f] hover:bg-[#25252e] border border-[#222228] font-mono text-[10px] text-[#10b981] transition-colors"
                >
                  Locality
                </button>
                <button
                  onClick={() => handleApplyPreset('random')}
                  className="px-2 py-0.5 rounded bg-[#1a1a1f] hover:bg-[#25252e] border border-[#222228] font-mono text-[10px] text-[#f47558] transition-colors"
                >
                  Random Stress
                </button>
                <button
                  onClick={() => handleApplyPreset('default')}
                  className="px-2 py-0.5 rounded bg-[#1a1a1f] hover:bg-[#25252e] border border-[#222228] font-mono text-[10px] text-[#dec0b9] transition-colors"
                >
                  Default
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-[#0d0d10] border border-[#222228] px-3 py-2 rounded-sm">
              <input
                type="text"
                value={inputString}
                onChange={e => setInputString(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleUpdateString()}
                placeholder="e.g. 7, 0, 1, 2, 0, 3, 0, 4, 2, 3..."
                className="bg-transparent font-mono text-xs sm:text-sm text-[#f5efe6] w-full focus:outline-none tracking-wide"
              />
              <button
                onClick={handleUpdateString}
                className="px-3 py-1 bg-[#1e1e24] border border-[#2d2d38] hover:border-[#f47558] text-[#f5efe6] font-mono text-xs rounded-sm uppercase tracking-wider transition-all shrink-0"
              >
                Update
              </button>
            </div>

            {/* Reference Guest Legend Bar */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 font-mono text-[11px] text-[#dec0b9]">
              <span className="text-[#a68b85] uppercase text-[10px] tracking-wider">
                {isFestival ? 'Katalog Tamu:' : 'Page Catalog:'}
              </span>
              {[7, 0, 1, 2, 3, 4].map(pid => {
                const info = getGuestInfo(pid);
                return (
                  <span key={pid} className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: info.color }}></span>
                    <span className="text-[#a68b85]">[{pid}]</span>
                    <span>{info.name}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right (4 Cols): Stepper Transport & Frame Capacity */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-5 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
          {/* Frame Capacity Selector */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-[#222228] pb-3">
              <div className="flex items-center gap-2">
                <Armchair size={18} className="text-[#cfa07e]" />
                <span className="font-headline text-base uppercase tracking-wider text-[#f5efe6] font-semibold">
                  {isFestival ? 'Kapasitas Slot VIP' : 'Page Frame Capacity'}
                </span>
              </div>
              <span className="font-mono text-xs text-[#cfa07e] font-bold">
                {frameCount} {isFestival ? 'Slot Sofa' : 'Frames'}
              </span>
            </div>

            <p className="font-body text-xs text-[#dec0b9] leading-relaxed">
              {isFestival
                ? 'Jumlah sofa VIP fisik yang tersedia di arena panggung utama Nocturne.'
                : 'Jumlah slot alokasi frame fisik di memori utama RAM sistem operasi.'}
            </p>

            <div className="grid grid-cols-4 gap-1.5 bg-[#0d0d10] border border-[#222228] p-1 rounded-sm">
              {[3, 4, 5, 6].map(num => (
                <button
                  key={num}
                  onClick={() => {
                    setFrameCount(num);
                    setCurrentStepIndex(0);
                    showToast(`Kapasitas diubah ke ${num} ${isFestival ? 'Slot VIP' : 'Frames'}`);
                  }}
                  className={`py-1.5 font-mono text-xs text-center rounded-sm transition-all font-bold ${
                    frameCount === num
                      ? 'bg-[#f47558] text-black shadow-sm'
                      : 'text-[#a68b85] hover:text-[#f5efe6] hover:bg-[#1a1a1f]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex flex-col gap-2.5 pt-2 bg-[#0d0d10] border border-[#222228] p-3.5 rounded-sm">
            <div className="flex items-center justify-between mb-1 font-mono text-[10px]">
              <span className="text-[#a68b85] uppercase tracking-wider">SIMULATION TRANSPORT</span>
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-[#10b981] animate-ping' : 'bg-[#cfa07e]'}`}></span>
                <span className="text-[#cfa07e] uppercase font-semibold">
                  {isPlaying ? 'RUNNING' : 'READY'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              <button
                onClick={handleReset}
                title="Reset ke Langkah Awal"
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
                title={isPlaying ? 'Jeda Simulasi' : 'Jalankan Otomatis'}
                className="flex flex-col items-center justify-center py-2 bg-[#f47558] hover:bg-[#ff8a6f] text-black border border-[#f47558] rounded-sm font-bold transition-all"
              >
                {isPlaying ? <Pause size={16} /> : <Play size={16} className="fill-current" />}
                <span className="font-mono text-[9px] uppercase mt-1">{isPlaying ? 'Pause' : 'Auto'}</span>
              </button>

              <button
                onClick={handleStepForward}
                disabled={currentStepIndex >= simulationResult.steps.length - 1}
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
                    onClick={() => setPlaySpeed(spd)}
                    className={`px-1.5 py-0.5 rounded-sm ${
                      playSpeed === spd
                        ? 'bg-[#f47558] text-black font-bold'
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

      {/* BELADY'S ANOMALY ALERT BANNER (If Active on current string) */}
      {beladyStatus.hasAnomaly ? (
        <div className="bg-[#2a1314] border border-[#e25c50]/70 p-4 sm:p-5 rounded-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 border border-[#e25c50]/60 bg-[#e25c50]/10 flex items-center justify-center shrink-0 rounded-sm text-[#e25c50]">
              <AlertOctagon size={22} />
            </div>
            <div>
              <div className="font-headline text-base uppercase tracking-wider font-bold text-[#ffdcd8] flex items-center gap-2">
                <span>ANOMALI BÉLÁDY TERDETEKSI PADA ALGORITMA FIFO</span>
                <span className="px-2 py-0.5 bg-[#e25c50] text-black font-mono text-[9px] tracking-widest uppercase font-bold rounded-sm">
                  NON-STACK HAZARD
                </span>
              </div>
              <p className="font-body text-xs sm:text-sm text-[#ffdcd8]/90 mt-1 leading-relaxed">
                {beladyStatus.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowBeladyDetails(!showBeladyDetails)}
              className="px-3.5 py-1.5 bg-[#e25c50] hover:bg-[#ff7b6f] text-black font-mono text-xs font-bold uppercase tracking-wider transition-all rounded-sm"
            >
              {showBeladyDetails ? 'Tutup Analisis' : 'Buka Analisis Anomali'}
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#141417] border border-[#222228] p-3.5 rounded-sm flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-[#dec0b9]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#10b981]"></span>
            <span>Status Bélády: <strong className="text-[#10b981]">MONOTONIK NORMAL</strong>. Deret saat ini tidak menunjukkan anomali penambahan frame.</span>
          </div>
          <button
            onClick={() => handleApplyPreset('belady')}
            className="px-2.5 py-1 bg-[#1b1b1d] border border-[#cfa07e]/40 hover:border-[#cfa07e] text-[#cfa07e] rounded-sm text-[11px] font-bold uppercase transition-colors shrink-0"
          >
            Muat Kasus Klasik Bélády (3 vs 4 Frame) →
          </button>
        </div>
      )}

      {/* 3. PHYSICAL VIP POD CARDS GRID */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Armchair size={20} className="text-[#cfa07e]" />
            <div>
              <h2 className="font-headline text-lg sm:text-xl text-[#f5efe6] uppercase tracking-wide font-bold">
                {isFestival ? 'Kondisi Fisik Sofa VIP (Hardware Pod Frames)' : 'Physical Page Frames Status'}
              </h2>
              <span className="font-body text-xs text-[#dec0b9]">
                Kondisi keterisian slot sofa fisik pada runtime{' '}
                <strong className="text-[#f5efe6] font-mono">Step {safeStepIndex + 1}</strong> (Tamu:{' '}
                <strong className="text-[#f47558] font-mono">Page {activeStep.page}</strong>)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 font-mono text-[11px]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#10b981]/30 border border-[#10b981]/60"></span>
              Page Hit (Tamu Langsung Duduk)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#f47558]/20 border border-[#f47558]/60"></span>
              Page Fault (Eviksi Sofa)
            </span>
          </div>
        </div>

        {/* Pod Cards Container */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            frameCount === 3
              ? 'lg:grid-cols-3'
              : frameCount === 4
              ? 'lg:grid-cols-4'
              : frameCount === 5
              ? 'lg:grid-cols-5'
              : 'lg:grid-cols-6'
          } gap-4`}
        >
          {activeStep.frames.map((pageId, frameIdx) => {
            const guest = getGuestInfo(pageId);
            const isTargetFrame = activeStep.targetFrameIndex === frameIdx;
            const isHitFrame = isTargetFrame && activeStep.isHit;
            const isFaultFrame = isTargetFrame && !activeStep.isHit;

            return (
              <div
                key={frameIdx}
                className={`flex flex-col justify-between p-4 rounded-sm border min-h-[175px] transition-all relative ${
                  isHitFrame
                    ? 'bg-[#0f1f18] border-[#10b981] shadow-lg shadow-[#10b981]/10'
                    : isFaultFrame
                    ? 'bg-[#211516] border-[#f47558] shadow-lg shadow-[#f47558]/10'
                    : 'bg-[#141417] border-[#222228]'
                }`}
              >
                {/* Header Pod */}
                <div className="flex items-center justify-between border-b border-[#222228] pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] text-[#a68b85] uppercase font-semibold">
                      FRAME_{frameIdx}
                    </span>
                    <span className="px-1.5 py-0.2 rounded font-mono text-[9px] tracking-wider text-[#cfa07e] border border-[#cfa07e]/30 bg-[#cfa07e]/10 uppercase">
                      {podLabels[frameIdx] || `POD ${frameIdx}`}
                    </span>
                  </div>

                  {isHitFrame ? (
                    <CheckCircle2 size={16} className="text-[#10b981]" />
                  ) : isFaultFrame ? (
                    <AlertTriangle size={16} className="text-[#f47558]" />
                  ) : pageId !== null ? (
                    <span className="w-2 h-2 rounded-full bg-[#10b981]/60"></span>
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-[#343440]"></span>
                  )}
                </div>

                {/* Occupant Info */}
                <div className="flex flex-col my-3">
                  <span className="font-mono text-[9px] text-[#a68b85] uppercase tracking-wider">
                    {isFestival ? 'Tamu Menempati Sofa' : 'Resident Page ID'}
                  </span>
                  {pageId !== null ? (
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="font-headline text-2xl sm:text-3xl font-bold text-[#f5efe6]">
                        Page {pageId}
                      </span>
                      <span className="font-mono text-xs font-semibold" style={{ color: guest.color }}>
                        {guest.name}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-2 mt-1 text-[#4a4955] font-mono text-base italic">
                      Slot Kosong
                    </div>
                  )}
                </div>

                {/* Footer Pod */}
                <div className="flex items-center justify-between pt-2 border-t border-[#222228] text-[10px] font-mono">
                  <span className="text-[#a68b85]">
                    Status:{' '}
                    {isHitFrame ? (
                      <strong className="text-[#10b981]">HIT (ACTIVE)</strong>
                    ) : isFaultFrame ? (
                      <strong className="text-[#f47558]">SWAPPED NOW</strong>
                    ) : pageId !== null ? (
                      <span className="text-[#dec0b9]">OCCUPIED</span>
                    ) : (
                      <span className="text-[#555]">VACANT</span>
                    )}
                  </span>

                  {pageId !== null && (
                    <span className="px-1.5 py-0.5 rounded bg-[#1b1b1d] border border-[#222228] text-[#cfa07e]">
                      {guest.tag}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. STEP-BY-STEP CHRONOLOGICAL MATRIX GRID */}
      <div className="flex flex-col gap-3 bg-[#141417] border border-[#222228] p-4 sm:p-6 rounded-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#222228] pb-3">
          <div className="flex items-center gap-2">
            <Table size={20} className="text-[#f47558]" />
            <div>
              <h2 className="font-headline text-base sm:text-lg uppercase tracking-wider text-[#f5efe6] font-bold">
                {isFestival
                  ? 'Matriks Kronologis Pengisian Sofa (Frame Allocation Grid)'
                  : 'Chronological Frame Allocation Grid Matrix'}
              </h2>
              <span className="font-mono text-xs text-[#dec0b9]">
                Lacak rekam jejak eviksi dari Step t1 sampai t{simulationResult.steps.length} (Klik kolom untuk melompat)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-[#0a0a0d] border border-[#222228] px-3 py-1 rounded-sm">
            <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider">STEP AKTIF:</span>
            <span className="font-mono text-xs text-[#f47558] font-bold">
              STEP {safeStepIndex + 1} (Ref: {activeStep.page})
            </span>
          </div>
        </div>

        {/* Responsive Matrix Table Container */}
        <div className="w-full overflow-x-auto pb-2 scrollbar-none">
          <table className="w-full text-center border-collapse select-none font-mono text-xs">
            <thead>
              {/* Timeline Header Row */}
              <tr className="bg-[#0a0a0d] text-[#a68b85] border-b border-[#222228]">
                <th className="py-2.5 px-3 text-left font-mono text-[#a68b85] sticky left-0 bg-[#0a0a0d] z-10 w-28 uppercase text-[10px]">
                  Timeline
                </th>
                {simulationResult.steps.map((st, idx) => {
                  const isCurrent = idx === safeStepIndex;
                  return (
                    <th
                      key={idx}
                      onClick={() => setCurrentStepIndex(idx)}
                      className={`py-2 px-2.5 cursor-pointer transition-colors text-[11px] font-mono ${
                        isCurrent
                          ? 'bg-[#f47558]/20 text-[#f47558] font-bold border-x border-t border-[#f47558]/40'
                          : 'text-[#a68b85] hover:text-[#f5efe6]'
                      }`}
                    >
                      {st.stepLabel} {isCurrent && '★'}
                    </th>
                  );
                })}
              </tr>

              {/* Reference Guest Row */}
              <tr className="bg-[#17171d] text-[#f5efe6] border-b border-[#222228]">
                <th className="py-2.5 px-3 text-left font-headline text-[11px] text-[#cfa07e] uppercase tracking-wider sticky left-0 bg-[#17171d] z-10">
                  {isFestival ? 'Tamu Datang' : 'Page Ref'}
                </th>
                {simulationResult.steps.map((st, idx) => {
                  const isCurrent = idx === safeStepIndex;
                  return (
                    <td
                      key={idx}
                      onClick={() => setCurrentStepIndex(idx)}
                      className={`py-2 px-2.5 cursor-pointer font-bold transition-all ${
                        isCurrent
                          ? 'bg-[#f47558] text-black font-extrabold border-x border-[#f47558]'
                          : 'text-[#f5efe6] hover:bg-[#222228]'
                      }`}
                    >
                      {st.page}
                    </td>
                  );
                })}
              </tr>
            </thead>

            {/* Frame Rows */}
            <tbody className="divide-y divide-[#1e1e24]">
              {Array.from({ length: frameCount }).map((_, fIdx) => (
                <tr key={fIdx} className="hover:bg-[#1a1a20]/40 transition-colors">
                  <td className="py-2.5 px-3 text-left font-mono text-[11px] text-[#a68b85] sticky left-0 bg-[#141417] z-10 uppercase">
                    {isFestival ? `Slot Sofa ${fIdx + 1}` : `Frame ${fIdx}`}
                  </td>

                  {simulationResult.steps.map((st, sIdx) => {
                    const isCurrent = sIdx === safeStepIndex;
                    const val = st.frames[fIdx];
                    const isTarget = st.targetFrameIndex === fIdx;
                    const isStepHit = st.isHit && isTarget;
                    const isStepFault = !st.isHit && isTarget;

                    let cellStyle = 'text-[#dec0b9]';
                    if (isStepHit) {
                      cellStyle = 'bg-[#10b981]/15 text-[#10b981] font-bold border border-[#10b981]/30';
                    } else if (isStepFault) {
                      cellStyle = 'bg-[#f47558]/20 text-[#f47558] font-bold border border-[#f47558]/30';
                    } else if (val === null) {
                      cellStyle = 'text-[#383742]';
                    }

                    return (
                      <td
                        key={sIdx}
                        onClick={() => setCurrentStepIndex(sIdx)}
                        className={`py-2 px-2.5 cursor-pointer transition-colors ${cellStyle} ${
                          isCurrent ? 'border-x border-[#f47558]/30' : ''
                        }`}
                      >
                        {val !== null ? val : '—'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>

            {/* Footer Row: Hit vs Fault */}
            <tfoot>
              <tr className="bg-[#0a0a0d] border-t border-[#222228]">
                <th className="py-2.5 px-3 text-left font-headline text-[10px] text-[#a68b85] uppercase tracking-wider sticky left-0 bg-[#0a0a0d] z-10">
                  {isFestival ? 'Hasil Alokasi' : 'Allocation Result'}
                </th>
                {simulationResult.steps.map((st, idx) => {
                  const isCurrent = idx === safeStepIndex;
                  return (
                    <td
                      key={idx}
                      onClick={() => setCurrentStepIndex(idx)}
                      className={`py-2 px-2 cursor-pointer ${
                        isCurrent ? 'bg-[#f47558]/20 border-x border-b border-[#f47558]/40' : ''
                      }`}
                    >
                      {st.isHit ? (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#10b981]/20 border border-[#10b981]/40 text-[#10b981]">
                          HIT
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#f47558]/20 border border-[#f47558]/40 text-[#f47558]">
                          FAULT
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Audit Decision Strip */}
        <div className="flex items-start sm:items-center gap-3 p-3 bg-[#0d0d10] border border-[#222228] rounded-sm">
          <Brain size={20} className="text-[#cfa07e] shrink-0 mt-0.5 sm:mt-0" />
          <div className="flex flex-col">
            <span className="font-headline text-xs sm:text-sm tracking-wide text-[#f5efe6] uppercase font-bold">
              Audit Keputusan Step {safeStepIndex + 1}:{' '}
              <span className={activeStep.isHit ? 'text-[#10b981]' : 'text-[#f47558]'}>
                {activeStep.isHit ? 'PAGE HIT (Akses Instan)' : 'PAGE FAULT (Eviksi & Penggantian)'}
              </span>
            </span>
            <span className="font-body text-xs text-[#dec0b9] mt-0.5">
              {activeStep.reason}
            </span>
          </div>
        </div>
      </div>

      {/* 5. METRIK KINERJA & KOMPARASI 3 ALGORITMA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (4 Cols): Active Run KPI Cards */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* Hits Card */}
          <div className="flex items-center justify-between p-4 bg-[#141417] border border-[#222228] rounded-sm">
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider">
                TOTAL PAGE HITS
              </span>
              <span className="font-headline text-4xl text-[#10b981] font-bold mt-1">
                {simulationResult.hits}
              </span>
              <span className="font-body text-[11px] text-[#dec0b9]">
                {isFestival ? 'Tamu langsung dapat duduk tanpa antre' : 'Page ditemukan di dalam frame memori'}
              </span>
            </div>
            <div className="w-11 h-11 rounded-sm border border-[#10b981]/30 bg-[#10b981]/10 flex items-center justify-center text-[#10b981]">
              <CheckCircle2 size={24} />
            </div>
          </div>

          {/* Faults Card */}
          <div className="flex items-center justify-between p-4 bg-[#141417] border border-[#222228] rounded-sm">
            <div className="flex flex-col">
              <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider">
                TOTAL PAGE FAULTS
              </span>
              <span className="font-headline text-4xl text-[#f47558] font-bold mt-1">
                {simulationResult.faults}
              </span>
              <span className="font-body text-[11px] text-[#dec0b9]">
                {isFestival ? 'Terjadi eviksi & penggantian slot sofa VIP' : 'Terjadi Page Fault exception & I/O swap'}
              </span>
            </div>
            <div className="w-11 h-11 rounded-sm border border-[#f47558]/30 bg-[#f47558]/10 flex items-center justify-center text-[#f47558]">
              <AlertTriangle size={24} />
            </div>
          </div>

          {/* Hit / Fault Meter Ratio */}
          <div className="flex flex-col gap-2 p-4 bg-[#141417] border border-[#222228] rounded-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-[#a68b85] uppercase tracking-wider">
                HIT EFFICIENCY RATIO
              </span>
              <span className="font-mono text-sm text-[#cfa07e] font-bold">
                {simulationResult.hitRate}%
              </span>
            </div>

            <div className="w-full h-2.5 rounded-none bg-[#222228] overflow-hidden flex border border-[#2d2d38]">
              <div
                className="bg-[#10b981] h-full transition-all duration-300"
                style={{ width: `${simulationResult.hitRate}%` }}
              ></div>
              <div
                className="bg-[#f47558] h-full transition-all duration-300"
                style={{ width: `${simulationResult.faultRate}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#dec0b9]">
              <span className="text-[#10b981]">Hits: {simulationResult.hitRate}%</span>
              <span className="text-[#f47558]">Faults: {simulationResult.faultRate}%</span>
            </div>
          </div>
        </div>

        {/* Right (8 Cols): Recharts Comparison & DAW VU Bars */}
        <div className="lg:col-span-8 flex flex-col justify-between gap-5 bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 border-b border-[#222228] pb-3">
            <div>
              <h3 className="font-headline text-base sm:text-lg uppercase tracking-wider text-[#f5efe6] font-bold">
                Komparasi Performa 3 Algoritma ({simulationResult.totalSteps} Antrean Tamu)
              </h3>
              <span className="font-body text-xs text-[#dec0b9]">
                Evaluasi perbandingan jumlah dan rasio Page Fault pada kapasitas {frameCount} Frame
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#f47558] px-2 py-0.5 bg-[#1a1a1f] border border-[#222228] rounded-sm uppercase font-semibold">
              {frameCount} Frames Allocated
            </span>
          </div>

          {/* Recharts BarChart Component */}
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonResult.chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#222228" vertical={false} />
                <XAxis
                  dataKey="algorithm"
                  stroke="#a68b85"
                  fontSize={11}
                  fontFamily="JetBrains Mono"
                  tickLine={false}
                />
                <YAxis
                  stroke="#a68b85"
                  fontSize={10}
                  fontFamily="JetBrains Mono"
                  tickLine={false}
                  domain={[0, 'dataMax + 2']}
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
                    name === 'faults' ? `${val} Faults` : `${val} Hits`,
                    name === 'faults' ? 'Page Fault' : 'Page Hit'
                  ]}
                />
                <Bar dataKey="faults" name="Page Faults" radius={[2, 2, 0, 0]}>
                  {comparisonResult.chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        entry.algorithm === 'OPT'
                          ? '#10b981'
                          : entry.algorithm === 'LRU'
                          ? '#f47558'
                          : '#6c6a7a'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Horizontal Comparison Strip Bars (DAW Style) */}
          <div className="flex flex-col gap-3 pt-2 border-t border-[#222228]">
            {/* FIFO Bar */}
            <div className="flex flex-col gap-1 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#f5efe6] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#6c6a7a]"></span>
                  FIFO (First-In, First-Out)
                </span>
                <span className="text-[#f47558] font-bold">
                  {comparisonResult.fifo.faults} Faults ({comparisonResult.fifo.faultRate}%)
                </span>
              </div>
              <div className="w-full bg-[#0d0d10] h-2 rounded-none overflow-hidden flex border border-[#222228]">
                <div
                  className="bg-[#6c6a7a] h-full"
                  style={{ width: `${comparisonResult.fifo.hitRate}%` }}
                ></div>
                <div
                  className="bg-[#f47558] h-full"
                  style={{ width: `${comparisonResult.fifo.faultRate}%` }}
                ></div>
              </div>
            </div>

            {/* LRU Bar */}
            <div className="flex flex-col gap-1 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#f5efe6] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#f47558]"></span>
                  LRU (Least Recently Used) {algorithm === 'LRU' && '[AKTIF]'}
                </span>
                <span className="text-[#cfa07e] font-bold">
                  {comparisonResult.lru.faults} Faults ({comparisonResult.lru.faultRate}%)
                </span>
              </div>
              <div className="w-full bg-[#0d0d10] h-2 rounded-none overflow-hidden flex border border-[#222228]">
                <div
                  className="bg-[#cfa07e] h-full"
                  style={{ width: `${comparisonResult.lru.hitRate}%` }}
                ></div>
                <div
                  className="bg-[#f47558]/80 h-full"
                  style={{ width: `${comparisonResult.lru.faultRate}%` }}
                ></div>
              </div>
            </div>

            {/* OPT Bar */}
            <div className="flex flex-col gap-1 font-mono text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#f5efe6] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#10b981]"></span>
                  Optimal (Oracle Bélády) ★ BEST
                </span>
                <span className="text-[#10b981] font-bold">
                  {comparisonResult.opt.faults} Faults ({comparisonResult.opt.faultRate}%)
                </span>
              </div>
              <div className="w-full bg-[#0d0d10] h-2 rounded-none overflow-hidden flex border border-[#222228]">
                <div
                  className="bg-[#10b981] h-full"
                  style={{ width: `${comparisonResult.opt.hitRate}%` }}
                ></div>
                <div
                  className="bg-[#f47558]/40 h-full"
                  style={{ width: `${comparisonResult.opt.faultRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 6. LABORATORIUM EKSPLORASI ANOMALI BÉLÁDY (MULTI-FRAME BENCHMARK) */}
      <div className="bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#222228] pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#f47558] animate-pulse"></span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#f47558] font-bold">
                EVALUASI MULTI-FRAME // 3, 4, 5, 6 SLOT SOFA
              </span>
            </div>
            <h3 className="font-headline text-xl text-[#f5efe6] uppercase tracking-wide font-bold">
              Laboratorium Eksplorasi Anomali Bélády
            </h3>
            <span className="font-body text-xs text-[#dec0b9]">
              Uji fenomena kontraintuitif di mana penambahan alokasi frame fisik pada FIFO justru meningkatkan frekuensi Page Fault
            </span>
          </div>

          <button
            onClick={() => handleApplyPreset('belady')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm bg-[#1b1b1d] border border-[#f47558]/50 hover:border-[#f47558] text-[#f47558] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-all"
          >
            <Sparkles size={14} />
            <span>Muat Dataset Klasik Bélády</span>
          </button>
        </div>

        {/* Multi-Frame Comparison Table & Recharts Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Table (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[#0d0d10] border border-[#222228] p-4 rounded-sm">
            <span className="font-mono text-xs uppercase text-[#a68b85] font-bold">
              Matriks Page Fault per Kapasitas Frame
            </span>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-[#141417] text-[#a68b85] border-b border-[#222228]">
                    <th className="py-2 px-2 text-left uppercase text-[10px]">Frame</th>
                    <th className="py-2 px-2 text-[#f47558] uppercase text-[10px]">FIFO</th>
                    <th className="py-2 px-2 text-[#cfa07e] uppercase text-[10px]">LRU</th>
                    <th className="py-2 px-2 text-[#10b981] uppercase text-[10px]">OPT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e1e24]">
                  {beladyStatus.frameComparison.map((item, idx) => {
                    const prevItem = idx > 0 ? beladyStatus.frameComparison[idx - 1] : null;
                    const isFifoAnomaly = prevItem && item.fifoFaults > prevItem.fifoFaults;

                    return (
                      <tr key={item.frameCount} className="hover:bg-[#181820] transition-colors">
                        <td className="py-2 px-2 text-left font-bold text-[#f5efe6]">
                          {item.frames}
                        </td>
                        <td
                          className={`py-2 px-2 font-bold ${
                            isFifoAnomaly
                              ? 'bg-[#e25c50]/20 text-[#e25c50] border border-[#e25c50]/50'
                              : 'text-[#f47558]'
                          }`}
                        >
                          {item.fifoFaults} {isFifoAnomaly && '▲'}
                        </td>
                        <td className="py-2 px-2 text-[#cfa07e]">{item.lruFaults}</td>
                        <td className="py-2 px-2 text-[#10b981] font-semibold">{item.optFaults}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-[#141417] border border-[#222228] rounded-sm font-mono text-[11px] text-[#dec0b9] space-y-1">
              <div className="flex items-center gap-1.5 text-[#f47558] font-bold uppercase text-[10px]">
                <Info size={14} />
                <span>Keterangan Status Anomali:</span>
              </div>
              <p className="text-[#a68b85] leading-relaxed text-[10px]">
                Simbol <strong className="text-[#e25c50]">▲</strong> menandakan Anomali Bélády aktif, di mana jumlah page fault naik meskipun kapasitas frame fisik bertambah.
              </p>
            </div>
          </div>

          {/* Recharts Multi-Frame Grouped Bar Chart (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-3 bg-[#0d0d10] border border-[#222228] p-4 rounded-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase text-[#a68b85] font-bold">
                Grafik Tren Page Fault vs Kapasitas Frame
              </span>
              <span className="font-mono text-[10px] text-[#dec0b9]">
                (Semakin rendah = semakin baik)
              </span>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={beladyStatus.frameComparison} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222228" vertical={false} />
                  <XAxis dataKey="frames" stroke="#a68b85" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} />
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
                  />
                  <Bar dataKey="fifoFaults" name="FIFO Faults" fill="#f47558" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="lruFaults" name="LRU Faults" fill="#cfa07e" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="optFaults" name="OPT Faults" fill="#10b981" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Teorema Stack Algorithm Callout */}
            <div className="p-3 bg-[#141417] border border-[#222228] rounded-sm font-mono text-[11px] text-[#dec0b9] leading-relaxed">
              <span className="text-[#cfa07e] font-bold block mb-1 uppercase text-[10px]">
                Teori Sistem Operasi: Mengapa LRU & OPT Kebal Anomali Bélády?
              </span>
              Algoritma LRU dan OPT tergolong <em>Stack Algorithm</em> yang memiliki sifat inklusi (<em>Inclusion Property</em>): himpunan halaman di memori untuk n frame selalu merupakan subset dari himpunan halaman untuk n+1 frame (B(t, n) ⊆ B(t, n+1)). FIFO tidak memiliki sifat ini sehingga halaman yang dibutuhkan dapat tergusur lebih awal saat frame ditambah.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

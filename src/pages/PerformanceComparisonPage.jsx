//Halaman perbandingan performa algoritma CPU, memori, dan disk.

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { compareAllAlgorithms } from '../algorithms/cpuScheduling';
import { comparePageReplacement, PRESET_REFERENCE_STRINGS } from '../algorithms/pageReplacement';
import { compareAllDiskAlgorithms, PRESET_DISK_SCENARIOS } from '../algorithms/diskScheduling';
import {
  BarChart3,
  Cpu,
  Truck,
  ArrowRight,
  ArrowLeft,
  Download,
  Armchair
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell
} from 'recharts';

// -----------------------------------------------------------------------------
// Dataset preset untuk benchmark CPU.
// Setiap proses (penampil festival) punya:
//   id          : kode proses
//   name        : nama penampil (analogi proses pada tema festival)
//   arrivalTime : waktu kedatangan proses
//   burstTime   : lama waktu CPU yang dibutuhkan
//   priority    : prioritas proses (dipakai algoritma Priority)
// -----------------------------------------------------------------------------

const CPU_PRESETS = {
    lineup6: [
    { id: 'P1', name: 'Band A', arrivalTime: 0, burstTime: 8, priority: 3 },
    { id: 'P2', name: 'Band B', arrivalTime: 1, burstTime: 4, priority: 1 },
    { id: 'P3', name: 'Band C', arrivalTime: 2, burstTime: 9, priority: 4 },
    { id: 'P4', name: 'Band D', arrivalTime: 3, burstTime: 5, priority: 2 },
    { id: 'P5', name: 'Band E', arrivalTime: 4, burstTime: 2, priority: 4 },
    { id: 'P6', name: 'Band F', arrivalTime: 5, burstTime: 6, priority: 3 },
  ],
  // Skenario standar: 5 penampil dengan waktu datang bertahap
  default: [
    { id: 'P1', name: 'Sheila On 7', arrivalTime: 0, burstTime: 6, priority: 2 },
    { id: 'P2', name: 'NOAH', arrivalTime: 2, burstTime: 4, priority: 3 },
    { id: 'P3', name: 'Dewa 19', arrivalTime: 4, burstTime: 8, priority: 1 },
    { id: 'P4', name: 'Hindia', arrivalTime: 6, burstTime: 3, priority: 4 },
    { id: 'P5', name: 'Reality Club', arrivalTime: 8, burstTime: 5, priority: 2 },
  ],
  // Skenario padat: proses datang berdekatan (rush hour)
  rush: [
    { id: 'P1', name: 'Sheila On 7', arrivalTime: 0, burstTime: 6, priority: 2 },
    { id: 'P2', name: 'NOAH', arrivalTime: 1, burstTime: 4, priority: 1 },
    { id: 'P3', name: 'Dewa 19', arrivalTime: 2, burstTime: 7, priority: 3 },
    { id: 'P4', name: 'Hindia', arrivalTime: 3, burstTime: 3, priority: 2 },
    { id: 'P5', name: 'Reality Club', arrivalTime: 4, burstTime: 2, priority: 1 },
  ],
   // Skenario Convoy Effect: proses sangat panjang datang pertama,
  // sehingga proses pendek di belakangnya menunggu lama
  convoy: [
    { id: 'P1', name: 'Mega Giant Band', arrivalTime: 0, burstTime: 18, priority: 3 },
    { id: 'P2', name: 'Pocket Indie Trio', arrivalTime: 1, burstTime: 2, priority: 2 },
    { id: 'P3', name: 'Quick Solo Beat', arrivalTime: 2, burstTime: 2, priority: 1 },
    { id: 'P4', name: 'Micro Synth Act', arrivalTime: 3, burstTime: 3, priority: 4 },
  ]
};

export default function PerformanceComparisonPage() {
  const { isFestival, labels, showToast } = useAppContext();

  // active module tab: 'all' | 'cpu' | 'memory' | 'disk'
  const [activeModule, setActiveModule] = useState('all');

  // CPU Benchmark State
  const [cpuPresetKey, setCpuPresetKey] = useState('default');
  const [cpuQuantum, setCpuQuantum] = useState(2);

  // hitung ulang cuma kalau preset atau quantum berubah
  const cpuComparisonData = useMemo(() => {
    return compareAllAlgorithms(CPU_PRESETS[cpuPresetKey] || CPU_PRESETS.default, cpuQuantum);
  }, [cpuPresetKey, cpuQuantum]);

  // memory Benchmark State
  const [memPresetKey, setMemPresetKey] = useState('default');
  const [memFrameCount, setMemFrameCount] = useState(4);
  const memComparisonData = useMemo(() => {
    const deretReferensi = PRESET_REFERENCE_STRINGS[memPresetKey] || PRESET_REFERENCE_STRINGS.default;
    return comparePageReplacement(deretReferensi, memFrameCount);
  }, [memPresetKey, memFrameCount]);

  // disk Benchmark State
  const [diskPresetKey, setDiskPresetKey] = useState('default');
  const diskComparisonData = useMemo(() => {
    const skenario = PRESET_DISK_SCENARIOS[diskPresetKey] || PRESET_DISK_SCENARIOS.default;
    return compareAllDiskAlgorithms(skenario.requests, skenario.initialHead, skenario.direction, skenario.maxTrack);
  }, [diskPresetKey]);

  // export full benchmark summary JSON
  const handleExportBenchmarkJSON = () => {
    const payload = {
      title: 'FestivalOS Performance Benchmark Report',
      exportedAt: new Date().toISOString(),
      mode: isFestival ? 'festival' : 'os',
      cpuBenchmark: {
        preset: cpuPresetKey,
        quantum: cpuQuantum,
        results: cpuComparisonData
      },
      memoryBenchmark: {
        preset: memPresetKey,
        frameCount: memFrameCount,
        results: memComparisonData.chartData
      },
      diskBenchmark: {
        preset: diskPresetKey,
        results: diskComparisonData
      }
    };

    const dataUrl = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const linkUnduh = document.createElement('a');
    linkUnduh.href = dataUrl;
    linkUnduh.download = `festivalos-benchmark-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(linkUnduh);
    linkUnduh.click();
    linkUnduh.remove();
    showToast('Laporan komparasi performa berhasil di-export ke JSON');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* 1. TOP HEADER & METADATA BAR */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 hairline-b">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-sm bg-[#1b1b1d] border border-[#f47558]/40 text-[#f47558] font-mono text-[10px] uppercase tracking-widest font-bold">
              BENCHMARK MATRIX // MULTI-MODULE EVALUATION
            </span>
            <span className="text-[#363230] font-mono text-xs">/</span>
            <span className="font-mono text-xs text-[#cfa07e] uppercase tracking-wider font-semibold">
              {isFestival ? 'KOMPARASI PERFORMA LOGISTIK PANGGUNG' : 'ALGORITHM PERFORMANCE BENCHMARK'}
            </span>
          </div>

          <h1 className="font-headline text-3xl sm:text-4xl text-[#f5efe6] uppercase tracking-wide font-bold">
            {labels.benchmark}
          </h1>

          <p className="font-body text-xs sm:text-sm text-[#dec0b9] max-w-3xl leading-relaxed">
            Evaluasi komparatif performa algoritma Sistem Operasi pada dataset terstandar. Bandingkan efisiensi waktu tunggu CPU, rasio page fault memori fisik, serta jarak tempuh head disk scheduling dalam satu dasbor analitik ringkas.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
        {/* Tombol unduh laporan benchmark (memanggil handleExportBenchmarkJSON) */}
          <button
            onClick={handleExportBenchmarkJSON}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#f47558] text-[#f47558] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-colors"
            title="Download seluruh hasil komparasi sebagai file JSON"
          >
            <Download size={14} />
            <span>Export Benchmark</span>
          </button>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#cfa07e] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-xs uppercase tracking-wider transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Command Center</span>
          </Link>
        </div>
      </div>

      {/* 2. MODULE NAVIGATION TABS */}
      <div className="bg-[#141417] border border-[#222228] p-3 rounded-sm flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[#a68b85] uppercase text-[10px] mr-1">Fokus Modul:</span>
          {[
            { key: 'all', label: 'Semua Modul', icon: BarChart3 },
            { key: 'cpu', label: isFestival ? 'Panggung Utama (CPU)' : 'CPU Scheduling', icon: Cpu },
            { key: 'memory', label: isFestival ? 'Area VIP (Memori)' : 'Memory Paging', icon: Armchair },
            { key: 'disk', label: isFestival ? 'Logistik (Disk)' : 'Disk Scheduling', icon: Truck },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeModule === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveModule(tab.key)}
                aria-pressed={isActive}
                className={`px-3 py-1.5 rounded-sm uppercase tracking-wider font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#f47558] text-black font-bold'
                    : 'bg-[#1b1b1d] text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#22222a]'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[#dec0b9] text-[11px] hidden md:inline">
          Dataset Aktif Terisolasi &amp; Terkalibrasi
        </span>
      </div>

      {/* 3. SECTION CPU SCHEDULING BENCHMARK */}
      {(activeModule === 'all' || activeModule === 'cpu') && (
        <div className="bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#222228] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-[#1a1a1f] border border-[#2d2d38] text-[#f47558] flex items-center justify-center">
                <Cpu size={20} />
              </div>
              <div>
                <h2 className="font-headline text-lg sm:text-xl uppercase tracking-wider text-[#f5efe6] font-bold">
                  1. Komparasi Algoritma Penjadwalan CPU
                </h2>
                <span className="font-body text-xs text-[#dec0b9]">
                  Evaluasi AWT (Average Waiting Time) &amp; ATAT (Average Turnaround Time) pada 6 mekanisme
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
              <div className="flex items-center gap-1 bg-[#0d0d10] border border-[#222228] px-2.5 py-1 rounded-sm">
                <span className="text-[#a68b85] text-[10px]">PRESET:</span>
                <select
                  value={cpuPresetKey}
                  onChange={e => setCpuPresetKey(e.target.value)}
                  className="bg-transparent text-[#f5efe6] focus:outline-none font-bold"
                >
                  <option value="default" className="bg-[#141417]">Standar Festival (5 Penampil)</option>
                  <option value="rush" className="bg-[#141417]">Rush Hour (Padat)</option>
                  <option value="convoy" className="bg-[#141417]">Convoy Effect (Heavy 1st)</option>
                  <option value="lineup6" className="bg-[#141417]">Lineup 6 Band (Laporan)</option>
                </select>
              </div>

              <div className="flex items-center gap-1 bg-[#0d0d10] border border-[#222228] px-2.5 py-1 rounded-sm">
                <span className="text-[#a68b85] text-[10px]">Q:</span>
                <select
                  value={cpuQuantum}
                  onChange={e => setCpuQuantum(Number(e.target.value))}
                  className="bg-transparent text-[#f47558] focus:outline-none font-bold"
                >
                  {[1, 2, 3, 4, 5].map(q => (
                    <option key={q} value={q} className="bg-[#141417]">{q}s</option>
                  ))}
                </select>
              </div>

              <Link
                to="/cpu-scheduler"
                className="px-2.5 py-1 bg-[#1b1b1d] border border-[#f47558]/40 hover:border-[#f47558] text-[#f47558] rounded-sm font-semibold transition-colors flex items-center gap-1"
              >
                <span>Buka Lab CPU</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>

          {/* Chart & Table Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-3 bg-[#0d0d10] border border-[#222228] p-4 rounded-sm">
              <span className="font-mono text-xs uppercase text-[#a68b85] font-bold">
                Grafik Perbandingan AWT vs ATAT (Semakin rendah = semakin baik)
              </span>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={cpuComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222228" vertical={false} />
                    <XAxis dataKey="name" stroke="#a68b85" fontSize={10} fontFamily="JetBrains Mono" tickLine={false} />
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
                      formatter={(val, name) => [`${val}s`, name]}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'JetBrains Mono' }} />
                    <Bar dataKey="awt" name="Avg Waiting (AWT)" fill="#f47558" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="atat" name="Avg Turnaround (ATAT)" fill="#cfa07e" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Table (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3 bg-[#0d0d10] border border-[#222228] p-4 rounded-sm overflow-x-auto">
              <span className="font-mono text-xs uppercase text-[#a68b85] font-bold">
                Tabel Metrik Kuantitatif CPU
              </span>

              <table className="w-full text-center border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-[#141417] text-[#a68b85] border-b border-[#222228]">
                    <th className="py-2 px-2 text-left uppercase text-[10px]">Algoritma</th>
                    <th className="py-2 px-2 text-[#f47558] uppercase text-[10px]">AWT</th>
                    <th className="py-2 px-2 text-[#cfa07e] uppercase text-[10px]">ATAT</th>
                    <th className="py-2 px-2 text-[#10b981] uppercase text-[10px]">Context</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e1e24]">
                  {cpuComparisonData.map(item => (
                    <tr key={item.key} className="hover:bg-[#181820] transition-colors">
                      <td className="py-2 px-2 text-left font-bold text-[#f5efe6]">
                        {item.name}
                      </td>
                      <td className="py-2 px-2 font-bold text-[#f47558]">{item.awt}s</td>
                      <td className="py-2 px-2 text-[#cfa07e]">{item.atat}s</td>
                      <td className="py-2 px-2 text-[#10b981]">{item.contextSwitches}x</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="p-2.5 bg-[#141417] border border-[#222228] rounded-sm font-mono text-[10px] text-[#dec0b9] leading-relaxed">
                <span className="text-[#f47558] font-bold uppercase block mb-0.5">Analisis Teoretis CPU:</span>
                SRTF (Shortest Remaining Time First) secara matematis memberikan nilai AWT terendah untuk proses non-zero arrival, namun memiliki *context switches* lebih tinggi dibandingkan FCFS.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. SECTION MEMORY PAGING BENCHMARK */}
      {(activeModule === 'all' || activeModule === 'memory') && (
        <div className="bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#222228] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-[#1a1a1f] border border-[#2d2d38] text-[#cfa07e] flex items-center justify-center">
                <Armchair size={20} />
              </div>
              <div>
                <h2 className="font-headline text-lg sm:text-xl uppercase tracking-wider text-[#f5efe6] font-bold">
                  2. Komparasi Algoritma Page Replacement
                </h2>
                <span className="font-body text-xs text-[#dec0b9]">
                  Evaluasi Page Faults, Hit Ratio (%), dan resistansi terhadap Anomali Bélády
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
              <div className="flex items-center gap-1 bg-[#0d0d10] border border-[#222228] px-2.5 py-1 rounded-sm">
                <span className="text-[#a68b85] text-[10px]">DERET:</span>
                <select
                  value={memPresetKey}
                  onChange={e => setMemPresetKey(e.target.value)}
                  className="bg-transparent text-[#f5efe6] focus:outline-none font-bold"
                >
                  <option value="default" className="bg-[#141417]">Standar Festival (20 Step)</option>
                  <option value="belady" className="bg-[#141417]">Bélády Anomaly (12 Step)</option>
                  <option value="locality" className="bg-[#141417]">Locality (Tamu Berulang)</option>
                </select>
              </div>

              <div className="flex items-center gap-1 bg-[#0d0d10] border border-[#222228] px-2.5 py-1 rounded-sm">
                <span className="text-[#a68b85] text-[10px]">FRAME:</span>
                <select
                  value={memFrameCount}
                  onChange={e => setMemFrameCount(Number(e.target.value))}
                  className="bg-transparent text-[#cfa07e] focus:outline-none font-bold"
                >
                  {[3, 4, 5, 6].map(f => (
                    <option key={f} value={f} className="bg-[#141417]">{f} Slot</option>
                  ))}
                </select>
              </div>

              <Link
                to="/memory-paging"
                className="px-2.5 py-1 bg-[#1b1b1d] border border-[#cfa07e]/40 hover:border-[#cfa07e] text-[#cfa07e] rounded-sm font-semibold transition-colors flex items-center gap-1"
              >
                <span>Buka Lab Memori</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-3 bg-[#0d0d10] border border-[#222228] p-4 rounded-sm">
              <span className="font-mono text-xs uppercase text-[#a68b85] font-bold">
                Grafik Total Page Fault ({memFrameCount} Frame Sofa)
              </span>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={memComparisonData.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                      formatter={(val, name) => [`${val} Faults`, name]}
                    />
                    <Bar dataKey="faults" name="Page Faults" radius={[2, 2, 0, 0]}>
                      {/* Warna batang: OPT = hijau, LRU = krem, lainnya = oranye */}
                      {memComparisonData.chartData.map(entry => (
                        <Cell
                          key={entry.algorithm}
                          fill={entry.algorithm === 'OPT' ? '#10b981' : entry.algorithm === 'LRU' ? '#cfa07e' : '#f47558'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Table (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3 bg-[#0d0d10] border border-[#222228] p-4 rounded-sm overflow-x-auto">
              <span className="font-mono text-xs uppercase text-[#a68b85] font-bold">
                Tabel Rasio Hit vs Fault
              </span>

              <table className="w-full text-center border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-[#141417] text-[#a68b85] border-b border-[#222228]">
                    <th className="py-2 px-2 text-left uppercase text-[10px]">Algoritma</th>
                    <th className="py-2 px-2 text-[#10b981] uppercase text-[10px]">Hits</th>
                    <th className="py-2 px-2 text-[#f47558] uppercase text-[10px]">Faults</th>
                    <th className="py-2 px-2 text-[#cfa07e] uppercase text-[10px]">Hit %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e1e24]">
                  {memComparisonData.chartData.map(item => (
                    <tr key={item.algorithm} className="hover:bg-[#181820] transition-colors">
                      <td className="py-2 px-2 text-left font-bold text-[#f5efe6]">
                        {item.algorithm}
                      </td>
                      <td className="py-2 px-2 text-[#10b981] font-semibold">{item.hits}</td>
                      <td className="py-2 px-2 text-[#f47558] font-bold">{item.faults}</td>
                      <td className="py-2 px-2 text-[#cfa07e]">{item.hitRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="p-2.5 bg-[#141417] border border-[#222228] rounded-sm font-mono text-[10px] text-[#dec0b9] leading-relaxed">
                <span className="text-[#cfa07e] font-bold uppercase block mb-0.5">Analisis Teoretis Memori:</span>
                Optimal (OPT) selalu memproduksi jumlah page fault paling minimal sebagai tolok ukur batas bawah. LRU mendekati performa OPT dengan memanfaatkan prinsip <em>locality of reference</em>.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. SECTION DISK SCHEDULING BENCHMARK */}
      {(activeModule === 'all' || activeModule === 'disk') && (
        <div className="bg-[#141417] border border-[#222228] p-5 sm:p-6 rounded-sm space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#222228] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-[#1a1a1f] border border-[#2d2d38] text-[#10b981] flex items-center justify-center">
                <Truck size={20} />
              </div>
              <div>
                <h2 className="font-headline text-lg sm:text-xl uppercase tracking-wider text-[#f5efe6] font-bold">
                  3. Komparasi Algoritma Disk Scheduling
                </h2>
                <span className="font-body text-xs text-[#dec0b9]">
                  Evaluasi Total Seek Distance (Track) dan rata-rata pergerakan arm crane
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
              <div className="flex items-center gap-1 bg-[#0d0d10] border border-[#222228] px-2.5 py-1 rounded-sm">
                <span className="text-[#a68b85] text-[10px]">RUTE:</span>
                <select
                  value={diskPresetKey}
                  onChange={e => setDiskPresetKey(e.target.value)}
                  className="bg-transparent text-[#f5efe6] focus:outline-none font-bold"
                >
                  <option value="default" className="bg-[#141417]">Standar Festival</option>
                  <option value="swing" className="bg-[#141417]">Extreme Swing (Ujung ke Ujung)</option>
                  <option value="clustered" className="bg-[#141417]">Clustered Area</option>
                  <option value="elevator" className="bg-[#141417]">Silberschatz Elevator</option>
                </select>
              </div>

              <Link
                to="/disk-scheduler"
                className="px-2.5 py-1 bg-[#1b1b1d] border border-[#10b981]/40 hover:border-[#10b981] text-[#10b981] rounded-sm font-semibold transition-colors flex items-center gap-1"
              >
                <span>Buka Lab Disk</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Chart (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-3 bg-[#0d0d10] border border-[#222228] p-4 rounded-sm">
              <span className="font-mono text-xs uppercase text-[#a68b85] font-bold">
                Grafik Total Jarak Tempuh Arm (Total Seek Distance)
              </span>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={diskComparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                      {diskComparisonData.map(entry => (
                        <Cell
                          key={entry.algorithm}
                          fill={entry.algorithm === 'LOOK' ? '#10b981' : entry.algorithm === 'SCAN' ? '#cfa07e' : entry.algorithm === 'SSTF' ? '#f47558' : '#6c6a7a'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Table (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-3 bg-[#0d0d10] border border-[#222228] p-4 rounded-sm overflow-x-auto">
              <span className="font-mono text-xs uppercase text-[#a68b85] font-bold">
                Tabel Efisiensi Navigasi Disk
              </span>

              <table className="w-full text-center border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-[#141417] text-[#a68b85] border-b border-[#222228]">
                    <th className="py-2 px-2 text-left uppercase text-[10px]">Algoritma</th>
                    <th className="py-2 px-2 text-[#cfa07e] uppercase text-[10px]">Total Seek</th>
                    <th className="py-2 px-2 text-[#10b981] uppercase text-[10px]">Rata-rata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e1e24]">
                  {diskComparisonData.map(item => (
                    <tr key={item.algorithm} className="hover:bg-[#181820] transition-colors">
                      <td className="py-2 px-2 text-left font-bold text-[#f5efe6]">
                        {item.algorithm}
                      </td>
                      <td className="py-2 px-2 font-bold text-[#cfa07e]">{item.totalSeek} Track</td>
                      <td className="py-2 px-2 text-[#10b981]">{item.avgSeek} Track/Req</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="p-2.5 bg-[#141417] border border-[#222228] rounded-sm font-mono text-[10px] text-[#dec0b9] leading-relaxed">
                <span className="text-[#10b981] font-bold uppercase block mb-0.5">Analisis Teoretis Disk:</span>
                Algoritma LOOK lebih efisien dibanding SCAN karena arm membalik segera setelah melayani permintaan terjauh di arah aktif, tanpa membuang waktu tempuh menuju track 0 atau 199.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

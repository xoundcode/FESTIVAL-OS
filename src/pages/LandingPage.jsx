import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  Play, 
  ArrowRight, 
  ChevronDown, 
  Music, 
  Binary, 
  ChevronRight
} from 'lucide-react';

export default function LandingPage() {
  const { toggleMode, isFestival, labels } = useAppContext();

  return (
    <div className="min-h-screen bg-[#0e0e10] text-[#f5efe6] selection:bg-[#f47558] selection:text-[#0e0e10] flex flex-col justify-between overflow-x-hidden">
      {/* Background Ambience Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#f47558]/8 blur-[140px] rounded-full"></div>
        <div className="absolute top-[35%] left-0 w-[500px] h-[350px] bg-[#cfa07e]/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[20%] right-0 w-[600px] h-[400px] bg-[#f47558]/6 blur-[150px] rounded-full"></div>
      </div>

      {/* BEGIN: Header / Navigation Bar */}
      <header className="sticky top-0 z-50 bg-[#0e0e10]/90 backdrop-blur-md hairline-b relative">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Brand Logo & Title */}
          <Link to="/" className="flex items-center space-x-3 group">
            <img 
              src="/logo.png" 
              alt="FestivalOS Minimal Logo" 
              className="w-9 h-9 rounded-lg border border-[#272832] group-hover:border-[#f47558] group-hover:scale-105 transition-all object-cover shrink-0 shadow-sm"
            />
            <div className="flex flex-col">
              <span className="headline-festival font-bold text-lg text-[#f5efe6] tracking-widest group-hover:text-[#f47558] transition-colors">
                FESTIVAL&nbsp;OS
              </span>
              <span className="font-mono text-[9px] tracking-superwide text-[#cfa07e] uppercase">
                Academic Simulator v4.19
              </span>
            </div>
          </Link>

          {/* Center Editorial Navigation Links */}
          <nav className="hidden lg:flex items-center justify-center gap-3 xl:gap-5 text-[11px] xl:text-xs font-mono tracking-[0.12em] xl:tracking-widest uppercase text-[#a68b85]">
            <a href="#analogi" className="whitespace-nowrap hover:text-[#f47558] transition-colors">
              Konsep &amp; Analogi
            </a>
            <a href="#modul" className="whitespace-nowrap hover:text-[#f47558] transition-colors">
              4 Modul Inti
            </a>
            <a href="#skenario" className="whitespace-nowrap hover:text-[#f47558] transition-colors">
              Demo Skenario
            </a>
            <Link to="/benchmark" className="whitespace-nowrap hover:text-[#f47558] transition-colors">
              Benchmark
            </Link>
            <Link to="/learning-hub" className="whitespace-nowrap hover:text-[#f47558] transition-colors">
              Materi &amp; Teori
            </Link>
            <Link to="/simulation-history" className="whitespace-nowrap hover:text-[#f47558] transition-colors">
              Riwayat
            </Link>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Dual Mode Toggle */}
            <button
              onClick={toggleMode}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-sm font-mono text-xs uppercase tracking-wider border transition-all ${
                isFestival 
                  ? 'bg-[#1b1b1d] border-[#f47558]/50 text-[#f47558] hover:bg-[#f47558]/10' 
                  : 'bg-[#1b1b1d] border-[#cfa07e]/50 text-[#cfa07e] hover:bg-[#cfa07e]/10'
              }`}
              title="Ganti Mode Analogi Festival / Mode Teknis OS"
            >
              {isFestival ? <Music size={13} /> : <Binary size={13} />}
              <span className="hidden sm:inline font-semibold">{labels.mode_label}</span>
            </button>

            {/* Launch Console CTA */}
            <Link
              to="/dashboard"
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-full bg-[#f47558] hover:bg-[#ff8162] text-[#0e0e10] font-mono font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-lg shadow-[#f47558]/20 group"
            >
              <span>Buka Arena Konsol</span>
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </header>
      {/* END: Header */}

      <main className="flex-grow relative z-10">
        {/* BEGIN: Hero Section */}
        <section className="relative pt-20 pb-20 overflow-hidden bg-stage-grid hairline-b">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            {/* Pill Badge */}
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#1b1b1d] border border-[#272832] text-[#cfa07e] text-[11px] font-mono tracking-widest uppercase mb-8 shadow-inner">
              <span className="inline-block w-2 h-2 rounded-full bg-[#f47558] animate-pulse"></span>
              <span>Mini OS Simulator Terpadu • Mata Kuliah Sistem Operasi</span>
            </div>

            {/* Main Poster Grand Title */}
            <h1 className="headline-festival text-4xl sm:text-6xl md:text-7xl font-black text-[#f5efe6] uppercase tracking-widest mb-4 leading-none">
              FESTIVAL OS
            </h1>

            <p className="font-mono text-xs sm:text-sm tracking-superwide text-[#e8a87c] uppercase mb-8 font-medium">
              Bagaimana Sebuah Konser Mengungkap Cara Kerja Sistem Operasi
            </p>

            {/* Curated Synopsis Paragraph */}
            <p className="max-w-2xl mx-auto text-base sm:text-lg text-[#dec0b9] font-light leading-relaxed mb-10">
              Jembatan interaktif antara teori abstrak ilmu komputer dan orkestrasi panggung musik kelas dunia. 
              Pelajari <strong className="text-[#f5efe6] font-medium">{isFestival ? 'Penjadwalan Panggung (CPU)' : 'CPU Scheduling'}</strong>, alokasi memori fisik <strong className="text-[#f5efe6] font-medium">{isFestival ? 'VIP Lounge Paging' : 'Virtual Memory Frames'}</strong>, 
              dan mitigasi <strong className="text-[#f5efe6] font-medium">{isFestival ? 'Deadlock Kru Panggung' : 'Concurrency & Mutex Deadlock'}</strong> secara deterministik dan real-time.
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link
                to="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-3 px-8 py-4 rounded-full bg-[#f47558] text-[#0e0e10] font-mono font-bold text-sm tracking-wider uppercase hover:bg-[#ff8162] transition-all transform hover:-translate-y-0.5 shadow-xl shadow-[#f47558]/25"
              >
                <Play size={16} fill="currentColor" />
                <span>Mulai Eksplorasi Konsol (Launch OS)</span>
              </Link>

              <a
                href="#analogi"
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-4 rounded-full bg-[#1b1b1d] border border-[#272832] text-[#f5efe6] font-mono text-sm tracking-wider uppercase hover:border-[#cfa07e] hover:text-[#cfa07e] transition-all"
              >
                <span>Jelajahi 3 Modul Pembelajaran</span>
                <ChevronDown size={16} />
              </a>
            </div>

            {/* Telemetry Counter Metrics Grid */}
            <div className="pt-8 hairline-t grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
              <div className="p-4 bg-[#1b1b1d]/70 border border-[#272832] rounded-sm">
                <div className="font-mono text-2xl font-bold text-[#f47558]">05</div>
                <div className="font-mono text-[10px] tracking-widest text-[#a68b85] uppercase mt-1">
                  Algoritma CPU Panggung
                </div>
                <div className="text-[11px] text-[#dec0b9] font-mono mt-0.5">
                  FCFS, SJF, SRTF, Priority, RR
                </div>
              </div>

              <div className="p-4 bg-[#1b1b1d]/70 border border-[#272832] rounded-sm">
                <div className="font-mono text-2xl font-bold text-[#e8a87c]">03</div>
                <div className="font-mono text-[10px] tracking-widest text-[#a68b85] uppercase mt-1">
                  Page Replacement Paging
                </div>
                <div className="text-[11px] text-[#dec0b9] font-mono mt-0.5">
                  FIFO, LRU, Optimal (Bélády)
                </div>
              </div>

              <div className="p-4 bg-[#1b1b1d]/70 border border-[#272832] rounded-sm">
                <div className="font-mono text-2xl font-bold text-[#f5efe6]">02</div>
                <div className="font-mono text-[10px] tracking-widest text-[#a68b85] uppercase mt-1">
                  Analisis Deadlock Kru
                </div>
                <div className="text-[11px] text-[#dec0b9] font-mono mt-0.5">
                  Banker's Alg. &amp; RAG Matrix
                </div>
              </div>

              <div className="p-4 bg-[#1b1b1d]/70 border border-[#272832] rounded-sm">
                <div className="font-mono text-2xl font-bold text-[#cfa07e]">100%</div>
                <div className="font-mono text-[10px] tracking-widest text-[#a68b85] uppercase mt-1">
                  Deterministik &amp; Visual
                </div>
                <div className="text-[11px] text-[#dec0b9] font-mono mt-0.5">
                  Live Gantt &amp; Telemetri Bus
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* END: Hero Section */}

        {/* BEGIN: Analogy Mapping Section */}
        <section className="py-24 bg-[#0e0e10] hairline-b" id="analogi">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 hairline-b pb-8">
              <div>
                <span className="font-mono text-xs uppercase tracking-megawide text-[#f47558] block mb-2 font-bold">
                  Architectural Metaphor
                </span>
                <h2 className="headline-festival text-3xl sm:text-4xl text-[#f5efe6] uppercase font-bold tracking-wider">
                  Pemetaan Analogi // The Mapping Matrix
                </h2>
              </div>
              <p className="mt-4 md:mt-0 max-w-md text-sm text-[#dec0b9] font-light leading-relaxed">
                Menghilangkan kerumitan notasi akademik murni. Setiap komponen fundamental sistem operasi dihubungkan langsung ke peran nyata logistik festival musik.
              </p>
            </div>

            {/* 3 Matrix Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Metaphor 1: CPU */}
              <article className="bg-[#1b1b1d] border border-[#272832] rounded-sm p-8 hover:border-[#f47558] transition-colors duration-300 relative group flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-[#f47558] font-bold tracking-widest">
                      METAPHOR 01
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-mono bg-[#0e0e10] text-[#a68b85] border border-[#272832] rounded-sm">
                      CPU CORE
                    </span>
                  </div>
                  <h3 className="headline-festival text-xl font-bold text-[#f5efe6] mb-2 group-hover:text-[#f47558] transition-colors">
                    Main Stage <span className="text-[#cfa07e] font-mono text-sm block font-normal mt-1">→ Single Core CPU Execution</span>
                  </h3>
                  <p className="text-sm text-[#dec0b9] leading-relaxed mt-4">
                    Panggung utama hanya bisa menampilkan satu musisi di satu satuan waktu. Musisi adalah <strong className="text-[#f5efe6]">Process (P)</strong> dengan durasi tampil sebagai <strong className="text-[#f5efe6]">Burst Time</strong> dan jam kedatangan kru sebagai <strong className="text-[#f5efe6]">Arrival Time</strong>.
                  </p>
                </div>
                <div className="mt-8 pt-4 hairline-t font-mono text-[11px] text-[#a68b85] flex items-center justify-between">
                  <span>Scheduling Engine</span>
                  <span className="text-[#cfa07e]">Gantt Execution</span>
                </div>
              </article>

              {/* Metaphor 2: Memory */}
              <article className="bg-[#1b1b1d] border border-[#272832] rounded-sm p-8 hover:border-[#e8a87c] transition-colors duration-300 relative group flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-[#e8a87c] font-bold tracking-widest">
                      METAPHOR 02
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-mono bg-[#0e0e10] text-[#a68b85] border border-[#272832] rounded-sm">
                      RAM &amp; FRAMES
                    </span>
                  </div>
                  <h3 className="headline-festival text-xl font-bold text-[#f5efe6] mb-2 group-hover:text-[#e8a87c] transition-colors">
                    VIP Lounge &amp; Booth <span className="text-[#cfa07e] font-mono text-sm block font-normal mt-1">→ Memory Frames &amp; Paging</span>
                  </h3>
                  <p className="text-sm text-[#dec0b9] leading-relaxed mt-4">
                    Sofa lounge memiliki kapasitas slot kursi terbatas (<strong className="text-[#f5efe6]">Physical Page Frames</strong>). Tamu VIP yang datang silih berganti merepresentasikan <strong className="text-[#f5efe6]">Pages Reference</strong>. Jika sofa penuh, algoritma pengusiran (eviction) harus memilih siapa yang dipindahkan ke luar.
                  </p>
                </div>
                <div className="mt-8 pt-4 hairline-t font-mono text-[11px] text-[#a68b85] flex items-center justify-between">
                  <span>Telemetry Paging</span>
                  <span className="text-[#e8a87c]">Hit vs Fault Ratio</span>
                </div>
              </article>

              {/* Metaphor 3: Concurrency */}
              <article className="bg-[#1b1b1d] border border-[#272832] rounded-sm p-8 hover:border-[#cfa07e] transition-colors duration-300 relative group flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="font-mono text-xs text-[#cfa07e] font-bold tracking-widest">
                      METAPHOR 03
                    </span>
                    <span className="px-2 py-0.5 text-[10px] font-mono bg-[#0e0e10] text-[#a68b85] border border-[#272832] rounded-sm">
                      CONCURRENCY &amp; MUTEX
                    </span>
                  </div>
                  <h3 className="headline-festival text-xl font-bold text-[#f5efe6] mb-2 group-hover:text-[#cfa07e] transition-colors">
                    Kru &amp; Alat Bersama <span className="text-[#cfa07e] font-mono text-sm block font-normal mt-1">→ Mutex Locks &amp; Deadlock</span>
                  </h3>
                  <p className="text-sm text-[#dec0b9] leading-relaxed mt-4">
                    Audio Mixer, Wireless Mic, dan Lighting Rig adalah <strong className="text-[#f5efe6]">Shared Limited Resources</strong>. Jika Kru Audio memegang Mic menunggu Mixer yang sedang dikunci Kru Lighting, sistem mengalami circular wait / kemacetan total.
                  </p>
                </div>
                <div className="mt-8 pt-4 hairline-t font-mono text-[11px] text-[#a68b85] flex items-center justify-between">
                  <span>Safety Check</span>
                  <span className="text-[#cfa07e]">Banker's Algorithm</span>
                </div>
              </article>
            </div>
          </div>
        </section>
        {/* END: Analogy Mapping Section */}

        {/* BEGIN: Three Core Modules Section */}
        <section className="py-24 bg-stage-grid hairline-b" id="modul">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-20">
              <span className="font-mono text-xs uppercase tracking-megawide text-[#f47558] block mb-3 font-bold">
                Interactive Laboratory
              </span>
              <h2 className="headline-festival text-3xl sm:text-5xl font-black text-[#f5efe6] uppercase tracking-wider mb-4">
                Empat Modul Praktikum Inti
              </h2>
              <p className="text-sm sm:text-base text-[#dec0b9] font-light leading-relaxed">
                Eksplorasi algoritma secara langsung tanpa perlu kompilasi kernel OS. Atur variabel, amati perubahan state, dan pahami algoritma secara menyeluruh.
              </p>
            </div>

            {/* Modules Grid */}
            <div className="space-y-12">
              {/* Module 01: CPU Scheduling */}
              <div className="bg-[#1b1b1d] border border-[#272832] rounded-md overflow-hidden hover:border-[#363230] transition-all">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-3 mb-4">
                        <span className="font-mono text-xs px-2.5 py-1 rounded-sm bg-[#0e0e10] border border-[#f47558] text-[#f47558] font-bold uppercase tracking-wider">
                          Modul 01
                        </span>
                        <span className="text-xs font-mono text-[#a68b85]">
                          CPU Scheduling Simulator
                        </span>
                      </div>
                      <h3 className="headline-festival text-2xl sm:text-3xl font-bold text-[#f5efe6] mb-4">
                        Penjadwalan Panggung Utama (Main Stage)
                      </h3>
                      <p className="text-sm text-[#dec0b9] leading-relaxed mb-6">
                        Simulasikan antrean live performa artis dengan lima algoritma utama: First-Come First-Served (FCFS), Shortest Job First (SJF Non-Preemptive), Shortest Remaining Time First (SRTF Preemptive), Priority Headliner, dan Round Robin dengan time-quantum dinamis. Dilengkapi kalkulasi otomatis Turnaround Time (TAT), Waiting Time (WT), dan CPU Utilization.
                      </p>
                      {/* Feature Tags */}
                      <div className="flex flex-wrap gap-2 mb-8 font-mono text-xs">
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Visual Gantt Chart</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Dynamic Quantum Tick</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">AWT &amp; ATAT Telemetry</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">5 Algoritma Real</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <Link
                        to="/cpu-scheduler"
                        className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-[#f47558] text-[#0e0e10] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#ff8162] transition-colors"
                      >
                        <span>Buka Modul 01 →</span>
                      </Link>
                      <span className="text-xs font-mono text-[#a68b85]">
                        Algoritma: FCFS • SJF • SRTF • Priority • RR
                      </span>
                    </div>
                  </div>

                  {/* Visual Preview Console Widget */}
                  <div className="bg-[#0e0e10] p-6 sm:p-8 lg:col-span-5 hairline-t lg:hairline-t-0 lg:hairline-l flex flex-col justify-center">
                    <div className="font-mono text-[11px] text-[#a68b85] mb-3 flex items-center justify-between">
                      <span>PREVIEW // GANTT RUNNER</span>
                      <span className="text-[#4ade80]">STATUS: OPERATIONAL</span>
                    </div>
                    {/* Simulated Gantt Strip */}
                    <div className="space-y-2 mb-4 font-mono text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="w-16 text-[#a68b85] text-[10px]">TIME (S):</span>
                        <div className="flex-grow flex text-[10px] text-center text-[#0e0e10] font-bold">
                          <span className="w-1/4 bg-[#f47558] py-1.5 rounded-l-sm">P1 (0-3)</span>
                          <span className="w-1/3 bg-[#cfa07e] py-1.5">P2 (3-7)</span>
                          <span className="w-1/4 bg-[#e8a87c] py-1.5">P3 (7-10)</span>
                          <span className="w-1/6 bg-[#f5efe6] py-1.5 rounded-r-sm">P4</span>
                        </div>
                      </div>
                    </div>
                    {/* Telemetry Code Block */}
                    <div className="bg-[#201f21] p-4 rounded-sm border border-[#272832] font-mono text-[11px] text-[#dec0b9] leading-relaxed">
                      <span className="text-[#f47558]">$</span> schedule --algo=RoundRobin --quantum=2<br />
                      <span className="text-[#cfa07e]">&gt;</span> Total Musisi Antre: 5 Artis (P1..P5)<br />
                      <span className="text-[#4ade80]">&gt; Avg Waiting Time (AWT): 4.25 ms</span><br />
                      <span className="text-[#4ade80]">&gt; Avg Turnaround Time: 8.50 ms</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Module 02: Memory Paging */}
              <div className="bg-[#1b1b1d] border border-[#272832] rounded-md overflow-hidden hover:border-[#363230] transition-all">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-3 mb-4">
                        <span className="font-mono text-xs px-2.5 py-1 rounded-sm bg-[#0e0e10] border border-[#e8a87c] text-[#e8a87c] font-bold uppercase tracking-wider">
                          Modul 02
                        </span>
                        <span className="text-xs font-mono text-[#a68b85]">
                          Virtual Memory &amp; Paging
                        </span>
                      </div>
                      <h3 className="headline-festival text-2xl sm:text-3xl font-bold text-[#f5efe6] mb-4">
                        Manajemen Area VIP &amp; Tenant (Paging Memory)
                      </h3>
                      <p className="text-sm text-[#dec0b9] leading-relaxed mb-6">
                        Amati fenomena pergantian halaman fisik secara kronologis. Uji algoritma FIFO, Least Recently Used (LRU), dan Optimal Page Replacement pada alokasi sofa VIP yang terbatas. Rasakan langsung anomali Bélády saat menambah kapasitas sofa frame.
                      </p>
                      <div className="flex flex-wrap gap-2 mb-8 font-mono text-xs">
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">FIFO Queue</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">LRU Timestamp Vector</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Belady's Anomaly Check</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Kronologi Matriks Grid</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <Link
                        to="/memory-paging"
                        className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-[#e8a87c] text-[#0e0e10] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#cfa07e] transition-colors"
                      >
                        <span>Buka Modul 02 →</span>
                      </Link>
                      <span className="text-xs font-mono text-[#a68b85]">
                        Kapasitas: 3 - 6 Sofa Frames • Presets: Belady, Locality
                      </span>
                    </div>
                  </div>

                  {/* Visual Preview Console Widget */}
                  <div className="bg-[#0e0e10] p-6 sm:p-8 lg:col-span-5 hairline-t lg:hairline-t-0 lg:hairline-l flex flex-col justify-center">
                    <div className="font-mono text-[11px] text-[#a68b85] mb-3 flex items-center justify-between">
                      <span>PREVIEW // VIP FRAME MATRIX</span>
                      <span className="text-[#f47558]">HIT RATE: 65.0%</span>
                    </div>
                    {/* Simulated Frame Grid */}
                    <div className="grid grid-cols-3 gap-2 mb-4 font-mono text-xs text-center">
                      <div className="p-3 bg-[#201f21] border border-[#272832] rounded-sm">
                        <div className="text-[9px] text-[#a68b85] uppercase">Frame 1</div>
                        <div className="text-base font-bold text-[#f47558] mt-1">VIP-7</div>
                      </div>
                      <div className="p-3 bg-[#201f21] border border-[#272832] rounded-sm">
                        <div className="text-[9px] text-[#a68b85] uppercase">Frame 2</div>
                        <div className="text-base font-bold text-[#cfa07e] mt-1">VIP-0</div>
                      </div>
                      <div className="p-3 bg-[#201f21] border border-[#272832] rounded-sm">
                        <div className="text-[9px] text-[#a68b85] uppercase">Frame 3</div>
                        <div className="text-base font-bold text-[#f5efe6] mt-1">VIP-1</div>
                      </div>
                    </div>
                    {/* Telemetry Code Block */}
                    <div className="bg-[#201f21] p-4 rounded-sm border border-[#272832] font-mono text-[11px] text-[#dec0b9] leading-relaxed">
                      <span className="text-[#e8a87c]">&gt;</span> String: 7, 0, 1, 2, 0, 3, 0, 4, 2, 3...<br />
                      <span className="text-[#e8a87c]">&gt;</span> Total Page Fault: 7 Kasus (Eviction aktif)<br />
                      <span className="text-[#cfa07e]">&gt; Algoritma Optimal: Minimasi Fault Terbaik</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Module 03: Deadlock Desk */}
              <div className="bg-[#1b1b1d] border border-[#272832] rounded-md overflow-hidden hover:border-[#363230] transition-all">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-3 mb-4">
                        <span className="font-mono text-xs px-2.5 py-1 rounded-sm bg-[#0e0e10] border border-[#cfa07e] text-[#cfa07e] font-bold uppercase tracking-wider">
                          Modul 03
                        </span>
                        <span className="text-xs font-mono text-[#a68b85]">
                          Concurrency &amp; Mutual Exclusion
                        </span>
                      </div>
                      <h3 className="headline-festival text-2xl sm:text-3xl font-bold text-[#f5efe6] mb-4">
                        Manajemen Alat Panggung &amp; Deadlock Desk
                      </h3>
                      <p className="text-sm text-[#dec0b9] leading-relaxed mb-6">
                        Mencegah kekacauan logistik kru festival saat memperebutkan Sound System Console, Wireless Mic Pack, dan Rigging Truss. Dilengkapi deteksi circular wait via Resource Allocation Graph (RAG) serta kalkulator Safe State dengan Algoritma Banker.
                      </p>
                      <div className="flex flex-wrap gap-2 mb-8 font-mono text-xs">
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Interactive RAG Canvas</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Banker's Safe Sequence</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Deadlock Preemption &amp; Recovery</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <Link
                        to="/deadlock"
                        className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-[#cfa07e] text-[#0e0e10] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#e8a87c] transition-colors"
                      >
                        <span>Buka Modul 03 →</span>
                      </Link>
                      <span className="text-xs font-mono text-[#a68b85]">
                        Resources: Mixer Console, Wireless Mic, Lighting Truss
                      </span>
                    </div>
                  </div>

                  {/* Visual Preview Console Widget */}
                  <div className="bg-[#0e0e10] p-6 sm:p-8 lg:col-span-5 hairline-t lg:hairline-t-0 lg:hairline-l flex flex-col justify-center">
                    <div className="font-mono text-[11px] text-[#a68b85] mb-3 flex items-center justify-between">
                      <span>PREVIEW // SAFE SEQUENCE CALCULATOR</span>
                      <span className="text-[#4ade80]">STATE: SAFE</span>
                    </div>
                    {/* Simulated Allocation List */}
                    <div className="space-y-2 mb-4 font-mono text-xs">
                      <div className="p-2.5 bg-[#201f21] border border-[#272832] rounded-sm flex justify-between items-center">
                        <span className="text-[#f5efe6]">Kru Audio [K1]</span>
                        <span className="text-[#cfa07e] text-[10px]">Holds: Mixer | Needs: Mic</span>
                      </div>
                      <div className="p-2.5 bg-[#201f21] border border-[#272832] rounded-sm flex justify-between items-center">
                        <span className="text-[#f5efe6]">Kru Lighting [K2]</span>
                        <span className="text-[#f47558] text-[10px]">Holds: Mic | Needs: Truss</span>
                      </div>
                    </div>
                    {/* Telemetry Code Block */}
                    <div className="bg-[#201f21] p-4 rounded-sm border border-[#272832] font-mono text-[11px] text-[#dec0b9] leading-relaxed">
                      <span className="text-[#cfa07e]">&gt;</span> Analisis Banker's: Safe Sequence Terverifikasi<br />
                      <span className="text-[#4ade80]">&gt; Eksekusi Aman: [K3] → [K1] → [K2]</span><br />
                      <span className="text-[#a68b85]">&gt; Bebas Circular Wait &amp; Deadlock Risk</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Module 04: Disk Scheduling */}
              <div className="bg-[#1b1b1d] border border-[#272832] rounded-md overflow-hidden hover:border-[#363230] transition-all">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="p-8 sm:p-12 lg:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-3 mb-4">
                        <span className="font-mono text-xs px-2.5 py-1 rounded-sm bg-[#0e0e10] border border-[#CFA07E] text-[#CFA07E] font-bold uppercase tracking-wider">
                          Modul 04
                        </span>
                        <span className="text-xs font-mono text-[#a68b85]">
                          Secondary Storage &amp; Disk Scheduling
                        </span>
                      </div>
                      <h3 className="headline-festival text-2xl sm:text-3xl font-bold text-[#f5efe6] mb-4">
                        Antrean Logistik &amp; Penjadwalan Disk (Disk Head)
                      </h3>
                      <p className="text-sm text-[#dec0b9] leading-relaxed mb-6">
                        Simulasikan pergerakan arm crane dan forklift pengantar perlengkapan panggung darurat melintasi trek panggung 0 hingga 199. Uji efisiensi pergerakan mekanis dengan empat algoritma: FCFS, Shortest Seek Time First (SSTF), SCAN (Elevator Algorithm), dan LOOK.
                      </p>
                      <div className="flex flex-wrap gap-2 mb-8 font-mono text-xs">
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">0–199 Cylinder Bar</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Total Seek Distance</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">Trajectory Line Chart</span>
                        <span className="px-3 py-1 bg-[#0e0e10] border border-[#272832] text-[#cfa07e] rounded-sm">SCAN vs LOOK Sweep</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <Link
                        to="/disk-scheduler"
                        className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-[#CFA07E] text-[#0e0e10] font-mono font-bold text-xs uppercase tracking-wider hover:bg-[#FAB982] transition-colors"
                      >
                        <span>Buka Modul 04 →</span>
                      </Link>
                      <span className="text-xs font-mono text-[#a68b85]">
                        Algoritma: FCFS • SSTF • SCAN • LOOK
                      </span>
                    </div>
                  </div>

                  {/* Visual Preview Console Widget */}
                  <div className="bg-[#0e0e10] p-6 sm:p-8 lg:col-span-5 hairline-t lg:hairline-t-0 lg:hairline-l flex flex-col justify-center">
                    <div className="font-mono text-[11px] text-[#a68b85] mb-3 flex items-center justify-between">
                      <span>PREVIEW // DISK TRAJECTORY</span>
                      <span className="text-[#CFA07E]">TOTAL SEEK: 248 TRACK</span>
                    </div>
                    {/* Simulated Cylinder Visual */}
                    <div className="space-y-2 mb-4 font-mono text-xs">
                      <div className="p-3 bg-[#201f21] border border-[#272832] rounded-sm">
                        <div className="flex justify-between text-[10px] text-[#a68b85] uppercase mb-1">
                          <span>Track 0</span>
                          <span className="text-[#CFA07E] font-bold">Head: Track 50 → 95</span>
                          <span>Track 199</span>
                        </div>
                        <div className="w-full bg-[#0d0d10] h-3 rounded-xs relative flex items-center">
                          <div className="absolute left-[25%] w-2 h-4 bg-[#CFA07E] -top-0.5 rounded-xs"></div>
                        </div>
                      </div>
                    </div>
                    {/* Telemetry Code Block */}
                    <div className="bg-[#201f21] p-4 rounded-sm border border-[#272832] font-mono text-[11px] text-[#dec0b9] leading-relaxed">
                      <span className="text-[#CFA07E]">&gt;</span> Initial Head: Track 50 | Direction: Menuju Track 199<br />
                      <span className="text-[#4ade80]">&gt; SCAN Sequence: 50 → 95 → 120 → 145 → 180 → 199 → 30 → 15</span><br />
                      <span className="text-[#a68b85]">&gt; Avg Seek Time: 35.4 Tracks/Request</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* END: Three Core Modules Section */}

        {/* BEGIN: Scenarios And Testimonial Section */}
        <section className="py-24 bg-[#0e0e10] hairline-b" id="skenario">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 hairline-b pb-8">
              <div>
                <span className="font-mono text-xs uppercase tracking-megawide text-[#f47558] block mb-2 font-bold">
                  Pre-Engineered Case Studies
                </span>
                <h2 className="headline-festival text-3xl sm:text-4xl text-[#f5efe6] uppercase font-bold tracking-wider">
                  Skenario Demo Kelas &amp; Mahasiswa
                </h2>
              </div>
              <p className="mt-4 md:mt-0 max-w-md text-sm text-[#dec0b9] font-light leading-relaxed">
                Satu klik untuk menguji studi kasus nyata dalam perkuliahan Sistem Operasi tanpa konfigurasi manual dari awal.
              </p>
            </div>

            {/* 4 Scenarios Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {/* Scenario 1 */}
              <Link
                to="/cpu-scheduler"
                className="bg-[#1b1b1d] border border-[#272832] p-6 rounded-sm hover:border-[#f47558] transition-colors cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[11px] text-[#f47558] uppercase tracking-widest font-bold">
                      Skenario 01
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#f47558]"></span>
                  </div>
                  <h4 className="headline-festival text-lg font-bold text-[#f5efe6] mb-2 group-hover:text-[#f47558] transition-colors">
                    Headliner Rush Hour
                  </h4>
                  <p className="text-xs text-[#dec0b9] leading-relaxed mb-4">
                    Tiba-tiba 5 band indie datang bersamaan tepat sebelum artis utama tampil. Uji ketahanan Round Robin vs Priority Preemptive saat panggung padat.
                  </p>
                </div>
                <div className="font-mono text-[10px] text-[#cfa07e] flex items-center justify-between pt-3 hairline-t">
                  <span>Fokus: CPU Scheduler</span>
                  <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Buka Modul <ChevronRight size={12} />
                  </span>
                </div>
              </Link>

              {/* Scenario 2 */}
              <Link
                to="/memory-paging"
                className="bg-[#1b1b1d] border border-[#272832] p-6 rounded-sm hover:border-[#e8a87c] transition-colors cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[11px] text-[#e8a87c] uppercase tracking-widest font-bold">
                      Skenario 02
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#e8a87c]"></span>
                  </div>
                  <h4 className="headline-festival text-lg font-bold text-[#f5efe6] mb-2 group-hover:text-[#e8a87c] transition-colors">
                    VIP Crowd Surge
                  </h4>
                  <p className="text-xs text-[#dec0b9] leading-relaxed mb-4">
                    Pola kedatangan tamu VIP melonjak ekstrem memicu anomali Bélády di mana penambahan sofa justru memperbanyak frekuensi pengusiran tamu keluar.
                  </p>
                </div>
                <div className="font-mono text-[10px] text-[#e8a87c] flex items-center justify-between pt-3 hairline-t">
                  <span>Fokus: Memory Paging</span>
                  <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Buka Modul <ChevronRight size={12} />
                  </span>
                </div>
              </Link>

              {/* Scenario 3 */}
              <Link
                to="/deadlock"
                className="bg-[#1b1b1d] border border-[#272832] p-6 rounded-sm hover:border-[#cfa07e] transition-colors cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[11px] text-[#cfa07e] uppercase tracking-widest font-bold">
                      Skenario 03
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#cfa07e]"></span>
                  </div>
                  <h4 className="headline-festival text-lg font-bold text-[#f5efe6] mb-2 group-hover:text-[#cfa07e] transition-colors">
                    Soundcheck Mixer Battle
                  </h4>
                  <p className="text-xs text-[#dec0b9] leading-relaxed mb-4">
                    Dua tim teknisi saling mengunci mixer audio dan kabel feeder secara bersamaan. Pemicu instan visualisasi deadlock circular wait pada canvas graf RAG.
                  </p>
                </div>
                <div className="font-mono text-[10px] text-[#cfa07e] flex items-center justify-between pt-3 hairline-t">
                  <span>Fokus: Banker's Deadlock</span>
                  <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Buka Modul <ChevronRight size={12} />
                  </span>
                </div>
              </Link>

              {/* Scenario 4 */}
              <Link
                to="/disk-scheduler"
                className="bg-[#1b1b1d] border border-[#272832] p-6 rounded-sm hover:border-[#CFA07E] transition-colors cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[11px] text-[#CFA07E] uppercase tracking-widest font-bold">
                      Skenario 04
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#CFA07E]"></span>
                  </div>
                  <h4 className="headline-festival text-lg font-bold text-[#f5efe6] mb-2 group-hover:text-[#CFA07E] transition-colors">
                    Rush Logistik Genset
                  </h4>
                  <p className="text-xs text-[#dec0b9] leading-relaxed mb-4">
                    Pengiriman genset darurat ke 7 panggung tersebar. Bandingkan efisiensi total seek time algoritma SCAN vs LOOK pada lintasan 0–199.
                  </p>
                </div>
                <div className="font-mono text-[10px] text-[#CFA07E] flex items-center justify-between pt-3 hairline-t">
                  <span>Fokus: Disk Scheduling</span>
                  <span className="group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Buka Modul <ChevronRight size={12} />
                  </span>
                </div>
              </Link>
            </div>

            {/* Academic Testimonial Banner */}
            <div className="bg-gradient-to-r from-[#1b1b1d] via-[#131315] to-[#1b1b1d] border border-[#272832] p-8 sm:p-12 rounded-md relative overflow-hidden">
              <div className="max-w-3xl">
                <span className="headline-festival text-5xl text-[#f47558]/30 block mb-2 leading-none">“</span>
                <p className="text-base sm:text-xl text-[#f5efe6] font-serif italic leading-relaxed mb-6">
                  FestivalOS memecahkan dinding pemisah antara rumus matematika abstrak di buku Silberschatz dan daya imajinasi mahasiswa. Konsep rumit seperti <span className="text-[#f47558] not-italic font-sans font-semibold">Bélády’s Anomaly</span> dan <span className="text-[#f47558] not-italic font-sans font-semibold">Circular Wait Deadlock</span> kini langsung dipahami secara intuitif dalam 5 menit pertama praktikum.
                </p>
                <div className="font-mono text-xs text-[#cfa07e] uppercase tracking-wider">
                  Laboratorium Rekayasa Perangkat Lunak &amp; Sistem Operasi
                </div>
              </div>
            </div>
          </div>
        </section>
        {/* END: Scenarios And Testimonial Section */}

        {/* BEGIN: Quick Specs Section */}
        <section className="py-16 bg-stage-grid hairline-b" id="arsitektur">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center font-mono">
              <div className="p-4 bg-[#1b1b1d]/50 border border-[#272832] rounded-sm">
                <div className="text-[#a68b85] text-[10px] tracking-widest uppercase mb-1">Architecture</div>
                <div className="text-sm font-bold text-[#f5efe6]">React + Vite SPA</div>
              </div>
              <div className="p-4 bg-[#1b1b1d]/50 border border-[#272832] rounded-sm">
                <div className="text-[#a68b85] text-[10px] tracking-widest uppercase mb-1">Styling Engine</div>
                <div className="text-sm font-bold text-[#f5efe6]">Nocturne Stage CSS</div>
              </div>
              <div className="p-4 bg-[#1b1b1d]/50 border border-[#272832] rounded-sm">
                <div className="text-[#a68b85] text-[10px] tracking-widest uppercase mb-1">Visualizations</div>
                <div className="text-sm font-bold text-[#f5efe6]">SVG RAG &amp; Gantt Grid</div>
              </div>
              <div className="p-4 bg-[#1b1b1d]/50 border border-[#272832] rounded-sm">
                <div className="text-[#a68b85] text-[10px] tracking-widest uppercase mb-1">Execution Mode</div>
                <div className="text-sm font-bold text-[#f47558]">Deterministic Real-Time</div>
              </div>
            </div>
          </div>
        </section>
        {/* END: Quick Specs Section */}
      </main>

      {/* BEGIN: Site Footer */}
      <footer className="bg-[#0a0a0c] text-[#a68b85] py-16 hairline-t relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-12">
            {/* Left Brand & Vision */}
            <div className="md:col-span-6 space-y-4">
              <div className="flex items-center space-x-3">
                <img 
                  src="/logo.png" 
                  alt="FestivalOS Logo" 
                  className="w-8 h-8 rounded-md border border-[#272832] object-cover shrink-0 shadow-sm"
                />
                <span className="headline-festival font-bold text-lg text-[#f5efe6] tracking-widest">
                  FESTIVAL <span className="text-[#f47558]">//</span> OS
                </span>
              </div>
              <p className="text-xs text-[#dec0b9] max-w-sm font-light leading-relaxed">
                FestivalOS adalah proyek kurikulum akademik perintis Kategori B — Aplikasi Terpadu Simulasi Sistem Operasi. Dirancang untuk menghadirkan pengalaman belajar sains komputasi yang estetis, interaktif, dan mendalam.
              </p>
              <div className="pt-2 font-mono text-[11px] text-[#a68b85]">
                Lisensi Terbuka Akademik • Dibuat untuk Praktikum Sistem Operasi
              </div>
            </div>

            {/* Center Links */}
            <div className="md:col-span-3 space-y-3 font-mono text-xs">
              <div className="text-[#f5efe6] uppercase tracking-widest font-bold mb-2">
                Navigasi Modul
              </div>
              <ul className="space-y-2">
                <li>
                  <Link to="/cpu-scheduler" className="hover:text-[#f47558] transition-colors flex items-center gap-1">
                    Modul 01: CPU Stage Gantt
                  </Link>
                </li>
                <li>
                  <Link to="/memory-paging" className="hover:text-[#f47558] transition-colors flex items-center gap-1">
                    Modul 02: VIP Lounge Paging
                  </Link>
                </li>
                <li>
                  <Link to="/deadlock" className="hover:text-[#f47558] transition-colors flex items-center gap-1">
                    Modul 03: Deadlock &amp; Mutex
                  </Link>
                </li>
                <li>
                  <Link to="/disk-scheduler" className="hover:text-[#f47558] transition-colors flex items-center gap-1">
                    Modul 04: Logistik &amp; Disk
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-[#f47558] transition-colors flex items-center gap-1">
                    Arena Festival Command Center
                  </Link>
                </li>
              </ul>
            </div>

            {/* Right Quick Info */}
            <div className="md:col-span-3 space-y-3 font-mono text-xs">
              <div className="text-[#f5efe6] uppercase tracking-widest font-bold mb-2">
                Fitur Akademik &amp; Analisis
              </div>
              <ul className="space-y-2">
                <li>
                  <Link to="/benchmark" className="hover:text-[#f47558] transition-colors flex items-center gap-1">
                    Perbandingan Performa
                  </Link>
                </li>
                <li>
                  <Link to="/simulation-history" className="hover:text-[#f47558] transition-colors flex items-center gap-1">
                    Riwayat Simulasi &amp; Export
                  </Link>
                </li>
                <li>
                  <Link to="/learning-hub" className="hover:text-[#f47558] transition-colors flex items-center gap-1">
                    Pusat Pembelajaran &amp; Glosarium
                  </Link>
                </li>
              </ul>
              <div className="pt-2">
                <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-sm border border-[#272832] bg-[#1b1b1d] text-[#cfa07e] text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]"></span>
                  <span>All Algorithms Operational</span>
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Hairline Bar */}
          <div className="pt-8 hairline-t flex flex-col sm:flex-row items-center justify-between text-xs font-mono text-[#a68b85] space-y-4 sm:space-y-0">
            <div>
              &copy; 2025 FESTIVAL OS PROJECT. Kategori B — Mini OS Simulator. All rights reserved.
            </div>
            <div className="flex items-center space-x-6">
              <a href="#analogi" className="hover:text-[#f5efe6] transition-colors">
                Konsep
              </a>
              <a href="#modul" className="hover:text-[#f47558] transition-colors">
                Modul Praktikum
              </a>
              <button 
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} 
                className="hover:text-[#f47558] transition-colors cursor-pointer"
              >
                Kembali ke Atas ↑
              </button>
            </div>
          </div>
        </div>
      </footer>
      {/* END: Site Footer */}
    </div>
  );
}

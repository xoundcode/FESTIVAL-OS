import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
  BarChart3, 
  Cpu, 
  Grid3X3, 
  GitBranch, 
  Disc3,
  TrendingUp,
  History,
  BookOpen,
  ArrowLeft, 
  Music, 
  Binary, 
  Menu, 
  X, 
  Download, 
  Upload, 
  Radio,
  Sparkles
} from 'lucide-react';
import { useState, useRef } from 'react';

export default function Layout() {
  const { 
    toggleMode, 
    isFestival, 
    labels, 
    exportScenarioJSON, 
    importScenarioJSON, 
    toastMessage 
  } = useAppContext();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const fileInputRef = useRef(null);

  const navItems = [
    { 
      to: '/dashboard', 
      icon: BarChart3, 
      label: 'Arena Overview',
      sublabel: 'Command Center',
      tag: 'MONITOR'
    },
    { 
      to: '/cpu-scheduler', 
      icon: Cpu, 
      label: isFestival ? 'Penjadwalan Panggung' : 'CPU Scheduling',
      sublabel: isFestival ? 'Panggung Utama (CPU)' : 'Process Dispatcher',
      tag: 'MODUL 01'
    },
    { 
      to: '/memory-paging', 
      icon: Grid3X3, 
      label: isFestival ? 'Booth & VIP Memory' : 'Virtual Memory Paging',
      sublabel: isFestival ? 'Area Sofa Lounge' : 'Page Replacement',
      tag: 'MODUL 02'
    },
    { 
      to: '/deadlock', 
      icon: GitBranch, 
      label: isFestival ? 'Alat & Deadlock Desk' : 'Deadlock & Concurrency',
      sublabel: isFestival ? 'Manajemen Kru & Rig' : "Banker & Mutex",
      tag: 'MODUL 03'
    },
    { 
      to: '/disk-scheduler', 
      icon: Disc3, 
      label: isFestival ? 'Antrean Logistik & Disk' : 'Disk Head Scheduling',
      sublabel: isFestival ? 'Lintasan Truk Forklift' : 'Cylinder Trajectory',
      tag: 'MODUL 04'
    },
    { 
      to: '/benchmark', 
      icon: TrendingUp, 
      label: isFestival ? 'Perbandingan Performa' : 'Benchmark & Metrics',
      sublabel: isFestival ? 'Komparasi Efisiensi' : 'Multi-Module Analytics',
      tag: 'BENCHMARK'
    },
    { 
      to: '/simulation-history', 
      icon: History, 
      label: isFestival ? 'Riwayat Simulasi' : 'Simulation Logs',
      sublabel: isFestival ? 'Arsip Eksekusi Jadwal' : 'Execution History Log',
      tag: 'HISTORY'
    },
    { 
      to: '/learning-hub', 
      icon: BookOpen, 
      label: isFestival ? 'Pusat Pembelajaran' : 'OS Learning Hub',
      sublabel: isFestival ? 'Panduan Analogi Teori' : 'Academic Reference Guide',
      tag: 'LEARNING'
    },
  ];

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === 'string') {
        importScenarioJSON(content);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-[#0e0e10] text-[#f5efe6] flex flex-col font-body">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-16 right-4 z-50 animate-bounce duration-300">
          <div className="bg-[#201f21] border border-[#f47558] text-[#f5efe6] px-4 py-2.5 rounded-sm shadow-2xl flex items-center gap-2.5 font-mono text-xs">
            <Sparkles size={15} className="text-[#f47558]" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#0e0e10]/95 backdrop-blur-md border-b border-[#262424] h-14">
        <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-4">
          {/* Left Brand Identity */}
          <div className="flex items-center gap-3 sm:gap-6">
            <button 
              className="lg:hidden p-1.5 rounded-sm text-[#dec0b9] hover:text-[#f5efe6] hover:bg-[#1b1b1d] transition-colors"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation menu"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            <Link to="/" className="flex items-center gap-3 group">
              <img 
                src="/logo.png" 
                alt="FestivalOS Logo" 
                className="h-7 w-7 rounded-md object-cover border border-[#363230] group-hover:border-[#f47558] transition-colors"
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-headline text-base sm:text-lg text-[#f5efe6] uppercase tracking-wider font-bold group-hover:text-[#f47558] transition-colors leading-none">
                    FestivalOS
                  </span>
                  <span className="text-[10px] font-mono text-[#f47558] font-bold">v4.19</span>
                </div>
                <span className="font-mono text-[9px] text-[#cfa07e] tracking-widest uppercase flex items-center gap-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#f47558] animate-pulse"></span>
                  {isFestival ? 'LIVE STAGE TELEMETRY' : 'KERNEL REAL-TIME OS'}
                </span>
              </div>
            </Link>

            <div className="hidden xl:block h-6 w-[1px] bg-[#262424]"></div>

            {/* Quick Context Mode Indicator */}
            <div className="hidden xl:flex items-center gap-2 px-3 py-1 bg-[#1b1b1d] border border-[#262424] rounded-sm font-mono text-[11px] text-[#dec0b9]">
              <Radio size={13} className="text-[#f47558]" />
              <span className="uppercase text-[#a68b85]">Tampilan Aktif:</span>
              <span className="text-[#f5efe6] font-bold uppercase">{labels.mode_label}</span>
            </div>
          </div>

          {/* Right Action Controls: Dual-Mode Toggle, JSON Import/Export */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Dual-View Toggle Button */}
            <button
              onClick={toggleMode}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-sm font-mono text-xs tracking-wider uppercase border transition-all active:scale-95 ${
                isFestival 
                  ? 'bg-[#201f21] border-[#f47558]/60 text-[#f47558] hover:bg-[#f47558]/10' 
                  : 'bg-[#201f21] border-[#cfa07e]/60 text-[#cfa07e] hover:bg-[#cfa07e]/10'
              }`}
              title="Klik untuk beralih antara Mode Festival dan Mode Teknis OS"
            >
              {isFestival ? <Music size={14} /> : <Binary size={14} />}
              <span className="hidden sm:inline font-semibold">{labels.mode_label}</span>
            </button>

            {/* JSON Export Button */}
            <button
              onClick={exportScenarioJSON}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#f47558] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-xs transition-colors"
              title="Export konfigurasi & skenario ke JSON"
            >
              <Download size={14} />
              <span className="hidden md:inline uppercase text-[11px]">Export</span>
            </button>

            {/* JSON Import Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-[#1b1b1d] border border-[#262424] hover:border-[#cfa07e] text-[#dec0b9] hover:text-[#f5efe6] font-mono text-xs transition-colors"
              title="Import file konfigurasi skenario JSON"
            >
              <Upload size={14} />
              <span className="hidden md:inline uppercase text-[11px]">Import</span>
            </button>
            <input 
              ref={fileInputRef} 
              type="file" 
              accept=".json,application/json" 
              className="hidden" 
              onChange={handleFileUpload} 
            />

            <div className="h-5 w-[1px] bg-[#262424] hidden sm:block"></div>

            {/* Quick Link to Landing */}
            <Link
              to="/"
              className="p-1.5 rounded-sm bg-[#1b1b1d] border border-[#262424] text-[#dec0b9] hover:text-[#f5efe6] hover:border-[#363230] transition-colors"
              title="Kembali ke Landing Page"
            >
              <ArrowLeft size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Layout Container with Sidebar and Content */}
      <div className="flex flex-1 pt-14">
        {/* Sidebar Navigation */}
        <aside 
          className={`fixed left-0 top-14 bottom-0 w-64 bg-[#0e0e10] border-r border-[#262424] z-30 flex flex-col justify-between py-4 transition-transform duration-200 lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex flex-col gap-4 overflow-y-auto pr-1">
            {/* Back to Landing shortcut */}
            <div className="px-4">
              <Link 
                to="/" 
                className="flex items-center gap-2.5 px-3 py-2 rounded-sm bg-[#1b1b1d] hover:bg-[#201f21] border border-[#262424] hover:border-[#f47558]/50 text-[#dec0b9] hover:text-[#f5efe6] font-mono text-xs tracking-wider uppercase transition-all group"
              >
                <ArrowLeft size={15} className="text-[#f47558] group-hover:-translate-x-0.5 transition-transform" />
                <span>Kembali ke Landing</span>
              </Link>
            </div>

            {/* Channel Category Section */}
            <div className="px-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#a68b85] mb-1 font-bold">
                OPERATIONAL CHANNELS
              </div>
              <div className="h-[2px] w-8 bg-[#f47558]" />
            </div>

            {/* Navigation Links */}
            <nav className="flex flex-col gap-1.5 px-3">
              {navItems.map(({ to, icon: Icon, label, sublabel, tag }) => {
                const isActive = location.pathname === to;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-sm transition-all group ${
                      isActive 
                        ? 'bg-[#201f21] text-[#f5efe6] border-l-2 border-[#f47558] font-semibold' 
                        : 'text-[#dec0b9] hover:bg-[#1b1b1d] hover:text-[#f5efe6] border-l-2 border-transparent'
                    }`}
                  >
                    <Icon 
                      size={17} 
                      className={isActive ? 'text-[#f47558]' : 'text-[#a68b85] group-hover:text-[#f5efe6] shrink-0'} 
                    />
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-headline text-xs uppercase tracking-wide truncate">
                          {label}
                        </span>
                        <span className={`text-[8px] font-mono px-1 rounded-xs uppercase ${
                          isActive ? 'bg-[#f47558]/20 text-[#f47558]' : 'text-[#a68b85]'
                        }`}>
                          {tag}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] text-[#a68b85] truncate">
                        {sublabel}
                      </span>
                    </div>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer Telemetry Panel */}
          <div className="px-4 pt-3 border-t border-[#262424] flex flex-col gap-2.5">
            <div className="bg-[#1b1b1d] border border-[#262424] p-2.5 rounded-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#a68b85]">
                  KERNEL SYNC BUS
                </span>
                <span className="font-mono text-[11px] text-[#cfa07e] font-bold">
                  48.0 kHz
                </span>
              </div>
              <div className="w-full bg-[#2a2a2c] h-1 rounded-sm overflow-hidden">
                <div className="bg-[#f47558] h-full w-[85%]"></div>
              </div>
            </div>

            <div className="flex items-center justify-between px-1 text-[#dec0b9] font-mono text-[9px] uppercase tracking-widest">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                FESTIVALOS KERNEL
              </span>
              <span>v4.19.0</span>
            </div>
          </div>
        </aside>

        {/* Mobile Backdrop Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Content Outlet View */}
        <main className="flex-1 lg:pl-64 min-h-[calc(100vh-3.5rem)] bg-[#0e0e10] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

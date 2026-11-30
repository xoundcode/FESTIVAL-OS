// Halaman Riwayat Simulasi
// Daftar simulasi yang sudah disimpan: bisa difilter, dicari, diurutkan, dan di-export.

import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Download,
  FileText,
  Trash2,
  RotateCcw,
  Search,
  Filter,
  ExternalLink,
  Cpu,
  Layers,
  ShieldAlert,
  Disc3,
  Clock,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';

  // ikon, rute, dan warna tiap modul
  const MODULE_ICONS = {
    cpu: Cpu,
    memory: Layers,
    deadlock: ShieldAlert,
    disk: Disc3
  };

  const MODULE_ROUTES = {
    cpu: '/cpu-scheduler',
    memory: '/memory-paging',
    deadlock: '/deadlock',
    disk: '/disk-scheduler'
  };

  const MODULE_COLORS = {
    cpu: 'text-[#F47558] border-[#F47558]/30 bg-[#F47558]/10',
    memory: 'text-[#FAB982] border-[#FAB982]/30 bg-[#FAB982]/10',
    deadlock: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
    disk: 'text-[#CFA07E] border-[#CFA07E]/30 bg-[#CFA07E]/10'
  };

export default function SimulationHistoryPage() {
  const {
    isFestival,
    simulationHistory,
    deleteSimulationHistory,
    clearSimulationHistory,
    resetToDefaultHistory,
    exportHistoryJSON,
    exportHistoryCSV,
    exportHistoryReport
  } = useAppContext();

  // state buat pencarian, filter modul, urutan, dan konfirmasi hapus semua
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState('all');
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' | 'asc'
  const [confirmClear, setConfirmClear] = useState(false);



  // filter modul + pencarian, lalu diurutkan berdasarkan waktu
  const filteredHistory = useMemo(() => {
    return simulationHistory
      .filter(item => {
        const matchesModule = selectedModule === 'all' || item.module === selectedModule;
        const query = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !query ||
          (item.algorithm || '').toLowerCase().includes(query) ||
          (item.parameters && item.parameters.toLowerCase().includes(query)) ||
          (item.notes && item.notes.toLowerCase().includes(query)) ||
          (item.moduleTitle && item.moduleTitle.toLowerCase().includes(query));
        return matchesModule && matchesSearch;
      })
      .sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
      });
  }, [simulationHistory, selectedModule, searchQuery, sortOrder]);

  // jumlah catatan per modul, buat kartu statistik di atas
  const stats = useMemo(() => {
    return {
      total: simulationHistory.length,
      cpu: simulationHistory.filter(i => i.module === 'cpu').length,
      memory: simulationHistory.filter(i => i.module === 'memory').length,
      deadlock: simulationHistory.filter(i => i.module === 'deadlock').length,
      disk: simulationHistory.filter(i => i.module === 'disk').length
    };
  }, [simulationHistory]);

  // hapus semua riwayat, lalu tutup kotak konfirmasi
  const handleClearAll = () => {
    clearSimulationHistory();
    setConfirmClear(false);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="relative border-b border-white/10 pb-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-2.5 py-0.5 text-[10px] font-mono tracking-widest uppercase bg-[#F47558]/10 text-[#F47558] border border-[#F47558]/20 rounded-sm">
                AUDIT & EKSEKUSI // HISTORY LOG
              </span>
              <span className="text-xs font-mono text-zinc-500">
                {stats.total} Catatan Tersimpan
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wider text-[#E6DED5]">
              {isFestival ? 'Riwayat Operasional Festival' : 'Riwayat Eksekusi Simulasi Kernel'}
            </h1>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl font-body">
              {isFestival
                ? 'Arsip komprehensif riwayat konfigurasi panggung, alokasi sofa VIP, koordinasi alat, dan antrean logistik yang telah dijalankan.'
                : 'Pusat log eksekusi algoritma penjadwalan proses, page replacement, deadlock prevention, dan disk scheduling lengkap dengan parameter dan metrik.'}
            </p>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-3 xl:justify-end xl:max-w-[560px]">
            <button
              onClick={exportHistoryJSON}
              title="Download riwayat dalam format JSON"
              className="flex items-center gap-2 px-3 py-2 text-xs font-mono bg-[#1B1B1D] text-[#E6DED5] border border-white/10 hover:border-[#F47558]/50 hover:text-[#F47558] rounded-sm transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#F47558]" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={exportHistoryCSV}
              title="Download riwayat dalam format CSV spreadsheet"
              className="flex items-center gap-2 px-3 py-2 text-xs font-mono bg-[#1B1B1D] text-[#E6DED5] border border-white/10 hover:border-[#FAB982]/50 hover:text-[#FAB982] rounded-sm transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-[#FAB982]" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={exportHistoryReport}
              title="Download laporan audit komprehensif format teks"
              className="flex items-center gap-2 px-3 py-2 text-xs font-mono bg-[#1B1B1D] text-[#E6DED5] border border-white/10 hover:border-[#CFA07E]/50 hover:text-[#CFA07E] rounded-sm transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#CFA07E]" />
              <span>Laporan TXT</span>
            </button>
            <button
              onClick={resetToDefaultHistory}
              title="Kembalikan riwayat ke preset demo awal"
              className="flex items-center gap-2 px-3 py-2 text-xs font-mono bg-[#1B1B1D] text-zinc-400 border border-white/10 hover:border-white/30 hover:text-white rounded-sm transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
            {/* klik Kosongkan -> muncul konfirmasi dulu, baru hapus */}
            {confirmClear ? (
              <div className="flex items-center gap-1.5 p-1 bg-red-950/40 border border-red-500/40 rounded-sm">
                <span className="text-[11px] font-mono text-red-400 px-1">Yakin hapus semua?</span>
                <button
                  onClick={handleClearAll}
                  className="px-2 py-1 text-[11px] font-mono bg-red-600 hover:bg-red-500 text-white rounded-sm transition-colors"
                >
                  Ya
                </button>
                <button
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-1 text-[11px] font-mono bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-sm transition-colors"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClear(true)}
                title="Hapus seluruh riwayat simulasi"
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono bg-red-950/20 text-red-400 border border-red-900/30 hover:border-red-500/40 rounded-sm transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Kosongkan</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mt-8">
          <div className="p-5 bg-[#131315] border border-white/10 rounded-sm">
            <span className="text-[10px] font-mono text-zinc-500 uppercase block">Total Arsip</span>
            <span className="font-display text-xl font-bold text-[#E6DED5]">{stats.total}</span>
          </div>
          <div className="p-5 bg-[#131315] border border-[#F47558]/20 rounded-sm">
            <span className="text-[10px] font-mono text-[#F47558] uppercase block">Modul 01 • CPU</span>
            <span className="font-display text-xl font-bold text-[#E6DED5]">{stats.cpu}</span>
          </div>
          <div className="p-5 bg-[#131315] border border-[#FAB982]/20 rounded-sm">
            <span className="text-[10px] font-mono text-[#FAB982] uppercase block">Modul 02 • RAM</span>
            <span className="font-display text-xl font-bold text-[#E6DED5]">{stats.memory}</span>
          </div>
          <div className="p-5 bg-[#131315] border border-amber-500/20 rounded-sm">
            <span className="text-[10px] font-mono text-amber-400 uppercase block">Modul 03 • Deadlock</span>
            <span className="font-display text-xl font-bold text-[#E6DED5]">{stats.deadlock}</span>
          </div>
          <div className="p-5 bg-[#131315] border border-[#CFA07E]/20 rounded-sm col-span-2 sm:col-span-1 lg:col-span-1">
            <span className="text-[10px] font-mono text-[#CFA07E] uppercase block">Modul 04 • Disk</span>
            <span className="font-display text-xl font-bold text-[#E6DED5]">{stats.disk}</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5 p-5 bg-[#131315] border border-white/10 rounded-sm">
        {/* Module Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-mono text-zinc-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </span>
          {[
            { id: 'all', label: 'Semua Modul' },
            { id: 'cpu', label: 'Modul 01 (CPU)' },
            { id: 'memory', label: 'Modul 02 (RAM)' },
            { id: 'deadlock', label: 'Modul 03 (Deadlock)' },
            { id: 'disk', label: 'Modul 04 (Disk)' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setSelectedModule(tab.id)}
              aria-pressed={selectedModule === tab.id}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-sm transition-all cursor-pointer ${
                selectedModule === tab.id
                  ? 'bg-[#F47558] text-[#0E0E10] font-bold shadow-sm'
                  : 'bg-[#1B1B1D] text-zinc-400 hover:text-[#E6DED5] hover:bg-white/5 border border-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Cari algoritma, parameter, catatan..."
              aria-label="Cari riwayat simulasi"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs font-mono bg-[#1B1B1D] border border-white/10 rounded-sm text-[#E6DED5] placeholder-zinc-600 focus:outline-none focus:border-[#F47558]/50"
            />
          </div>

          <select
            value={sortOrder}
            aria-label="Urutkan riwayat"
            onChange={e => setSortOrder(e.target.value)}
            className="px-3 py-1.5 text-xs font-mono bg-[#1B1B1D] border border-white/10 rounded-sm text-zinc-300 focus:outline-none focus:border-[#F47558]/50"
          >
            <option value="desc">Terbaru</option>
            <option value="asc">Terlama</option>
          </select>
        </div>
      </div>

      {/* History Items List */}
      {filteredHistory.length === 0 ? (
        <div className="text-center py-16 px-4 bg-[#131315] border border-dashed border-white/10 rounded-sm">
          <History className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
          <h3 className="font-display text-lg uppercase text-[#E6DED5] tracking-wider">
            Tidak Ada Catatan Riwayat Ditemukan
          </h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto font-mono">
            {searchQuery || selectedModule !== 'all'
              ? 'Tidak ada item yang cocok dengan kriteria filter saat ini. Coba bersihkan pencarian atau ganti filter modul.'
              : 'Belum ada simulasi yang disimpan. Jalankan salah satu modul praktikum dan klik tombol "Simpan ke Riwayat".'}
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            {searchQuery || selectedModule !== 'all' ? (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedModule('all');
                }}
                className="px-3 py-2 text-xs font-mono bg-[#1B1B1D] text-[#F47558] border border-[#F47558]/30 hover:bg-[#F47558]/10 rounded-sm transition-colors"
              >
                Reset Filter Pencarian
              </button>
            ) : (
              <button
                onClick={resetToDefaultHistory}
                className="px-3 py-2 text-xs font-mono bg-[#F47558] text-[#0E0E10] font-bold rounded-sm hover:bg-[#FFB4A3] transition-colors"
              >
                Muat Data Riwayat Demo
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((item, idx) => {
            const Icon = MODULE_ICONS[item.module] || History;
            const badgeClass = MODULE_COLORS[item.module] || 'text-zinc-400 border-white/10 bg-white/5';
            const targetRoute = MODULE_ROUTES[item.module] || '/dashboard';
             // tanggal ditampilkan dalam format Indonesia
            const dateStr = new Date(item.timestamp).toLocaleString('id-ID', {
              dateStyle: 'medium',
              timeStyle: 'medium'
            });

            return (
              <div
                key={item.id || idx}
                className="group relative bg-[#131315] hover:bg-[#18181B] border border-white/10 hover:border-[#F47558]/40 rounded-sm p-6 sm:p-7 transition-all"
              >
                <div className="flex flex-col gap-6">
                  {/* Left: Module, Algorithm & Info */}
                  <div className="flex items-start gap-5 flex-1">
                    <div className="p-4 bg-[#1B1B1D] border border-white/10 rounded-sm text-zinc-400 group-hover:text-[#F47558] group-hover:border-[#F47558]/30 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="space-y-3 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className={`px-2 py-0.5 text-[10px] font-mono tracking-wider uppercase border rounded-sm ${badgeClass}`}>
                          {item.moduleTitle || item.module}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{dateStr}</span>
                        </span>
                      </div>

                      <div className="flex items-baseline gap-3">
                        <h3 className="font-display text-lg sm:text-xl font-bold uppercase tracking-wider text-[#E6DED5]">
                          {item.algorithm}
                        </h3>
                        {item.status && (
                          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 px-1.5 py-0.2 rounded-sm">
                            {item.status}
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-mono text-zinc-400">
                        <span className="text-zinc-500">Parameter:</span> {item.parameters || 'Default'}
                      </p>

                      {item.notes && (
                        <p className="text-xs text-zinc-400/90 font-body italic border-l-2 border-[#F47558]/40 pl-2.5 mt-2">
                          "{item.notes}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Center-Right: Metrics Badge Grid */}
                  {item.metrics && Object.keys(item.metrics).length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full p-5 bg-[#0E0E10] border border-white/5 rounded-sm">
                      {/* tiap metrik jadi satu kotak kecil */}
                      {Object.entries(item.metrics).map(([key, val]) => (
                        <div key={key} className="space-y-0.5">
                          <span className="text-[9px] font-mono text-zinc-500 block truncate" title={key}>
                            {key}
                          </span>
                          <span className="text-xs font-mono font-bold text-[#E6DED5] block truncate" title={String(val)}>
                            {String(val)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Right: Actions */}
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5">
                    <Link
                      to={targetRoute}
                      className="flex items-center gap-1.5 px-3 py-2 text-xs font-mono bg-[#1B1B1D] hover:bg-[#F47558] hover:text-[#0E0E10] text-[#E6DED5] border border-white/10 rounded-sm transition-all"
                      title="Buka simulator terkait"
                    >
                      <span>Buka Simulator</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>

                    <button
                      onClick={() => deleteSimulationHistory(item.id)}
                      className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-950/20 rounded-sm transition-colors"
                      title="Hapus rekaman ini"
                      aria-label="Hapus rekaman ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Academic Guide & Tip */}
      <div className="p-4 bg-[#131315] border border-white/10 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#F47558]/10 text-[#F47558] rounded-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-display text-xs uppercase font-bold text-[#E6DED5] tracking-wider">
              Integrasi Laporan Praktikum Mahasiswa
            </h4>
            <p className="text-xs text-zinc-400 font-body">
              Gunakan fitur <span className="font-mono text-[#F47558]">Laporan TXT</span> atau <span className="font-mono text-[#FAB982]">Export CSV</span> untuk melampirkan bukti pengujian ke berkas praktikum atau perbandingan performa.
            </p>
          </div>
        </div>

        <Link
          to="/benchmark"
          className="flex items-center gap-2 text-xs font-mono text-[#F47558] hover:text-[#FFB4A3] uppercase tracking-wider shrink-0"
        >
          <span>Lihat Perbandingan Performa</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

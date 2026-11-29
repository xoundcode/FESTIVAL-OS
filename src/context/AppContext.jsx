import { useState, useEffect } from 'react';
import { TERMINOLOGY, DEFAULT_SCENARIOS } from './terminology';
import { AppContext, useAppContext } from './useAppContext';

// eslint-disable-next-line react/only-export-components
export { useAppContext };

const DEFAULT_HISTORY_ITEMS = [
  {
    id: 'sim-seed-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    module: 'cpu',
    moduleTitle: 'Penjadwalan Panggung (CPU)',
    algorithm: 'Round Robin (RR)',
    parameters: '5 Lineup Penampil, Quantum = 2s',
    metrics: {
      'Avg Waiting Time (AWT)': '4.80s',
      'Avg Turnaround Time (ATAT)': '8.20s',
      'CPU Utilization': '100.0%',
      'Context Switches': '7x'
    },
    status: 'COMPLETED',
    notes: 'Injeksi 5 penampil festival jam sibuk. Round robin memberikan fairness optimal tanpa starvation.'
  },
  {
    id: 'sim-seed-2',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    module: 'memory',
    moduleTitle: 'Area VIP & Booth (RAM Paging)',
    algorithm: 'LRU (Least Recently Used)',
    parameters: '4 Slot Sofa (Frames), 20 Tamu VIP String',
    metrics: {
      'Total Page Hits': '12 Hits',
      'Total Page Faults': '8 Faults',
      'Hit Efficiency Ratio': '60.0%',
      'Fault Ratio': '40.0%'
    },
    status: 'COMPLETED',
    notes: 'Uji alokasi sofa VIP dengan pergantian LRU berbasis waktu keaktifan terakhir.'
  },
  {
    id: 'sim-seed-3',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    module: 'deadlock',
    moduleTitle: 'Alat Panggung & Deadlock Desk',
    algorithm: "Banker's Algorithm",
    parameters: '3 Kru × 3 Jenis Peralatan (Mixer, Mic, Truss)',
    metrics: {
      'Status Keamanan': 'SAFE STATE',
      'Safe Sequence': 'P1 → P3 → P2',
      'Siklus Circular Wait': '0 Terdeteksi',
      'Insiden Dicegah': '14 Kasus'
    },
    status: 'COMPLETED',
    notes: 'Protokol validasi alokasi peralatan panggung untuk memastikan jadwal soundcheck bebas dari deadlock.'
  },
  {
    id: 'sim-seed-4',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    module: 'disk',
    moduleTitle: 'Antrean Logistik & Panggung (Disk)',
    algorithm: 'SCAN (Elevator Algorithm)',
    parameters: 'Initial Head: 50, Arah: Kanan, 7 Titik Bongkar',
    metrics: {
      'Total Seek Distance': '248 Track',
      'Average Seek Time': '35.4 Track/Req',
      'Titik Terlayani': '7 Permintaan',
      'Arah Akhir': 'Kiri'
    },
    status: 'COMPLETED',
    notes: 'Pergerakan crane truk logistik bolak-balik melayani titik panggung efisien tanpa lompatan mendadak.'
  }
];

export function AppProvider({ children }) {
  // Mode toggle: 'festival' | 'os'
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('festivalos_mode');
    return saved === 'os' ? 'os' : 'festival';
  });

  // Scenario state
  const [scenarioData, setScenarioData] = useState(() => {
    const saved = localStorage.getItem('festivalos_scenario_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved scenarios', e);
      }
    }
    return DEFAULT_SCENARIOS;
  });

  // Simulation History state
  const [simulationHistory, setSimulationHistory] = useState(() => {
    const saved = localStorage.getItem('festivalos_simulation_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error('Failed to parse simulation history', e);
      }
    }
    return DEFAULT_HISTORY_ITEMS;
  });

  // Active status / toast message
  const [toastMessage, setToastMessage] = useState(null);

  // Sync mode to localStorage
  useEffect(() => {
    localStorage.setItem('festivalos_mode', mode);
  }, [mode]);

  // Sync scenarioData to localStorage
  useEffect(() => {
    localStorage.setItem('festivalos_scenario_data', JSON.stringify(scenarioData));
  }, [scenarioData]);

  // Sync simulationHistory to localStorage
  useEffect(() => {
    localStorage.setItem('festivalos_simulation_history', JSON.stringify(simulationHistory));
  }, [simulationHistory]);

  const toggleMode = () => {
    setMode(prev => {
      const next = prev === 'festival' ? 'os' : 'festival';
      showToast(next === 'festival' ? 'Beralih ke Mode Festival (Analogi)' : 'Beralih ke Mode Teknis OS (Akademik)');
      return next;
    });
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(prev => prev === message ? null : prev);
    }, 3000);
  };

  // Helper dictionary label access
  const labels = TERMINOLOGY[mode] || TERMINOLOGY.festival;
  const isFestival = mode === 'festival';

  const t = (key, fallback = '') => {
    return labels[key] || fallback || key;
  };

  // History helpers
  const addSimulationHistory = (record) => {
    const newEntry = {
      id: `sim-${Date.now()}`,
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
      ...record
    };
    setSimulationHistory(prev => [newEntry, ...prev]);
    showToast(`Hasil simulasi [${record.algorithm || 'Simulasi'}] disimpan ke Riwayat`);
  };

  const deleteSimulationHistory = (id) => {
    setSimulationHistory(prev => prev.filter(item => item.id !== id));
    showToast('Item riwayat simulasi berhasil dihapus');
  };

  const clearSimulationHistory = () => {
    setSimulationHistory([]);
    showToast('Seluruh riwayat simulasi telah dikosongkan');
  };

  const resetToDefaultHistory = () => {
    setSimulationHistory(DEFAULT_HISTORY_ITEMS);
    showToast('Riwayat simulasi dikembalikan ke preset demo');
  };

  // Export History as JSON
  const exportHistoryJSON = () => {
    const payload = {
      app: 'FestivalOS Academic Simulator',
      exportedAt: new Date().toISOString(),
      totalRecords: simulationHistory.length,
      history: simulationHistory
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `festivalos-history-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('Riwayat simulasi berhasil di-export ke JSON');
  };

  // Export History as CSV
  const exportHistoryCSV = () => {
    if (simulationHistory.length === 0) {
      showToast('Tidak ada data riwayat untuk di-export');
      return;
    }
    const headers = ['ID', 'Timestamp', 'Modul', 'Algoritma', 'Parameter', 'Metrik Utama', 'Catatan'];
    const rows = simulationHistory.map(item => {
      const metricsSummary = Object.entries(item.metrics || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(' | ');
      return [
        `"${item.id}"`,
        `"${new Date(item.timestamp).toLocaleString('id-ID')}"`,
        `"${item.moduleTitle || item.module}"`,
        `"${item.algorithm}"`,
        `"${item.parameters}"`,
        `"${metricsSummary}"`,
        `"${item.notes || '-'}"`
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `festivalos-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Riwayat simulasi berhasil di-export ke CSV');
  };

  // Export History as Text Report
  const exportHistoryReport = () => {
    let report = `========================================================================\n`;
    report += `                     FESTIVAL OS - LAPORAN RIWAYAT SIMULASI\n`;
    report += `               Sistem Operasi & Analogi Logistik Panggung\n`;
    report += `========================================================================\n`;
    report += `Tanggal Export : ${new Date().toLocaleString('id-ID')}\n`;
    report += `Total Eksekusi : ${simulationHistory.length} Simulasi\n`;
    report += `Tampilan Mode  : ${mode === 'festival' ? 'Mode Festival (Analogi)' : 'Mode Teknis OS (Akademik)'}\n\n`;

    simulationHistory.forEach((item, idx) => {
      report += `------------------------------------------------------------------------\n`;
      report += `[${idx + 1}] ID: ${item.id} | ${new Date(item.timestamp).toLocaleString('id-ID')}\n`;
      report += `Modul     : ${item.moduleTitle || item.module}\n`;
      report += `Algoritma : ${item.algorithm}\n`;
      report += `Parameter : ${item.parameters}\n`;
      report += `Metrik    :\n`;
      Object.entries(item.metrics || {}).forEach(([k, v]) => {
        report += `   • ${k}: ${v}\n`;
      });
      if (item.notes) {
        report += `Catatan   : ${item.notes}\n`;
      }
      report += `\n`;
    });

    report += `========================================================================\n`;
    report += `                          AKHIR LAPORAN\n`;
    report += `========================================================================\n`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `festivalos-laporan-simulasi-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Laporan teks riwayat simulasi berhasil di-unduh');
  };

  // Export scenario state to JSON file
  const exportScenarioJSON = () => {
    const exportPayload = {
      app: 'FestivalOS Academic Simulator',
      version: '4.19.0',
      exportedAt: new Date().toISOString(),
      mode,
      scenarioData
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `festivalos-config-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    showToast('Konfigurasi skenario berhasil di-export ke JSON');
  };

  // Import scenario state from JSON string
  const importScenarioJSON = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.scenarioData && Array.isArray(parsed.scenarioData.scenarios)) {
        setScenarioData(parsed.scenarioData);
        if (parsed.mode === 'festival' || parsed.mode === 'os') {
          setMode(parsed.mode);
        }
        showToast('Data skenario JSON berhasil dimuat ke sistem!');
        return { success: true };
      } else if (Array.isArray(parsed.scenarios)) {
        setScenarioData(parsed);
        showToast('Data skenario JSON berhasil dimuat!');
        return { success: true };
      } else {
        throw new Error('Format JSON tidak sesuai skema FestivalOS');
      }
    } catch (err) {
      console.error('Import error:', err);
      showToast(`Gagal import JSON: ${err.message}`);
      return { success: false, error: err.message };
    }
  };

  // Reset to default presets
  const resetToDefaultScenarios = () => {
    setScenarioData(DEFAULT_SCENARIOS);
    showToast('Semua preset skenario dikembalikan ke bawaan');
  };

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        toggleMode,
        isFestival,
        labels,
        t,
        scenarioData,
        setScenarioData,
        exportScenarioJSON,
        importScenarioJSON,
        resetToDefaultScenarios,
        toastMessage,
        showToast,
        simulationHistory,
        addSimulationHistory,
        deleteSimulationHistory,
        clearSimulationHistory,
        resetToDefaultHistory,
        exportHistoryJSON,
        exportHistoryCSV,
        exportHistoryReport
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

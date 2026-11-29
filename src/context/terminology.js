// Kamus Pemetaan Analogi Festival <-> Teknis Sistem Operasi
export const TERMINOLOGY = {
  festival: {
    system_name: 'FESTIVAL OS',
    system_subtitle: 'The Operating System of Sound & Stage',
    mode_label: 'Mode Festival',
    mode_desc: 'Analogi Festival Musik & Logistik Panggung',
    cpu: 'Panggung Utama (Main Stage)',
    cpu_short: 'Panggung',
    cpu_core: 'Single Core Main Stage',
    process: 'Penampil / Lineup Artis',
    process_short: 'Artis',
    burst_time: 'Durasi Tampil (Set Time)',
    arrival_time: 'Waktu Tiba di Backstage',
    ready_queue: 'Antrean Backstage (Ready Rack)',
    gantt_chart: 'Rundown Live Panggung (Gantt)',
    waiting_time: 'Waktu Tunggu Backstage (WT)',
    turnaround_time: 'Total Durasi di Festival (TAT)',
    cpu_utilization: 'Okupansi Panggung Utama (%)',
    time_quantum: 'Batas Giliran Tampil (Quantum)',
    
    // Memory / Paging
    memory: 'Area VIP Lounge & Booth',
    memory_short: 'Booth VIP',
    ram_frames: 'Kapasitas Sofa / Meja VIP (Frames)',
    page: 'Rombongan Tamu / Brand VIP',
    page_short: 'Tamu VIP',
    frame: 'Slot Meja Sofa Fisik',
    page_fault: 'Sofa Penuh / Pengusiran (Page Fault)',
    page_hit: 'Sofa Tersedia / Langsung Duduk (Page Hit)',
    reference_string: 'Rangkaian Kedatangan Tamu',
    eviction_policy: 'Metode Pergantian Tamu VIP',
    belady_anomaly: 'Anomali Penambahan Meja VIP (Bélády)',
    
    // Concurrency / Deadlock
    deadlock_desk: 'Manajemen Alat, Kru & Sinkronisasi',
    deadlock_short: 'Alat & Kru',
    resource: 'Peralatan Panggung (Audio, Lighting, Truss)',
    resource_short: 'Alat',
    crew: 'Tim Kru Lapangan',
    deadlock: 'Kemacetan Total Kru (Deadlock)',
    circular_wait: 'Kru Saling Mengunci Alat (Circular Wait)',
    safe_state: 'Jadwal Aman Terverifikasi (Safe State)',
    banker_algo: 'Protokol Validasi Banker Logistik',
    rag: 'Graf Alokasi Logistik Panggung (RAG)',
    preemption: 'Penyitaan Paksa Alat dari Kru',
    termination: 'Pembatalan Tugas Tim Kru',
    mutex: 'Gembok Akses Eksklusif (Mutex Lock)',
    semaphore: 'Kupon Kuota Alat (Counting Semaphore)',
    critical_section: 'Konsol Soundcheck Utama (Critical Section)',
    race_condition: 'Tabrakan Output Audio (Race Condition)',

    // Disk Scheduling
    disk: 'Antrean Truk Logistik & Loading Stage',
    disk_short: 'Truk Logistik',
    head: 'Arm Crane / Forklift Panggung',
    track: 'Titik Posisi Gudang (Cylinder Track)',
    seek_time: 'Total Jarak Tempuh Crane (Total Seek)',
    disk_algo: 'Algoritma Rute Navigasi Logistik',

    // Nav Menus
    benchmark: 'Perbandingan Performa',
    history: 'Riwayat Simulasi',
    learning: 'Pusat Pembelajaran'
  },
  os: {
    system_name: 'OS KERNEL SIMULATOR',
    system_subtitle: 'Silberschatz OS Operating System Lab',
    mode_label: 'Mode Teknis OS',
    mode_desc: 'Terminologi Resmi Computer Science / Kernel OS',
    cpu: 'Central Processing Unit (CPU Core)',
    cpu_short: 'CPU Core',
    cpu_core: 'Single Core CPU Dispatcher',
    process: 'Process (PCB / Task ID)',
    process_short: 'Process',
    burst_time: 'CPU Burst Time (ms)',
    arrival_time: 'Arrival Time (AT)',
    ready_queue: 'CPU Ready Queue (FIFO / Priority)',
    gantt_chart: 'Execution Timeline (Gantt Chart)',
    waiting_time: 'Waiting Time (WT)',
    turnaround_time: 'Turnaround Time (TAT)',
    cpu_utilization: 'CPU Core Utilization (%)',
    time_quantum: 'Time Quantum Tick (Q)',
    
    // Memory / Paging
    memory: 'Physical Memory & Page Frames',
    memory_short: 'RAM Paging',
    ram_frames: 'Physical Page Frames Allocation',
    page: 'Virtual Memory Page Number',
    page_short: 'Page',
    frame: 'Physical Page Frame Slot',
    page_fault: 'Page Fault Exception (Miss)',
    page_hit: 'Page Hit (TLB / Cache Hit)',
    reference_string: 'Page Reference String',
    eviction_policy: 'Page Replacement Algorithm',
    belady_anomaly: "Bélády's Anomaly (FIFO Anomaly)",
    
    // Concurrency / Deadlock
    deadlock_desk: 'Deadlock, RAG & Synchronization (Mutex)',
    deadlock_short: 'Deadlock Desk',
    resource: 'System Resource Instances (Mutex Locks)',
    resource_short: 'Resource',
    crew: 'Concurrent Thread / Process',
    deadlock: 'Deadlock State (System Freeze)',
    circular_wait: 'Circular Wait Dependency Cycle',
    safe_state: 'Banker Safe State Guaranteed',
    banker_algo: "Dijkstra's Banker's Algorithm",
    rag: 'Resource Allocation Graph (RAG)',
    preemption: 'Resource Preemption Recovery',
    termination: 'Process Termination (SIGKILL)',
    mutex: 'Mutual Exclusion Lock (Mutex)',
    semaphore: 'Counting Semaphore Vector',
    critical_section: 'Critical Section Code Region',
    race_condition: 'Race Condition Data Hazard',

    // Disk Scheduling
    disk: 'Secondary Storage Disk Scheduling',
    disk_short: 'Disk Drive',
    head: 'Magnetic Read/Write Head',
    track: 'Cylinder / Track Number',
    seek_time: 'Total Head Movement (Seek Time)',
    disk_algo: 'Disk Head Scheduling Algorithm',

    // Nav Menus
    benchmark: 'Performance Benchmark',
    history: 'Simulation History',
    learning: 'Learning Hub & Glossary'
  }
};

// Skenario Demo Default
export const DEFAULT_SCENARIOS = {
  activeScenarioId: 'cpu-rush',
  scenarios: [
    {
      id: 'cpu-rush',
      title: 'Headliner Rush Hour',
      category: 'CPU Scheduling',
      description: 'Injeksi 5 penampil bersamaan menjelang prime time. Menguji responsivitas Round Robin vs SRTF Preemptive saat antrean panggung padat.',
      cpuPreset: {
        algorithm: 'RR',
        timeQuantum: 2,
        processes: [
          { id: 'P1', name: 'Sheila On 7', arrivalTime: 0, burstTime: 6, priority: 2 },
          { id: 'P2', name: 'NOAH', arrivalTime: 1, burstTime: 4, priority: 1 },
          { id: 'P3', name: 'Dewa 19', arrivalTime: 2, burstTime: 7, priority: 3 },
          { id: 'P4', name: 'Hindia', arrivalTime: 3, burstTime: 3, priority: 2 },
          { id: 'P5', name: 'Reality Club', arrivalTime: 4, burstTime: 2, priority: 1 },
        ]
      }
    },
    {
      id: 'mem-thrash',
      title: 'VIP Area Crowd Surge',
      category: 'Memory Paging',
      description: 'Pola kedatangan tamu VIP melonjak ekstrem. Menguji anomali Bélády pada FIFO vs keunggulan LRU dan Optimal pada 3-5 frame sofa.',
      memoryPreset: {
        algorithm: 'LRU',
        frameCount: 4,
        referenceString: [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1]
      }
    },
    {
      id: 'deadlock-battle',
      title: 'Soundcheck Mixer Battle',
      category: 'Deadlock & Concurrency',
      description: 'Dua tim teknisi audio dan lighting saling menahan Sound Mixer dan Wireless Mic Pack. Memeragakan Circular Wait pada RAG dan mitigasi Banker.',
      deadlockPreset: {
        resources: [
          { id: 'R1', name: 'Audio Console Mixer', total: 4, available: 1 },
          { id: 'R2', name: 'Wireless Mic Pack', total: 6, available: 2 },
          { id: 'R3', name: 'Lighting Truss Rig', total: 3, available: 0 }
        ],
        processes: [
          { id: 'K1', name: 'Kru Audio Panggung', allocation: [2, 1, 1], max: [3, 2, 2] },
          { id: 'K2', name: 'Kru Tata Cahaya', allocation: [1, 2, 1], max: [2, 3, 2] },
          { id: 'K3', name: 'Kru Visual & LED', allocation: [0, 1, 1], max: [1, 2, 2] }
        ]
      }
    },
    {
      id: 'disk-logistics',
      title: 'Backstage Gear Loading Surge',
      category: 'Disk Scheduling',
      description: 'Permintaan bongkar muat alat panggung di berbagai titik track silinder (0-199). Membandingkan pergerakan arm FCFS, SSTF, SCAN, dan LOOK.',
      diskPreset: {
        algorithm: 'SCAN',
        initialHead: 50,
        direction: 'right', // 'left' | 'right'
        maxTrack: 199,
        requests: [82, 170, 43, 140, 24, 16, 190]
      }
    }
  ]
};

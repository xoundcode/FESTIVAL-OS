import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Cpu,
  Layers,
  ShieldAlert,
  Disc3,
  Search,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  Code2,
  FileQuestion,
  ExternalLink,
  Table,
  Zap
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';

// Comprehensive glossary database
const GLOSSARY_ITEMS = [
  // CPU Scheduling
  {
    id: 'burst-time',
    term: 'Burst Time (BT)',
    analogy: 'Durasi Tampil (Set Duration)',
    category: 'cpu',
    categoryLabel: 'CPU Scheduling',
    definition: 'Waktu eksekusi murni yang dibutuhkan suatu proses pada CPU untuk menyelesaikan komputasinya.',
    formula: 'Total siklus CPU yang dihabiskan proses tanpa jeda I/O.',
    notes: 'Pada festival musik, ini setara dengan durasi penampilan band di panggung utama (misal: 4 menit).'
  },
  {
    id: 'arrival-time',
    term: 'Arrival Time (AT)',
    analogy: 'Waktu Tiba Backstage',
    category: 'cpu',
    categoryLabel: 'CPU Scheduling',
    definition: 'Waktu ketika proses pertama kali masuk ke dalam Ready Queue dan siap dieksekusi oleh CPU.',
    formula: 't saat proses pertama berstatus READY.',
    notes: 'Waktu musisi tiba di backstage dan siap menunggu giliran naik ke panggung.'
  },
  {
    id: 'turnaround-time',
    term: 'Turnaround Time (TAT)',
    analogy: 'Total Waktu di Area Festival',
    category: 'cpu',
    categoryLabel: 'CPU Scheduling',
    definition: 'Total selang waktu dari proses tiba di antrean hingga proses selesai secara penuh.',
    formula: 'TAT = Completion Time (CT) - Arrival Time (AT)',
    notes: 'Dari saat band tiba di gerbang festival hingga selesai turun dari panggung.'
  },
  {
    id: 'waiting-time',
    term: 'Waiting Time (WT)',
    analogy: 'Waktu Mengantre di Tenda Tunggu',
    category: 'cpu',
    categoryLabel: 'CPU Scheduling',
    definition: 'Total waktu yang dihabiskan proses di Ready Queue saat menunggu giliran mendapatkan CPU.',
    formula: 'WT = Turnaround Time (TAT) - Burst Time (BT)',
    notes: 'Waktu band hanya menunggu di backstage tanpa sedang tampil di panggung.'
  },
  {
    id: 'preemption',
    term: 'Preemption (Preemptif)',
    analogy: 'Interupsi Panggung / Turun Paksa',
    category: 'cpu',
    categoryLabel: 'CPU Scheduling',
    definition: 'Kemampuan kernel OS untuk memberhentikan proses yang sedang berjalan di CPU guna memberikan CPU kepada proses berprioritas lebih tinggi.',
    formula: 'Kondisi: Process.state = RUNNING -> READY (Dipaksa oleh Scheduler).',
    notes: 'Band yang sedang manggung diminta jeda sejenak karena ada pengumuman darurat atau artis VIP berprioritas darurat tiba.'
  },
  {
    id: 'convoy-effect',
    term: 'Convoy Effect',
    analogy: 'Efek Konvoi Headliner Panjang',
    category: 'cpu',
    categoryLabel: 'CPU Scheduling',
    definition: 'Fenomena pada FCFS di mana satu proses CPU-bound berdurasi sangat panjang memblokir banyak proses pendek di belakangnya, meningkatkan AWT drastis.',
    formula: 'Terjadi bila proses dengan BT besar tiba di awal (AT terkecil).',
    notes: 'Band rock tampil 10 jam nonstop membuat 10 musisi akustik berdurasi 2 menit harus menunggu berjam-jam.'
  },
  {
    id: 'time-quantum',
    term: 'Time Quantum (Time Slice)',
    analogy: 'Jatah Waktu Slot Rotasi',
    category: 'cpu',
    categoryLabel: 'CPU Scheduling',
    definition: 'Batas durasi waktu tetap yang dialokasikan scheduler Round Robin kepada setiap proses sebelum dilakukan context switch.',
    formula: 'Jika BT > Quantum, proses dipindahkan ke ekor Ready Queue.',
    notes: 'Setiap band hanya boleh membawakan 1 lagu (2 menit) lalu bergantian dengan musisi lain secara melingkar.'
  },
  {
    id: 'starvation-aging',
    term: 'Starvation & Aging',
    analogy: 'Kelaparan Antrean & Penuaan Tiket',
    category: 'cpu',
    categoryLabel: 'CPU Scheduling',
    definition: 'Starvation adalah kondisi proses berprioritas rendah tidak pernah dieksekusi karena proses prioritas tinggi terus berdatangan. Solusinya adalah Aging (menaikkan prioritas seiring lama menunggu).',
    formula: 'Aging: Priority(t) = Priority_awal - k * WaktuMenunggu.',
    notes: 'Musisi lokal tidak pernah tampil karena artis terkenal terus berdatangan, kecuali di-aging sehingga tiket antreannya naik kasta.'
  },

  // Memory & Paging
  {
    id: 'page-frame',
    term: 'Page Frame (Frame)',
    analogy: 'Slot Sofa Area VIP',
    category: 'memory',
    categoryLabel: 'Memori & Paging',
    definition: 'Blok memori fisik berukuran tetap di RAM tempat meletakkan halaman (page) program dari secondary storage.',
    formula: 'Ukuran Frame = Ukuran Page (biasanya 4 KB pada hardware riil).',
    notes: 'Jumlah tempat duduk/sofa terbatas yang tersedia di lounge VIP backstage (misal: 3–6 sofa).'
  },
  {
    id: 'page-hit',
    term: 'Page Hit',
    analogy: 'Tamu VIP Sudah di Sofa',
    category: 'memory',
    categoryLabel: 'Memori & Paging',
    definition: 'Kondisi di mana halaman memori yang diminta oleh CPU sudah berada di dalam frame RAM, sehingga tidak butuh akses disk lambat.',
    formula: 'Hit Ratio (%) = (Total Hits / Total Requests) * 100',
    notes: 'Artis/sponsor VIP yang dipanggil ternyata sudah duduk santai di sofa lounge, tidak perlu dijemput dari luar.'
  },
  {
    id: 'page-fault',
    term: 'Page Fault',
    analogy: 'Sofa Penuh / Tamu Harus Dijemput',
    category: 'memory',
    categoryLabel: 'Memori & Paging',
    definition: 'Interupsi hardware ketika proses mengakses halaman yang belum ada di RAM fisik, memaksa OS mengambilnya dari disk ke frame.',
    formula: 'Fault Ratio (%) = (Total Faults / Total Requests) * 100',
    notes: 'Tamu VIP belum ada di sofa lounge; panitia harus mencari sofa kosong atau mengeviksi tamu lama keluar lounge.'
  },
  {
    id: 'belady-anomaly',
    term: "Bélády's Anomaly",
    analogy: 'Anomali Sofa Bélády',
    category: 'memory',
    categoryLabel: 'Memori & Paging',
    definition: 'Fenomena paradoks pada algoritma pergantian halaman non-stack (khususnya FIFO) di mana penambahan kapasitas frame fisik justru menghasilkan jumlah Page Fault lebih banyak.',
    formula: 'Faults(N+1 frames) > Faults(N frames) pada deret tertentu (misal: 1,2,3,4,1,2,5,1,2,3,4,5).',
    notes: 'Panitia menambah sofa dari 3 jadi 4 dengan aturan FIFO, anehnya tamu VIP malah lebih sering diusir bolak-balik.'
  },
  {
    id: 'thrashing',
    term: 'Thrashing',
    analogy: 'Kepanikan Eviksi Massal',
    category: 'memory',
    categoryLabel: 'Memori & Paging',
    definition: 'Kondisi kegagalan performa di mana sistem operasi menghabiskan lebih banyak waktu melakukan swapping/page replacement daripada mengeksekusi instruksi berguna.',
    formula: 'Terjadi saat Total Pages yang dibutuhkan melebihi total Frame fisik.',
    notes: 'Panitia festival sibuk mondar-mandir mengusir dan menaruh kursi tamu sampai panggung konser terbengkalai tanpa musik.'
  },

  // Deadlock & Synchronization
  {
    id: 'coffman-conditions',
    term: '4 Kondisi Coffman (Deadlock)',
    analogy: '4 Syarat Kebuntuan Panggung',
    category: 'deadlock',
    categoryLabel: 'Deadlock & Concurrency',
    definition: 'Empat kondisi mutlak yang harus terpenuhi secara simultan agar deadlock terjadi: Mutual Exclusion, Hold & Wait, No Preemption, dan Circular Wait.',
    formula: 'Deadlock = Mutex ∧ HoldAndWait ∧ NoPreempt ∧ CircularWait.',
    notes: 'Kru A memegang mixer menunggu mic kru B, sementara kru B memegang mic menunggu kabel kru C, yang menunggu mixer kru A.'
  },
  {
    id: 'bankers-algo',
    term: "Banker's Algorithm",
    analogy: 'Protokol Validasi Safety Banker',
    category: 'deadlock',
    categoryLabel: 'Deadlock & Concurrency',
    definition: 'Algoritma deadlock avoidance karya Edsger Dijkstra yang menguji apakah alokasi sumber daya menjaga sistem dalam Safe State sebelum permintaan disetujui.',
    formula: 'Kondisi Safe: Terdapat Safe Sequence P_1, P_2, ... P_n di mana Need_i <= Work + Allocation_sebelumnya.',
    notes: 'Manajer logistik hanya meminjamkan sisa stok amplifier jika ada jaminan pasti seluruh band bisa menyelesaikan jadwal tanpa macet.'
  },
  {
    id: 'race-condition',
    term: 'Race Condition',
    analogy: 'Perebutan Kenop Master Volume',
    category: 'deadlock',
    categoryLabel: 'Deadlock & Concurrency',
    definition: 'Situasi di mana beberapa proses atau thread mengakses dan memodifikasi data bersama secara konkuren tanpa sinkronisasi, sehingga hasil akhir tergantung urutan eksekusi acak.',
    formula: 'Critical Section diakses oleh N > 1 thread secara bersamaan.',
    notes: 'Dua kru sound system memutar master fader volume secara bersamaan tanpa izin, memicu distorsi suara speaker 135 dB overload.'
  },
  {
    id: 'mutex-lock',
    term: 'Mutex (Mutual Exclusion Lock)',
    analogy: 'Kunci Gembok Mixer Audio',
    category: 'deadlock',
    categoryLabel: 'Deadlock & Concurrency',
    definition: 'Mekanisme sinkronisasi biner kepemilikan tunggal (ownership). Hanya satu thread yang memegang kunci yang boleh memasuki Critical Section.',
    formula: 'Operasi: acquire() -> [Critical Section] -> release().',
    notes: 'Hanya kru pemegang kunci gembok konsol mixer yang boleh mengatur fader. Kru lain harus antre di tenda tunggu.'
  },
  {
    id: 'counting-semaphore',
    term: 'Counting Semaphore',
    analogy: 'Kupon Antrean Wireless Mic',
    category: 'deadlock',
    categoryLabel: 'Deadlock & Concurrency',
    definition: 'Variabel integer terproteksi yang digunakan untuk mengontrol akses bersama ke sekumpulan sumber daya dengan jumlah kuota terbatas (N unit).',
    formula: 'Operasi atomik: wait(S) [S--] dan signal(S) [S++].',
    notes: 'Ada 3 wireless mic di festival. Kru harus mengambil 1 kupon (wait). Jika kupon habis (0), kru harus menunggu ada mic dikembalikan (signal).'
  },

  // Disk Scheduling
  {
    id: 'cylinder-track',
    term: 'Cylinder & Track',
    analogy: 'Lintasan Panggung Logistik',
    category: 'disk',
    categoryLabel: 'Disk Scheduling',
    definition: 'Lingkaran konsentris pada piringan magnetik hard drive (nomor trek 0 hingga batas maksimum, misal 199) tempat data disimpan secara fisik.',
    formula: 'Jarak Gerak = |Trek_Target - Trek_Saat_Ini|.',
    notes: 'Posisi lokasi panggung atau gudang di area festival dari pintu gerbang 0 hingga panggung terjauh nomor 199.'
  },
  {
    id: 'seek-time',
    term: 'Seek Time & Total Seek',
    analogy: 'Waktu Tempuh Crane Logistik',
    category: 'disk',
    categoryLabel: 'Disk Scheduling',
    definition: 'Waktu yang dibutuhkan lengan mekanis disk (head arm) untuk berpindah dari silinder saat ini ke silinder target yang diminta.',
    formula: 'Total Seek = sum(|Track_{i} - Track_{i-1}|).',
    notes: 'Total jarak kilometer yang ditempuh truk forklift dalam mengantar perlengkapan ke berbagai panggung konser.'
  },
  {
    id: 'scan-elevator',
    term: 'SCAN (Elevator Algorithm)',
    analogy: 'Lift Crane Bolak-Balik Penuh',
    category: 'disk',
    categoryLabel: 'Disk Scheduling',
    definition: 'Algoritma penjadwalan disk di mana head bergerak ke satu arah melayani seluruh permintaan hingga mencapai trek ujung piringan (0 atau Max), lalu membalikkan arah.',
    formula: 'Head melaju ke batas ekstrem (0 atau 199) sebelum berbalik arah.',
    notes: 'Truk logistik menyisir dari panggung 50 ke ujung gerbang festival 199 melayani pesanan di jalurnya, lalu berbalik ke panggung 0.'
  },
  {
    id: 'look-algorithm',
    term: 'LOOK Algorithm',
    analogy: 'Crane Cerdas (Berbalik di Pesanan Terakhir)',
    category: 'disk',
    categoryLabel: 'Disk Scheduling',
    definition: 'Varian optimasi dari SCAN di mana head hanya bergerak sejauh permintaan terakhir pada arah aktif, lalu segera berbalik arah tanpa menyentuh trek ujung fisik.',
    formula: 'Head berbalik tepat pada min(requests) atau max(requests).',
    notes: 'Truk logistik tidak perlu pergi sampai batas panggung 199 jika pesanan terjauh ada di panggung 150; truk langsung berbalik menghemat bahan bakar.'
  },
  {
    id: 'sstf-starvation',
    term: 'SSTF (Shortest Seek Time First)',
    analogy: 'Antrean Titik Terdekat',
    category: 'disk',
    categoryLabel: 'Disk Scheduling',
    definition: 'Algoritma yang melayani permintaan terdekat dari posisi head saat ini. Sangat efisien, namun rentan menimbulkan starvation pada permintaan yang posisinya jauh.',
    formula: 'Pilih req_k yang meminimalkan |Track_k - Current_Track|.',
    notes: 'Forklift terus melayani panggung yang berdekatan dengan gudang, sehingga panggung ujung bukit tidak pernah mendapatkan kiriman genset.'
  }
];

// Deep-dive modules content
const THEORY_MODULES = [
  {
    id: 'cpu',
    title: 'Modul 01: Penjadwalan Panggung Utama (CPU Scheduling)',
    icon: Cpu,
    color: 'text-[#F47558] border-[#F47558]/30',
    analogyBanner: 'Panggung Utama Konser = Central Processing Unit (CPU) | Lineup Musisi = Proses dalam Ready Queue',
    summary: 'Bagaimana sistem operasi mengatur giliran eksekusi ribuan proses menggunakan satu atau lebih unit pemrosesan CPU secara adil, efisien, dan responsif.',
    concepts: [
      {
        heading: '1. Spektrum Preemptive vs Non-Preemptive',
        content:
          'Dalam penjadwalan Non-Preemptive (seperti FCFS, SJF non-preemptive, dan Priority non-preemptive), sekali sebuah proses menguasai CPU, ia tidak dapat dihentikan oleh scheduler hingga selesai atau melakukan operasi I/O secara sukarela. Sebaliknya, pada mode Preemptive (seperti SRTF, Preemptive Priority, dan Round Robin), kernel dapat menyela (interupsi) proses yang sedang berjalan untuk mengembalikan CPU ke antrean demi mengeksekusi proses yang lebih mendesak.'
      },
      {
        heading: '2. Convoy Effect & Kelemahan FCFS',
        content:
          'First-Come, First-Served (FCFS) adalah algoritma paling sederhana: proses yang tiba duluan dilayani duluan. Namun, jika proses berdurasi besar (CPU-bound) tiba lebih awal, proses-proses kecil (I/O-bound) di belakangnya tertahan sangat lama. Ini disebut Convoy Effect, yang menyebabkan Average Waiting Time (AWT) melonjak tinggi.'
      },
      {
        heading: '3. Round Robin & Optimasi Time Quantum',
        content:
          'Round Robin dirancang untuk lingkungan time-sharing. Setiap proses diberi jatah waktu tetap (Time Quantum / Slice). Jika quantum terlalu besar, Round Robin berperilaku seperti FCFS. Jika quantum terlalu kecil, overhead context switch menjadi dominan dan menurunkan performa throughput sistem secara signifikan. Nilai optimal biasanya mencakup 80% dari burst time proses umum.'
      },
      {
        heading: '4. Starvation & Solusi Aging',
        content:
          'Pada Priority Scheduling dan SJF/SRTF, proses dengan prioritas rendah atau burst time panjang dapat mengalami Starvation (kelaparan), yaitu tidak pernah mendapatkan alokasi CPU karena proses baru yang lebih menguntungkan terus berdatangan. Solusi formalnya adalah Aging: meningkatkan prioritas proses secara bertahap seiring berjalannya waktu proses tersebut menunggu di antrean.'
      }
    ],
    formulas: [
      { label: 'Completion Time (CT)', desc: 'Waktu ketika proses selesai dieksekusi secara penuh.' },
      { label: 'Turnaround Time (TAT)', desc: 'TAT = CT - AT (Total durasi proses berada di sistem).' },
      { label: 'Waiting Time (WT)', desc: 'WT = TAT - BT (Total waktu murni menunggu di Ready Queue).' },
      { label: 'CPU Utilization (%)', desc: '[(Total Waktu CPU Sibuk) / (Total Waktu Simulasi)] × 100%' }
    ],
    simulatorLink: '/cpu-scheduler'
  },
  {
    id: 'memory',
    title: 'Modul 02: Manajemen Area VIP & Tenant (RAM Paging)',
    icon: Layers,
    color: 'text-[#FAB982] border-[#FAB982]/30',
    analogyBanner: 'Sofa Tenda Lounge VIP Backstage = Page Frames RAM | Tamu Undangan = Virtual Pages',
    summary: 'Bagaimana virtual memory mengizinkan eksekusi proses besar di memori fisik terbatas melalui teknik paging dan algoritma pergantian halaman (Page Replacement).',
    concepts: [
      {
        heading: '1. Arsitektur Paging & Page Fault Mechanism',
        content:
          'Memori fisik dibagi menjadi blok-blok berukuran tetap yang disebut Frames, sedangkan memori logis dibagi menjadi Pages berukuran sama. Ketika CPU merujuk alamat virtual yang halaman-nya belum berada di dalam RAM, perangkat keras Memory Management Unit (MMU) memicu Page Fault Trap. OS menangani trap ini dengan mengambil halaman dari disk ke frame kosong di RAM.'
      },
      {
        heading: '2. Evaluasi Algoritma: FIFO, LRU, dan Optimal (OPT)',
        content:
          'FIFO mengganti halaman tertua yang pertama kali masuk ke RAM. LRU (Least Recently Used) mengganti halaman yang paling lama tidak diakses di masa lalu (berbasis prinsip lokalitas referensi). Optimal (OPT / Bélády Min) mengganti halaman yang tidak akan digunakan untuk durasi terlama di masa depan—ini adalah algoritma teoritis batas performa terbaik yang tidak dapat diimplementasikan sempurna secara real-time.'
      },
      {
        heading: "3. Anomali Bélády (Bélády's Anomaly)",
        content:
          'Secara intuitif, menambah jumlah frame fisik seharusnya selalu menurunkan atau menyamakan jumlah page fault. Namun, Laszlo Bélády pada tahun 1969 membuktikan bahwa pada FIFO, terdapat string referensi tertentu di mana menambah kapasitas frame fisik justru memperbanyak jumlah Page Fault! Algoritma stack (seperti LRU dan OPT) kebal terhadap anomali ini karena himpunan halaman pada N frame selalu merupakan subset dari himpunan halaman pada N+1 frame.'
      },
      {
        heading: '4. Thrashing & Konsep Working Set',
        content:
          'Jika suatu proses tidak memiliki cukup frame untuk menampung halaman-halaman yang sedang aktif dibutuhkannya (Working Set), proses tersebut akan terus menerus mengalami page fault. Akibatnya, CPU menghabiskan 90%+ waktunya hanya untuk paging I/O alih-alih mengeksekusi komputasi. Fenomena ini disebut Thrashing.'
      }
    ],
    formulas: [
      { label: 'Page Hit Ratio (%)', desc: '(Total Page Hits / Total Page References) × 100%' },
      { label: 'Page Fault Ratio (%)', desc: '(Total Page Faults / Total Page References) × 100%' },
      { label: 'Karakteristik Stack Algo', desc: 'B(t, n) ⊆ B(t, n+1) menjamin tidak terjadi Anomali Bélády.' }
    ],
    simulatorLink: '/memory-paging'
  },
  {
    id: 'deadlock',
    title: 'Modul 03: Manajemen Alat Panggung, Deadlock & Sinkronisasi',
    icon: ShieldAlert,
    color: 'text-amber-400 border-amber-500/30',
    analogyBanner: 'Peminjaman Mixer/Mic/Truss Antar Kru = Resource Allocation | Master Fader = Critical Section',
    summary: 'Mekanisme pencegahan kebuntuan circular wait (Deadlock) dan perlindungan data bersama terhadap race condition menggunakan primitif sinkronisasi Mutex dan Semaphore.',
    concepts: [
      {
        heading: '1. 4 Syarat Terjadinya Deadlock (Kondisi Coffman)',
        content:
          'Deadlock terjadi jika dan hanya jika keempat kondisi ini berlangsung simultan: (1) Mutual Exclusion (sumber daya tidak bisa dibagi), (2) Hold and Wait (proses memegang sumber daya sambil meminta yang lain), (3) No Preemption (sumber daya tidak bisa dirampas paksa), dan (4) Circular Wait (rantai tertutup permintaan proses P0 -> P1 -> P2 -> P0).'
      },
      {
        heading: "2. Deadlock Avoidance: Algoritma Banker (Edsger Dijkstra)",
        content:
          "Algoritma Banker memvalidasi status alokasi sebelum sumber daya diserahkan. Sistem dinyatakan dalam Safe State jika terdapat sedikitnya satu Safe Sequence di mana semua proses dapat menyelesaikan eksekusinya menggunakan sumber daya yang tersedia saat ini ditambah sumber daya yang akan dilepaskan oleh proses sebelumnya. Jika permintaan memicu Unsafe State, proses harus menunggu."
      },
      {
        heading: '3. Masalah Bersama: Race Condition & Critical Section',
        content:
          'Critical Section adalah bagian kode program yang mengakses variabel atau perangkat bersama. Tanpa mekanisme sinkronisasi, eksekusi konkuren yang tumpang tindih dapat menyebabkan Race Condition—kondisi di mana integritas data rusak karena hasil akhir bergantung pada giliran acak thread.'
      },
      {
        heading: '4. Primitif Sinkronisasi: Mutex vs Counting Semaphore',
        content:
          'Mutex (Mutual Exclusion Lock) bersifat biner dan memiliki kepemilikan ketat: hanya thread yang memanggil acquire() yang berhak memanggil release(). Counting Semaphore mengelola kolam sumber daya terbatas dengan nilai integer kuota S: operasi wait(S) mengurangi kuota, sedangkan signal(S) menambah kuota.'
      }
    ],
    formulas: [
      { label: 'Matrix Need', desc: 'Need[i][j] = Max[i][j] - Allocation[i][j]' },
      { label: 'Kondisi Safe State', desc: 'Terdapat urutan P_1..P_n di mana Need_i <= Available' },
      { label: 'Operasi Mutex', desc: 'Lock(mutex) -> [Critical Section Aman] -> Unlock(mutex)' },
      { label: 'Operasi Semaphore', desc: 'wait(S): while(S<=0) sleep; S--; signal(S): S++; wakeup();' }
    ],
    simulatorLink: '/deadlock'
  },
  {
    id: 'disk',
    title: 'Modul 04: Antrean Logistik & Penjadwalan Disk (Disk Scheduling)',
    icon: Disc3,
    color: 'text-[#CFA07E] border-[#CFA07E]/30',
    analogyBanner: 'Crane & Truk Forklift Logistik = Head Arm Disk | Titik Panggung 0–199 = Cylinder Tracks',
    summary: 'Optimasi pergerakan head mekanis disk storage untuk meminimalkan seek distance dan waktu respon antrean I/O disk menggunakan algoritma FCFS, SSTF, SCAN, dan LOOK.',
    concepts: [
      {
        heading: '1. Komponen Akses Disk & Dominasi Seek Time',
        content:
          'Waktu akses disk terdiri dari Seek Time (waktu pergerakan head ke silinder target), Rotational Latency (waktu menunggu sektor berputar ke bawah head), dan Transfer Time. Dari ketiganya, Seek Time adalah komponen mekanis paling lambat. Algoritma penjadwalan disk bertugas menyusun urutan antrean agar total seek distance sekecil mungkin.'
      },
      {
        heading: '2. FCFS vs Shortest Seek Time First (SSTF)',
        content:
          'FCFS melayani permintaan sesuai urutan kedatangan tanpa optimasi jarak, menghasilkan lintasan head bolak-balik yang sangat boros energi. SSTF memilih permintaan yang lokasinya paling dekat dengan posisi head saat ini, memangkas seek distance secara dramatis. Namun, SSTF dapat menyebabkan starvation pada permintaan yang letaknya jauh di tepi disk.'
      },
      {
        heading: '3. Algoritma Elevator: SCAN vs LOOK',
        content:
          'SCAN meniru lift: head bergerak ke satu arah melayani seluruh permintaan hingga mencapai batas fisik disk (trek 0 atau batas atas 199), lalu membalikkan arah untuk melayani permintaan sebaliknya. LOOK mengoptimalkan SCAN dengan cara tidak melaju sampai ujung fisik piringan, melainkan hanya bergerak sejauh permintaan paling luar pada arah tersebut, lalu langsung berbalik arah.'
      },
      {
        heading: '4. C-SCAN & C-LOOK (Circular Variants)',
        content:
          'Untuk memberikan waktu tunggu yang lebih seragam antar silinder, varian Circular (C-SCAN dan C-LOOK) hanya melayani permintaan saat bergerak ke satu arah. Setelah mencapai ujung pesanan, head langsung kembali ke titik awal tanpa melayani permintaan dalam perjalanan pulangnya.'
      }
    ],
    formulas: [
      { label: 'Total Head Movement', desc: 'Total Seek = sum(|Track_i - Track_{i-1}|)' },
      { label: 'Average Seek Time', desc: 'Total Seek / Jumlah Total Permintaan (Tracks/Req)' },
      { label: 'Batas SCAN vs LOOK', desc: 'SCAN mengunjungi track 0/199, LOOK berbalik pada min/max request.' }
    ],
    simulatorLink: '/disk-scheduler'
  }
];

// Algorithm comparison matrix
const ALGORITHM_MATRIX = [
  // CPU
  {
    name: 'FCFS (First-Come, First-Served)',
    module: 'CPU Scheduling',
    type: 'Non-Preemptive',
    pros: 'Implementasi sangat sederhana, tanpa overhead context switch berlebih, bebas dari starvation.',
    cons: 'Convoy Effect tinggi bila proses awal berdurasi besar; AWT cenderung sangat buruk.',
    festivalAnalogy: 'Musisi tampil murni sesuai urutan kedatangan registrasi di pos keamanan.'
  },
  {
    name: 'SJF (Shortest Job First - NP)',
    module: 'CPU Scheduling',
    type: 'Non-Preemptive',
    pros: 'Menghasilkan Average Waiting Time (AWT) minimum di antara seluruh algoritma non-preemptive.',
    cons: 'Sulit mengetahui burst time masa depan; rentan starvation pada proses panjang.',
    festivalAnalogy: 'Musisi dengan lagu paling singkat dipersilakan naik panggung lebih dulu.'
  },
  {
    name: 'SRTF (Shortest Remaining Time First)',
    module: 'CPU Scheduling',
    type: 'Preemptive',
    pros: 'Memberikan nilai AWT paling optimal; respon sangat cepat untuk proses-proses pendek.',
    cons: 'Overhead context switch tinggi; starvation parah bagi proses CPU-bound berdurasi besar.',
    festivalAnalogy: 'Musisi yang sisa lagunya paling sedikit boleh menyela penampil yang sedang manggung.'
  },
  {
    name: 'Priority Scheduling (NP & Preemptive)',
    module: 'CPU Scheduling',
    type: 'Bisa NP atau Preemptive',
    pros: 'Mendukung pemrosesan berbasis urgensi atau kepentingan bisnis/sistem secara presisi.',
    cons: 'Proses prioritas rendah dapat mengalami starvation abadi jika tidak diterapkan teknik Aging.',
    festivalAnalogy: 'Artis bintang tamu VIP utama selalu mendapat hak tampil mendahului band lokal.'
  },
  {
    name: 'Round Robin (RR)',
    module: 'CPU Scheduling',
    type: 'Preemptive (Time Slice)',
    pros: 'Sangat adil (fairness optimal), respon interaktif cepat, mutlak bebas dari starvation.',
    cons: 'Performa sangat sensitif terhadap nilai Time Quantum; AWT sering kali lebih tinggi dari SJF.',
    festivalAnalogy: 'Setiap musisi bergantian tampil 1 lagu (2 menit) secara melingkar di panggung.'
  },

  // Memory
  {
    name: 'FIFO (First-In, First-Out)',
    module: 'Memory Paging',
    type: 'Page Replacement',
    pros: 'Sangat mudah diimplementasikan dengan struktur data antrean (queue) sederhana.',
    cons: 'Tidak mempertimbangkan frekuensi atau waktu akses; rentan terhadap Anomali Bélády.',
    festivalAnalogy: 'Tamu VIP yang paling awal duduk di sofa adalah yang pertama kali diusir keluar.'
  },
  {
    name: 'LRU (Least Recently Used)',
    module: 'Memory Paging',
    type: 'Stack Algorithm',
    pros: 'Mendekati performa optimal dengan memanfaatkan lokalitas waktu; kebal Anomali Bélády.',
    cons: 'Butuh dukungan hardware khusus (counter/aging registers) untuk tracking waktu akses.',
    festivalAnalogy: 'Tamu VIP yang paling lama tidak bersuara/tidak aktif diusir saat sofa penuh.'
  },
  {
    name: 'Optimal (OPT / Bélády Min)',
    module: 'Memory Paging',
    type: 'Theoretical Benchmark',
    pros: 'Menghasilkan jumlah Page Fault terendah secara matematis untuk kapasitas frame berapapun.',
    cons: 'Tidak dapat diimplementasikan nyata pada OS umum karena membutuhkan pengetahuan masa depan.',
    festivalAnalogy: 'Panitia cenayang yang tahu pasti siapa tamu yang paling lama tidak akan datang lagi.'
  },

  // Deadlock & Concurrency
  {
    name: "Banker's Algorithm",
    module: 'Deadlock Handling',
    type: 'Avoidance (Dijkstra)',
    pros: 'Menjamin sistem tidak akan pernah memasuki kondisi deadlock; utilisasi resource lebih fleksibel.',
    cons: 'Memerlukan deklarasi alokasi maksimum di awal; overhead komputasi verifikasi safe state.',
    festivalAnalogy: 'Manajer logistik hanya meminjamkan alat jika ada garansi semua kru bisa selesai.'
  },
  {
    name: 'Mutex & Counting Semaphore',
    module: 'Sinkronisasi Proses',
    type: 'Concurrency Primitives',
    pros: 'Mencegah race condition secara mutlak; melindungi data bersama dan sumber daya terbatas.',
    cons: 'Rentan priority inversion atau deadlock jika urutan acquire dan release tidak teratur.',
    festivalAnalogy: 'Kunci gembok konsol mixer dan sistem kupon antrean terbatas wireless mic.'
  },

  // Disk
  {
    name: 'Disk FCFS',
    module: 'Disk Scheduling',
    type: 'FIFO Queue',
    pros: 'Sangat sederhana, tidak ada manipulasi antrean, bebas dari kondisi starvation.',
    cons: 'Total jarak pergerakan head sangat boros; efisiensi seek time sangat rendah.',
    festivalAnalogy: 'Truk logistik mengantar barang sesuai urutan panggilan tanpa melihat lokasi panggung.'
  },
  {
    name: 'SSTF (Shortest Seek Time First)',
    module: 'Disk Scheduling',
    type: 'Greedy Local Search',
    pros: 'Memangkas total seek distance secara signifikan dibanding FCFS; throughput tinggi.',
    cons: 'Tenggelam dalam lokalitas; permintaan yang berada di silinder jauh mengalami starvation.',
    festivalAnalogy: 'Truk forklift selalu menuju panggung terdekat berikutnya, panggung jauh terabaikan.'
  },
  {
    name: 'SCAN (Elevator Algorithm)',
    module: 'Disk Scheduling',
    type: 'Boundary Sweep',
    pros: 'Pergerakan head teratur bolak-balik; bebas starvation dan waktu tunggu lebih stabil.',
    cons: 'Harus melaju hingga batas ekstrem silinder fisik (0 atau 199) meskipun tidak ada permintaan di tepi.',
    festivalAnalogy: 'Lift kargo yang menyapu panggung bolak-balik dari gerbang 0 hingga gerbang ujung 199.'
  },
  {
    name: 'LOOK Algorithm',
    module: 'Disk Scheduling',
    type: 'Optimized Sweep',
    pros: 'Menghilangkan perjalanan sia-sia ke tepi fisik piringan; seek time lebih efisien dari SCAN.',
    cons: 'Implementasi sedikit lebih rumit karena harus memantau nilai min/max dari antrean aktif.',
    festivalAnalogy: 'Truk kargo berbalik arah tepat di panggung pesanan terjauh tanpa menyentuh batas luar.'
  }
];

export default function LearningHubPage() {
  const { isFestival } = useAppContext();

  // Active view tab: 'theory' | 'glossary' | 'comparison'
  const [activeTab, setActiveTab] = useState('theory');
  const [activeTheoryModule, setActiveTheoryModule] = useState('cpu');

  // Glossary filter & search
  const [glossarySearch, setGlossarySearch] = useState('');
  const [glossaryCategory, setGlossaryCategory] = useState('all');

  // Filtered glossary
  const filteredGlossary = useMemo(() => {
    return GLOSSARY_ITEMS.filter(item => {
      const matchCat = glossaryCategory === 'all' || item.category === glossaryCategory;
      const query = glossarySearch.toLowerCase().trim();
      const matchQuery =
        !query ||
        item.term.toLowerCase().includes(query) ||
        item.analogy.toLowerCase().includes(query) ||
        item.definition.toLowerCase().includes(query) ||
        (item.notes && item.notes.toLowerCase().includes(query));
      return matchCat && matchQuery;
    });
  }, [glossarySearch, glossaryCategory]);

  const currentTheory = THEORY_MODULES.find(m => m.id === activeTheoryModule) || THEORY_MODULES[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="relative border-b border-white/10 pb-6">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-2.5 py-0.5 text-[10px] font-mono tracking-widest uppercase bg-[#F47558]/10 text-[#F47558] border border-[#F47558]/20 rounded-sm">
                AKADEMIK & ANALOGI // LEARNING HUB
              </span>
              <span className="text-xs font-mono text-zinc-500">
                Dokumentasi Teori Sistem Operasi
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wider text-[#E6DED5]">
              {isFestival ? 'Pusat Teori & Pedoman FestivalOS' : 'Pusat Pembelajaran & Konsep Kernel OS'}
            </h1>
            <p className="text-sm text-zinc-400 mt-1 max-w-3xl font-body">
              {isFestival
                ? 'Jembatan pemahaman konseptual antara tantangan logistik festival musik panggung terbuka dengan prinsip-prinsip fundamental ilmu komputer dan rekayasa Sistem Operasi.'
                : 'Panduan referensi akademik komprehensif mencakup Penjadwalan CPU, Manajemen Memori Paging & Anomali Bélády, Deadlock & Sinkronisasi Mutex/Semaphore, serta Penjadwalan Disk.'}
            </p>
          </div>

          <div className="flex items-center gap-3 lg:shrink-0 lg:ml-6">
            <Link
              to="/benchmark"
              className="flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-mono bg-[#1B1B1D] text-[#E6DED5] border border-white/10 hover:border-[#F47558]/50 hover:text-[#F47558] rounded-sm transition-colors whitespace-nowrap"
            >
              <span>Perbandingan Performa</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto border-b border-white/5 pb-px">
          {[
            { id: 'theory', label: 'Modul Teori & Analogi', icon: BookOpen },
            { id: 'glossary', label: 'Glosarium Istilah Interaktif', icon: FileQuestion },
            { id: 'comparison', label: 'Matriks Komparasi Algoritma', icon: Table }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono uppercase tracking-wider border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-[#F47558] text-[#F47558] bg-[#F47558]/5 font-bold'
                    : 'border-transparent text-zinc-400 hover:text-[#E6DED5] hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: THEORY MODULES */}
      {activeTab === 'theory' && (
        <div className="space-y-6">
          {/* Module Selector Pill Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {THEORY_MODULES.map(m => {
              const Icon = m.icon;
              const isSelected = activeTheoryModule === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setActiveTheoryModule(m.id)}
                  className={`flex items-center gap-4 p-5 rounded-sm border text-left transition-all ${
                    isSelected
                      ? 'bg-[#18181B] border-[#F47558] shadow-sm'
                      : 'bg-[#131315] border-white/10 hover:border-white/20 hover:bg-[#151518]'
                  }`}
                >
                  <div className={`p-2.5 rounded-sm bg-[#1B1B1D] border border-white/5 ${isSelected ? 'text-[#F47558]' : 'text-zinc-400'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase block truncate">
                      {m.id.toUpperCase()} MODULE
                    </span>
                    <span className={`font-display text-xs uppercase font-bold block truncate ${isSelected ? 'text-[#E6DED5]' : 'text-zinc-300'}`}>
                      {m.title.split(':')[1]?.trim() || m.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Module Card */}
          <div className="bg-[#131315] border border-white/10 rounded-sm p-6 space-y-6">
            {/* Analogy & Title Banner */}
            <div className="space-y-2">
              <div className="p-3 bg-[#1B1B1D] border-l-4 border-[#F47558] rounded-r-sm flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-[#F47558] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#F47558] block">
                    PETA ANALOGI FESTIVAL // CONCEPTUAL MAPPING
                  </span>
                  <p className="text-xs sm:text-sm font-mono text-[#E6DED5] mt-0.5">
                    {currentTheory.analogyBanner}
                  </p>
                </div>
              </div>

              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pt-3">
                <h2 className="font-display text-xl sm:text-2xl font-bold uppercase tracking-wider text-[#E6DED5] leading-snug">
                  {currentTheory.title}
                </h2>
                <Link
                  to={currentTheory.simulatorLink}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono bg-[#F47558] hover:bg-[#FFB4A3] text-[#0E0E10] font-bold rounded-sm transition-colors self-start xl:shrink-0"
                >
                  <span>Buka Simulator Praktikum</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <p className="text-sm text-zinc-400 font-body leading-relaxed">
                {currentTheory.summary}
              </p>
            </div>

            {/* Core Technical Concepts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {currentTheory.concepts.map((concept, idx) => (
                <div
                  key={idx}
                  className="p-5 bg-[#0E0E10] border border-white/5 hover:border-white/15 rounded-sm space-y-3 transition-colors"
                >
                  <h3 className="font-display text-sm uppercase font-bold text-[#FAB982] tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FAB982] shrink-0" />
                    <span>{concept.heading}</span>
                  </h3>
                  <p className="text-xs text-zinc-400 font-body leading-[1.8]">
                    {concept.content}
                  </p>
                </div>
              ))}
            </div>

            {/* Mathematical Formulas & Rules */}
            <div className="p-4 bg-[#1B1B1D]/60 border border-white/10 rounded-sm space-y-3">
              <h4 className="font-mono text-xs uppercase tracking-wider text-[#E6DED5] flex items-center gap-2">
                <Code2 className="w-4 h-4 text-[#F47558]" />
                <span>Formulasi Matematis & Metrik Evaluasi:</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {currentTheory.formulas.map((form, idx) => (
                  <div key={idx} className="p-3 bg-[#0E0E10] border border-white/5 rounded-sm space-y-1">
                    <span className="text-xs font-mono font-bold text-[#F47558] block">
                      {form.label}
                    </span>
                    <span className="text-[11px] font-mono text-zinc-400 block">
                      {form.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE GLOSSARY */}
      {activeTab === 'glossary' && (
        <div className="space-y-6">
          {/* Glossary Filter & Search Bar */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 bg-[#131315] border border-white/10 rounded-sm">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'Semua Kategori' },
                { id: 'cpu', label: 'CPU Scheduling' },
                { id: 'memory', label: 'Memori & Paging' },
                { id: 'deadlock', label: 'Deadlock & Mutex' },
                { id: 'disk', label: 'Disk Scheduling' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setGlossaryCategory(cat.id)}
                  className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider rounded-sm transition-all ${
                    glossaryCategory === cat.id
                      ? 'bg-[#F47558] text-[#0E0E10] font-bold shadow-sm'
                      : 'bg-[#1B1B1D] text-zinc-400 hover:text-[#E6DED5] border border-white/5'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative sm:w-72">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Cari istilah, formula, analogi..."
                value={glossarySearch}
                onChange={e => setGlossarySearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs font-mono bg-[#1B1B1D] border border-white/10 rounded-sm text-[#E6DED5] placeholder-zinc-600 focus:outline-none focus:border-[#F47558]/50"
              />
            </div>
          </div>

          {/* Glossary Grid */}
          {filteredGlossary.length === 0 ? (
            <div className="text-center py-16 bg-[#131315] border border-dashed border-white/10 rounded-sm">
              <FileQuestion className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
              <h3 className="font-display text-lg uppercase text-[#E6DED5]">
                Istilah Tidak Ditemukan
              </h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto font-mono">
                Tidak ada entri glosarium yang cocok dengan kata kunci pencarian Anda.
              </p>
              <button
                onClick={() => {
                  setGlossarySearch('');
                  setGlossaryCategory('all');
                }}
                className="mt-4 px-3 py-1.5 text-xs font-mono bg-[#1B1B1D] text-[#F47558] border border-[#F47558]/30 rounded-sm"
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGlossary.map(item => (
                <div
                  key={item.id}
                  className="bg-[#131315] hover:bg-[#161619] border border-white/10 hover:border-[#F47558]/40 rounded-sm p-4 space-y-3 flex flex-col justify-between transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 text-[9px] font-mono tracking-wider uppercase bg-[#1B1B1D] text-[#FAB982] border border-white/10 rounded-sm">
                        {item.categoryLabel}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold uppercase tracking-wider text-[#E6DED5]">
                      {item.term}
                    </h3>

                    <div className="p-2 bg-[#0E0E10] border-l-2 border-[#F47558] rounded-r-sm">
                      <span className="text-[10px] font-mono text-zinc-500 uppercase block">
                        Analogi Festival:
                      </span>
                      <span className="text-xs font-mono font-bold text-[#F47558]">
                        {item.analogy}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-400 font-body leading-relaxed">
                      {item.definition}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/5">
                    {item.formula && (
                      <div className="p-2 bg-[#1B1B1D] rounded-sm font-mono text-[11px] text-zinc-300">
                        <span className="text-[9px] text-zinc-500 uppercase block">Aturan / Formula:</span>
                        <code className="text-[#FAB982]">{item.formula}</code>
                      </div>
                    )}
                    {item.notes && (
                      <p className="text-[11px] text-zinc-500 font-body italic">
                        "{item.notes}"
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ALGORITHM COMPARISON MATRIX */}
      {activeTab === 'comparison' && (
        <div className="space-y-6">
          <div className="bg-[#131315] border border-white/10 rounded-sm p-6 space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold uppercase tracking-wider text-[#E6DED5]">
                Matriks Komparasi Karakteristik Algoritma
              </h2>
              <p className="text-xs text-zinc-400 font-body mt-1">
                Perbandingan lengkap seluruh 14 algoritma yang diimplementasikan pada FestivalOS untuk membantu analisis trade-off akademik pada tugas praktikum.
              </p>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto border border-white/10 rounded-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-[#1B1B1D]">
                    <th className="p-3 text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Algoritma</th>
                    <th className="p-3 text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Modul</th>
                    <th className="p-3 text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Tipe / Karakter</th>
                    <th className="p-3 text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Kelebihan Utama</th>
                    <th className="p-3 text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Kelemahan & Resiko</th>
                    <th className="p-3 text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Analogi Festival</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-mono text-xs">
                  {ALGORITHM_MATRIX.map((algo, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-3 font-bold text-[#E6DED5] whitespace-nowrap">
                        {algo.name}
                      </td>
                      <td className="p-3 text-[#F47558] whitespace-nowrap">
                        {algo.module}
                      </td>
                      <td className="p-3 text-zinc-400 whitespace-nowrap">
                        <span className="px-2 py-0.5 bg-[#1B1B1D] border border-white/10 rounded-sm text-[10px]">
                          {algo.type}
                        </span>
                      </td>
                      <td className="p-3 text-emerald-400/90 font-body text-xs min-w-48">
                        {algo.pros}
                      </td>
                      <td className="p-3 text-red-400/90 font-body text-xs min-w-48">
                        {algo.cons}
                      </td>
                      <td className="p-3 text-zinc-400 font-body text-xs italic min-w-48">
                        "{algo.festivalAnalogy}"
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Footer Banner */}
      <div className="p-4 bg-[#131315] border border-white/10 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#FAB982]/10 text-[#FAB982] rounded-sm">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-display text-xs uppercase font-bold text-[#E6DED5] tracking-wider">
              Uji Coba Langsung di Simulator Interaktif
            </h4>
            <p className="text-xs text-zinc-400 font-body">
              Seluruh teori di atas dapat dibuktikan secara visual langkah demi langkah di keempat modul simulator FestivalOS.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/cpu-scheduler"
            className="px-3 py-1.5 text-xs font-mono bg-[#1B1B1D] text-[#E6DED5] border border-white/10 hover:border-[#F47558] hover:text-[#F47558] rounded-sm transition-colors"
          >
            Modul 01 CPU
          </Link>
          <Link
            to="/disk-scheduler"
            className="px-3 py-1.5 text-xs font-mono bg-[#1B1B1D] text-[#E6DED5] border border-white/10 hover:border-[#CFA07E] hover:text-[#CFA07E] rounded-sm transition-colors"
          >
            Modul 04 Disk
          </Link>
        </div>
      </div>
    </div>
  );
}

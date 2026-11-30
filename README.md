# FESTIVAL-OS

FestivalOS adalah aplikasi simulasi fungsi Sistem Operasi yang dikemas dengan analogi manajemen konser musik. Proyek ini dibuat untuk Final Project Mata Kuliah Sistem Operasi (Ganjil 2026/2027), **Kategori B: Aplikasi Simulasi Fungsi Sistem Operasi**.

## Deskripsi

Konsep Sistem Operasi sering terasa abstrak. FestivalOS menjelaskannya lewat cerita yang mudah dibayangkan: penampil di panggung sebagai proses CPU, sofa VIP sebagai frame memori, dan crane logistik sebagai head disk. Pengguna bisa mengubah input, menjalankan simulasi langkah demi langkah, lalu membandingkan hasil antar algoritma.

**Sasaran pengguna:** mahasiswa dan pelajar yang sedang belajar Sistem Operasi.

Aplikasi punya dua mode tampilan: **mode Festival** (istilah bertema festival) dan **mode OS** (istilah teknis standar).

## Demo

| | Tautan |
|---|---|
| Aplikasi web | [LINK_WEB_DI_SINI](LINK_WEB_DI_SINI) |
| Video demo | [LINK_VIDEO_DI_SINI](LINK_VIDEO_DI_SINI) |

## Fitur dan Modul

| Modul | Isi |
|---|---|
| Landing Page dan Dashboard | Pengenalan aplikasi, navigasi, dan ringkasan fitur |
| CPU Scheduling | FCFS, SJF, Round Robin, Priority, Gantt Chart, Waiting / Turnaround / Response Time |
| Memory Paging | Page Replacement FIFO, LRU, dan Optimal, Page Hit / Fault, Page Fault Ratio |
| Disk Scheduling | FCFS, SSTF, SCAN, LOOK, Total Head Movement |
| Deadlock dan Sinkronisasi | Deadlock, Mutex, Semaphore, Resource Allocation Graph |
| Perbandingan Performa | Grafik dan tabel perbandingan algoritma CPU, memori, dan disk pada dataset preset, plus export JSON |
| Riwayat Simulasi | Log simulasi yang disimpan, bisa dicari, difilter, diurutkan, dan di-export (JSON, CSV, TXT) |
| Pusat Pembelajaran dan Pengaturan | Materi beranalogi festival, glosarium, kuis, progres belajar, serta manajemen dan backup data |

## Teknologi

- React dan Vite
- React Router
- Tailwind CSS
- Recharts (grafik)
- Lucide React (ikon)

## Cara Menggunakan Lewat Web
Tidak perlu instalasi. Cukup ikuti langkah berikut:

1. Buka aplikasi di browser: [LINK_WEB_DI_SINI](LINK_WEB_DI_SINI)
2. Dari **Landing Page**, klik tombol masuk menuju **Dashboard**.
3. Pilih modul yang ingin dicoba: CPU Scheduling, Memory Paging, Disk Scheduling, atau Deadlock dan Sinkronisasi.
4. Ubah input simulasi, pilih algoritma, lalu jalankan dan amati visualisasinya.
5. Lihat hasil di **Riwayat Simulasi** dan **Perbandingan Performa**.
6. Tonton video demo untuk panduan singkat: [LINK_VIDEO_DI_SINI](LINK_VIDEO_DI_SINI)

> Disarankan memakai browser versi terbaru (Chrome, Edge, atau Firefox) di laptop atau PC.

## Cara Instalasi (Lokal)
Bagian ini untuk menjalankan proyek di komputer sendiri, misalnya untuk pengembangan.

**Yang dibutuhkan:**
- [Node.js](https://nodejs.org) (versi LTS)
- [Git](https://git-scm.com)

**Langkah-langkah:**

```bash
# 1. Clone repositori
git clone https://github.com/xoundcode/FESTIVAL-OS.git

# 2. Masuk ke folder proyek
cd FESTIVAL-OS

# 3. Pasang dependensi
npm install

# 4. Jalankan aplikasi
npm run dev
```

Setelah itu buka alamat yang muncul di terminal (biasanya `http://localhost:5173`) di browser. Untuk menghentikan aplikasi, tekan `Ctrl + C` di terminal.

## Cara Penggunaan

1. Buka **Landing Page**, lalu masuk ke **Dashboard**.
2. Dari Dashboard atau menu navigasi, pilih modul yang ingin dicoba (CPU, Memory, Disk, Deadlock).
3. Di tiap modul, ubah input simulasi (misalnya Arrival Time, Burst Time, Quantum, Reference String, atau jumlah Frame), pilih algoritma, lalu jalankan simulasi dan amati visualisasinya.
4. Simpan hasil simulasi ke **Riwayat Simulasi**. Di sana hasilnya bisa dicari, difilter per modul, dan di-export.
5. Buka **Perbandingan Performa** untuk membandingkan algoritma pada dataset preset, lalu klik **Export Benchmark** untuk mengunduh laporan JSON.
6. Buka **Pusat Pembelajaran** untuk membaca materi dan mencoba kuis, serta **Pengaturan** untuk backup atau reset data.

## Anggota Tim

| No | Nama | NPM | Peran dan Bagian |
|---|---|---|---|
| 1 | Oktya Salsabella | 257006111209 | Perbandingan Performa dan Riwayat Simulasi |
| 2 | Rima Anggraeni | 257006111196 | Modul Disk Scheduling dan Deadlock / Sinkronisasi |
| 3 | Danar Yusuf Gantika Putra | 257006111190 | Modul CPU Scheduling |
| 4 | Fahmi Rayhan Muhamad | 257006111207 | Landing Page dan Dashboard, pembukaan presentasi |
| 5 | Muhamad Hanafi El Banjari | 257006111208 | Modul Memory Management |
| 6 | Ryan Abiella Azhari | 257006111192 | Pusat Pembelajaran dan Pengaturan, kesimpulan presentasi |

## Alur Kolaborasi
Pengerjaan dilakukan lewat branch per anggota dan Pull Request ke `main`. Tidak ada push langsung ke `main`.

```bash
git checkout main
git pull origin main
git checkout -b feat/nama-anggota-fitur
# ...kerjakan, lalu:
git add .
git commit -m "feat: deskripsi singkat perubahan"
git push -u origin feat/nama-anggota-fitur
```

Setelah itu buat Pull Request di GitHub dan merge ke `main`.
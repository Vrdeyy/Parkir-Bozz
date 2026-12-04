# Parkir-Bozz

## Activity Diagram Dashboard Owner

```mermaid
flowchart LR
    subgraph OWNER["OWNER"]
        direction TB
        O1((Mulai))
        O2[Buka Dashboard Owner]
        O3{Pilih aksi}
        O4[Klik Refresh Data]
        O5[Pilih interval Harian atau Bulanan]
        O6[Buka Laporan & Rekap Keuangan]
        O7[Buka Riwayat Transaksi]
        O8((Selesai))
    end

    subgraph FRONTEND["DASHBOARD OWNER · FRONTEND"]
        direction TB
        F1[Inisialisasi halaman]
        F2[Set loading aktif]
        F3[Panggil fetchAll]
        F4{Summary berhasil?}
        F5[Simpan data summary]
        F6[Catat error summary]
        F7{Laporan berhasil?}
        F8[Simpan data laporan]
        F9[Catat error laporan]
        F10{Grafik berhasil?}
        F11[Simpan data grafik]
        F12[Catat error grafik]
        F13[Semua request selesai]
        F14[Set loading tidak aktif]
        F15[Tampilkan dashboard dari data yang tersedia]
        F16[Ubah state interval grafik]
        F17[Navigasi ke halaman laporan]
        F18[Navigasi ke halaman transaksi]
    end

    subgraph API["BACKEND · API DASHBOARD"]
        direction TB
        A1["GET /dashboard/summary"]
        A2["GET /dashboard/laporan-rekap"]
        A3["GET /dashboard/grafik-pendapatan<br/>interval=harian atau bulanan"]
    end

    O1 --> O2 --> F1
    F1 --> F2 --> F3
    F3 --> A1
    F3 --> A2
    F3 --> A3

    A1 --> F4
    F4 -->|Ya| F5
    F4 -->|Tidak| F6
    F5 --> F13
    F6 --> F13

    A2 --> F7
    F7 -->|Ya| F8
    F7 -->|Tidak| F9
    F8 --> F13
    F9 --> F13

    A3 --> F10
    F10 -->|Ya| F11
    F10 -->|Tidak| F12
    F11 --> F13
    F12 --> F13

    F13 --> F14 --> F15 --> O3

    O3 -->|Refresh| O4
    O4 --> F3

    O3 -->|Ganti interval| O5
    O5 --> F16 --> F3

    O3 -->|Lihat laporan| O6
    O6 --> F17 --> O8

    O3 -->|Lihat riwayat| O7
    O7 --> F18 --> O8

    O3 -->|Selesai melihat| O8
```

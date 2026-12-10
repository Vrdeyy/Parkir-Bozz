"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  formatRupiah,
  formatDateTime,
  formatDuration,
  getTodayDateInput,
} from "@/lib/utils";
import WordReveal from "@/components/motion/WordReveal";
import AnimatedCard from "@/components/motion/AnimatedCard";
import { toast } from "sonner";
import { isAxiosError } from "axios";
import XLSX from "xlsx-js-style";
import type { CellStyle, WorkSheet } from "xlsx-js-style";
import {
  FileSpreadsheet,
  DollarSign,
  Banknote,
  QrCode,
  Calendar,
  RefreshCw,
  BarChart3,
  Printer,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

type ExportTransaction = {
  kode_transaksi: string;
  status: string;
  waktu_masuk: string;
  waktu_keluar: string | null;
  waktu_bayar: string | null;
  durasi_jam: number | string;
  tarif_per_jam_snapshot: number | string;
  biaya_total: number | string;
  jumlah_bayar: number | string | null;
  kembalian: number | string | null;
  metode_pembayaran: string | null;
  status_pembayaran: string;
  kendaraan?: {
    plat_nomor: string;
    jenis?: { nama_jenis: string } | null;
  } | null;
  area?: { nama_area: string } | null;
  user_masuk?: { nama_lengkap: string } | null;
  user_keluar?: { nama_lengkap: string } | null;
};

type ExportReportResponse = {
  ringkasan: {
    total_transaksi: number;
    grand_total: number | string;
    total_tunai: number | string;
    total_non_tunai: number | string;
    rata_rata_transaksi: number | string;
  };
  data: ExportTransaction[];
  pagination: { total_pages: number };
};

type ReportPeriodPreset = "semua" | "minggu_ini" | "bulan_ini" | "custom";

const applyCellStyle = (
  sheet: WorkSheet,
  address: string,
  style: CellStyle,
) => {
  const cell = sheet[address];
  if (cell && typeof cell === "object" && "v" in cell) {
    cell.s = style;
  }
};

const applyRowStyle = (
  sheet: WorkSheet,
  row: number,
  startColumn: number,
  endColumn: number,
  style: CellStyle,
) => {
  for (let column = startColumn; column <= endColumn; column += 1) {
    applyCellStyle(sheet, XLSX.utils.encode_cell({ r: row - 1, c: column }), style);
  }
};

const formatDateInput = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

const formatReportDate = (date: string) =>
  date
    ? new Intl.DateTimeFormat("id-ID").format(new Date(`${date}T00:00:00`))
    : "Semua";

export default function LaporanRekapAdminPage() {
  const today = getTodayDateInput();
  const [laporan, setLaporan] = useState<any | null>(null);
  const [grafikData, setGrafikData] = useState<any[]>([]);
  const [tipeGrafik, setTipeGrafik] = useState<"harian" | "bulanan">("harian");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [printData, setPrintData] = useState<{
    transactions: ExportTransaction[];
    summary: ExportReportResponse["ringkasan"];
    detailTotals: { total: number; tunai: number; nonTunai: number };
  } | null>(null);

  // Filters
  const [tanggalMulai, setTanggalMulai] = useState("");
  const [tanggalSelesai, setTanggalSelesai] = useState("");
  const [periodPreset, setPeriodPreset] = useState<ReportPeriodPreset>("semua");
  const [metode, setMetode] = useState("");
  const [idArea, setIdArea] = useState("");
  const [areas, setAreas] = useState<any[]>([]);

  useEffect(() => {
    api.get("/area-parkir")
      .then((res) => setAreas(res.data?.data || res.data || []))
      .catch(() => {});
  }, []);

  const fetchData = async (
    dateRange: { tanggal_mulai: string; tanggal_selesai: string } = {
      tanggal_mulai: tanggalMulai,
      tanggal_selesai: tanggalSelesai,
    },
  ) => {
    setLoading(true);
    try {
      const params: any = {};
      if (dateRange.tanggal_mulai) {
        params.tanggal_mulai = dateRange.tanggal_mulai;
      }
      if (dateRange.tanggal_selesai) {
        params.tanggal_selesai = dateRange.tanggal_selesai;
      }
      if (metode) params.metode_pembayaran = metode;
      if (idArea) params.id_area = Number(idArea);

      const grafikParams: any = { interval: tipeGrafik };
      if (dateRange.tanggal_mulai) {
        grafikParams.tanggal_mulai = dateRange.tanggal_mulai;
      }
      if (dateRange.tanggal_selesai) {
        grafikParams.tanggal_selesai = dateRange.tanggal_selesai;
      }
      if (idArea) grafikParams.id_area = Number(idArea);

      const [resLaporan, resGrafik] = await Promise.allSettled([
        api.get("/dashboard/laporan-rekap", { params }),
        api.get("/dashboard/grafik-pendapatan", { params: grafikParams }),
      ]);

      if (resLaporan.status === "fulfilled") {
        setLaporan(resLaporan.value.data);
      }
      if (resGrafik.status === "fulfilled") {
        setGrafikData(resGrafik.value.data?.data || resGrafik.value.data || []);
      }
    } catch (err: any) {
      toast.error("Gagal mengambil data laporan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [metode, idArea, tipeGrafik]);

  useEffect(() => {
    if (!printData) return;

    const handleAfterPrint = () => setPrintData(null);
    window.addEventListener("afterprint", handleAfterPrint, { once: true });
    window.print();

    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, [printData]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handlePeriodPresetChange = (preset: ReportPeriodPreset) => {
    setPeriodPreset(preset);
    if (preset === "custom") return;

    if (preset === "semua") {
      setTanggalMulai("");
      setTanggalSelesai("");
      fetchData({ tanggal_mulai: "", tanggal_selesai: "" });
      return;
    }

    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    if (preset === "minggu_ini") {
      const daysSinceMonday = (now.getDay() + 6) % 7;
      start.setDate(now.getDate() - daysSinceMonday);
    }
    const range = {
      tanggal_mulai: formatDateInput(start),
      tanggal_selesai: formatDateInput(now),
    };

    setTanggalMulai(range.tanggal_mulai);
    setTanggalSelesai(range.tanggal_selesai);
    fetchData(range);
  };

  const fetchAllReportTransactions = async () => {
    const params: Record<string, string | number> = { page: 1, limit: 100 };
    if (tanggalMulai) params.tanggal_mulai = tanggalMulai;
    if (tanggalSelesai) params.tanggal_selesai = tanggalSelesai;
    if (metode) params.metode_pembayaran = metode;
    if (idArea) params.id_area = Number(idArea);

    const firstPage = await api.get<ExportReportResponse>(
      "/dashboard/laporan-rekap",
      { params },
    );
    const report = firstPage.data;
    const transactions = [...report.data];

    for (let page = 2; page <= report.pagination.total_pages; page += 1) {
      const response = await api.get<ExportReportResponse>(
        "/dashboard/laporan-rekap",
        { params: { ...params, page } },
      );
      transactions.push(...response.data.data);
    }

    const detailTotals = transactions.reduce(
      (totals, item) => {
        const amount = Number(item.biaya_total);
        totals.total += amount;
        if (item.metode_pembayaran === "tunai") totals.tunai += amount;
        if (item.metode_pembayaran === "non_tunai") totals.nonTunai += amount;
        return totals;
      },
      { total: 0, tunai: 0, nonTunai: 0 },
    );
    const matchesSummary =
      transactions.length === Number(report.ringkasan.total_transaksi) &&
      detailTotals.total === Number(report.ringkasan.grand_total) &&
      detailTotals.tunai === Number(report.ringkasan.total_tunai) &&
      detailTotals.nonTunai === Number(report.ringkasan.total_non_tunai);

    if (!matchesSummary) {
      throw new Error(
        "Data transaksi tidak cocok dengan ringkasan keuangan. Muat ulang laporan lalu coba lagi.",
      );
    }

    return { transactions, summary: report.ringkasan, detailTotals };
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const { transactions, summary, detailTotals } =
        await fetchAllReportTransactions();

      const selectedArea = areas.find(
        (area) => String(area.id_area) === idArea,
      );
      const workbook = XLSX.utils.book_new();

      const summarySheet = XLSX.utils.aoa_to_sheet(
        [
          ["LAPORAN PENDAPATAN PARKIR"],
          ["Waktu Ekspor", formatDateTime(new Date().toISOString())],
          [],
          ["FILTER LAPORAN"],
          [
            "Mulai",
            formatReportDate(tanggalMulai),
            "Sampai",
            formatReportDate(tanggalSelesai),
          ],
          [
            "Metode Pembayaran",
            metode || "Semua",
            "Area Parkir",
            selectedArea?.nama_area || (idArea ? `Area ${idArea}` : "Semua"),
          ],
          [],
          ["RINGKASAN PENDAPATAN"],
          [
            "Jumlah Transaksi",
            "Total Pendapatan",
            "Pembayaran Tunai",
            "Pembayaran QRIS",
            "Rata-rata per Transaksi",
            "Data Detail",
          ],
          [
            summary.total_transaksi,
            Number(summary.grand_total),
            Number(summary.total_tunai),
            Number(summary.total_non_tunai),
            Number(summary.rata_rata_transaksi),
            transactions.length,
          ],
          [],
          ["REKONSILIASI KEUANGAN"],
          ["Pemeriksaan", "Ringkasan", "Detail Transaksi", "Selisih"],
          [
            "Jumlah Transaksi",
            Number(summary.total_transaksi),
            transactions.length,
            Number(summary.total_transaksi) - transactions.length,
          ],
          [
            "Total Pendapatan",
            Number(summary.grand_total),
            detailTotals.total,
            Number(summary.grand_total) - detailTotals.total,
          ],
          [
            "Pembayaran Tunai",
            Number(summary.total_tunai),
            detailTotals.tunai,
            Number(summary.total_tunai) - detailTotals.tunai,
          ],
          [
            "Pembayaran QRIS",
            Number(summary.total_non_tunai),
            detailTotals.nonTunai,
            Number(summary.total_non_tunai) - detailTotals.nonTunai,
          ],
        ],
      );
      summarySheet["!cols"] = [
        { wch: 28 },
        { wch: 24 },
        { wch: 24 },
        { wch: 24 },
        { wch: 28 },
        { wch: 18 },
      ];
      summarySheet["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 5 } },
        { s: { r: 3, c: 0 }, e: { r: 3, c: 5 } },
        { s: { r: 7, c: 0 }, e: { r: 7, c: 5 } },
        { s: { r: 11, c: 0 }, e: { r: 11, c: 5 } },
      ];
      summarySheet["!rows"] = [
        { hpt: 34 },
        { hpt: 22 },
        { hpt: 10 },
        { hpt: 24 },
        { hpt: 22 },
        { hpt: 22 },
        { hpt: 10 },
        { hpt: 24 },
        { hpt: 30 },
        { hpt: 28 },
        { hpt: 10 },
        { hpt: 24 },
        { hpt: 24 },
        { hpt: 24 },
        { hpt: 24 },
        { hpt: 24 },
        { hpt: 24 },
      ];
      const titleStyle: CellStyle = {
        font: { name: "Aptos Display", sz: 18, bold: true, color: { rgb: "FFFFFF" } },
        fill: { patternType: "solid", fgColor: { rgb: "0F172A" } },
        alignment: { vertical: "center" },
      };
      const sectionStyle: CellStyle = {
        font: { name: "Aptos", sz: 11, bold: true, color: { rgb: "FFFFFF" } },
        fill: { patternType: "solid", fgColor: { rgb: "1D4ED8" } },
        alignment: { vertical: "center" },
      };
      const filterLabelStyle: CellStyle = {
        font: { bold: true, color: { rgb: "334155" } },
        fill: { patternType: "solid", fgColor: { rgb: "EFF6FF" } },
      };
      const metricHeaderStyle: CellStyle = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { patternType: "solid", fgColor: { rgb: "0F766E" } },
        alignment: { horizontal: "center", vertical: "center", wrapText: true },
      };
      const metricValueStyle: CellStyle = {
        font: { bold: true, color: { rgb: "0F172A" } },
        fill: { patternType: "solid", fgColor: { rgb: "F0FDFA" } },
        alignment: { horizontal: "center", vertical: "center" },
        border: {
          bottom: { style: "thin", color: { rgb: "99F6E4" } },
        },
      };

      applyCellStyle(summarySheet, "A1", titleStyle);
      applyCellStyle(summarySheet, "A4", sectionStyle);
      applyCellStyle(summarySheet, "A8", sectionStyle);
      applyCellStyle(summarySheet, "A12", sectionStyle);
      for (const address of ["A5", "C5", "A6", "C6"]) {
        applyCellStyle(summarySheet, address, filterLabelStyle);
      }
      applyRowStyle(summarySheet, 9, 0, 5, metricHeaderStyle);
      applyRowStyle(summarySheet, 10, 0, 5, metricValueStyle);
      applyRowStyle(summarySheet, 13, 0, 3, metricHeaderStyle);
      applyRowStyle(summarySheet, 14, 0, 3, metricValueStyle);
      applyRowStyle(summarySheet, 15, 0, 3, metricValueStyle);
      applyRowStyle(summarySheet, 16, 0, 3, metricValueStyle);
      applyRowStyle(summarySheet, 17, 0, 3, metricValueStyle);
      for (const address of [
        "B10",
        "C10",
        "D10",
        "E10",
        "B15",
        "C15",
        "D15",
        "B16",
        "C16",
        "D16",
        "B17",
        "C17",
        "D17",
      ]) {
        const cell = summarySheet[address];
        if (cell && typeof cell === "object" && "v" in cell) {
          cell.z = '"Rp" #,##0';
        }
      }
      for (const address of ["A10", "F10", "B14", "C14", "D14"]) {
        const cell = summarySheet[address];
        if (cell && typeof cell === "object" && "v" in cell) {
          cell.z = "#,##0";
        }
      }
      XLSX.utils.book_append_sheet(workbook, summarySheet, "Ringkasan");

      const transactionRows = [
        [
          "Kode Transaksi",
          "Aktivitas Transaksi",
          "Status Transaksi",
          "Plat Nomor",
          "Jenis Kendaraan",
          "Area Parkir",
          "Waktu Masuk",
          "Waktu Keluar",
          "Waktu Bayar",
          "Durasi (Jam)",
          "Tarif/Jam",
          "Biaya Total",
          "Metode Pembayaran",
          "Status Pembayaran",
          "Jumlah Bayar",
          "Kembalian",
          "Petugas Masuk",
          "Petugas Keluar",
        ],
        ...transactions.map((item) => [
          item.kode_transaksi,
          item.status === "masuk" ? "Kendaraan Masuk" : "Kendaraan Keluar",
          item.status,
          item.kendaraan?.plat_nomor || "-",
          item.kendaraan?.jenis?.nama_jenis || "-",
          item.area?.nama_area || "-",
          item.waktu_masuk ? new Date(item.waktu_masuk) : null,
          item.waktu_keluar ? new Date(item.waktu_keluar) : null,
          item.waktu_bayar ? new Date(item.waktu_bayar) : null,
          Number(item.durasi_jam),
          Number(item.tarif_per_jam_snapshot),
          Number(item.biaya_total),
          item.metode_pembayaran || "-",
          item.status_pembayaran,
          item.jumlah_bayar == null ? null : Number(item.jumlah_bayar),
          item.kembalian == null ? null : Number(item.kembalian),
          item.user_masuk?.nama_lengkap || "-",
          item.user_keluar?.nama_lengkap || "-",
        ]),
      ];
      const transactionSheet = XLSX.utils.aoa_to_sheet(transactionRows, {
        cellDates: true,
        dateNF: "dd/mm/yyyy hh:mm",
      });
      transactionSheet["!cols"] = [
        { wch: 24 },
        { wch: 22 },
        { wch: 18 },
        { wch: 16 },
        { wch: 20 },
        { wch: 22 },
        { wch: 20 },
        { wch: 20 },
        { wch: 20 },
        { wch: 14 },
        { wch: 14 },
        { wch: 16 },
        { wch: 20 },
        { wch: 20 },
        { wch: 16 },
        { wch: 16 },
        { wch: 24 },
        { wch: 24 },
      ];
      const lastColumn = XLSX.utils.encode_col(transactionRows[0].length - 1);
      transactionSheet["!autofilter"] = {
        ref: `A1:${lastColumn}${transactions.length + 1}`,
      };
      transactionSheet["!rows"] = [{ hpt: 32 }];
      const transactionHeaderStyle: CellStyle = {
        font: { name: "Aptos", sz: 10, bold: true, color: { rgb: "FFFFFF" } },
        fill: { patternType: "solid", fgColor: { rgb: "0F172A" } },
        alignment: { horizontal: "center", vertical: "center", wrapText: true },
        border: {
          bottom: { style: "medium", color: { rgb: "10B981" } },
        },
      };
      const evenRowStyle: CellStyle = {
        fill: { patternType: "solid", fgColor: { rgb: "F8FAFC" } },
      };
      applyRowStyle(transactionSheet, 1, 0, transactionRows[0].length - 1, transactionHeaderStyle);
      for (let row = 1; row < transactionRows.length; row += 1) {
        if (row % 2 === 0) {
          applyRowStyle(
            transactionSheet,
            row + 1,
            0,
            transactionRows[0].length - 1,
            evenRowStyle,
          );
        }
        for (const column of [6, 7, 8]) {
          const cell = transactionSheet[XLSX.utils.encode_cell({ r: row, c: column })];
          if (cell && typeof cell === "object" && "v" in cell) {
            cell.z = "dd/mm/yyyy hh:mm";
          }
        }
        for (const column of [10, 11, 14, 15]) {
          const cell = transactionSheet[XLSX.utils.encode_cell({ r: row, c: column })];
          if (cell && typeof cell === "object" && "v" in cell) {
            cell.z = '"Rp" #,##0';
          }
        }
      }
      const totalRow = new Array(transactionRows[0].length).fill("");
      totalRow[0] = `TOTAL DETAIL (${transactions.length} transaksi)`;
      totalRow[11] = detailTotals.total;
      XLSX.utils.sheet_add_aoa(transactionSheet, [totalRow], {
        origin: { r: transactionRows.length, c: 0 },
      });
      applyRowStyle(
        transactionSheet,
        transactionRows.length + 1,
        0,
        transactionRows[0].length - 1,
        metricValueStyle,
      );
      const detailTotalCell =
        transactionSheet[
          XLSX.utils.encode_cell({ r: transactionRows.length, c: 11 })
        ];
      if (detailTotalCell && typeof detailTotalCell === "object" && "v" in detailTotalCell) {
        detailTotalCell.z = '"Rp" #,##0';
      }
      XLSX.utils.book_append_sheet(workbook, transactionSheet, "Detail Transaksi");

      const now = new Date();
      const filenameDate = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");
      const filename = `laporan-parkir-${filenameDate}.xlsx`;
      XLSX.writeFile(workbook, filename, { bookType: "xlsx", cellDates: true });
      toast.success(`${transactions.length} transaksi diekspor ke Excel`);
    } catch (error) {
      const responseMessage = isAxiosError(error)
        ? error.response?.data?.message
        : error instanceof Error
          ? error.message
          : undefined;
      toast.error(
        Array.isArray(responseMessage)
          ? responseMessage.join(", ")
          : typeof responseMessage === "string"
            ? responseMessage
            : "Gagal mengekspor laporan ke Excel",
      );
    } finally {
      setExporting(false);
    }
  };

  const handlePrintPdf = async () => {
    setPrinting(true);
    try {
      setPrintData(await fetchAllReportTransactions());
    } catch (error) {
      const responseMessage = isAxiosError(error)
        ? error.response?.data?.message
        : error instanceof Error
          ? error.message
          : undefined;
      toast.error(
        Array.isArray(responseMessage)
          ? responseMessage.join(", ")
          : typeof responseMessage === "string"
            ? responseMessage
            : "Gagal menyiapkan laporan PDF",
      );
    } finally {
      setPrinting(false);
    }
  };

  const ringkasan = laporan?.ringkasan || {
    grand_total: 0,
    total_pendapatan: 0,
    total_tunai: 0,
    total_non_tunai: 0,
    total_transaksi: 0,
  };
  const totalPendapatan =
    ringkasan.grand_total ?? ringkasan.pemasukan ?? ringkasan.total_pendapatan ?? 0;

  const listTransaksi = Array.isArray(laporan?.data)
    ? laporan.data
    : laporan?.transaksi?.items || laporan?.transaksi || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <AnimatedCard delay={0}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/80">
          <div>
            <h2 className="text-xl font-black tracking-tight text-slate-900 flex items-center gap-2">
              <span className="w-2.5 h-6 rounded bg-emerald-500 inline-block" />
              <WordReveal text="Laporan Finansial & Rekapitulasi Pendapatan" tag="span" />
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Audit keuangan pendapatan tunai (cash laci kasir) dan non-tunai (QRIS)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintPdf}
              disabled={printing || exporting || loading}
              className="px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Printer className="w-4 h-4" />
              <span>{printing ? "Menyiapkan PDF..." : "Cetak PDF"}</span>
            </button>
            <button
              onClick={handleExportExcel}
              disabled={exporting || printing || loading}
              className="btn-3d-royal px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{exporting ? "Menyiapkan Excel..." : "Download Excel"}</span>
            </button>
          </div>
        </div>
      </AnimatedCard>

      {/* Ringkasan Finansial Rekap */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <AnimatedCard delay={0.1}>
          <div className="neu-card rounded-3xl p-5 h-full">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider">
                Total Pendapatan Terfilter
              </span>
              <DollarSign className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black font-mono text-emerald-600">
              {formatRupiah(totalPendapatan)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-1">
              Total {ringkasan.total_transaksi} Transaksi Lunas
            </div>
          </div>
        </AnimatedCard>

        <AnimatedCard delay={0.2}>
          <div className="neu-card rounded-3xl p-5 h-full">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider">
                Pembayaran Tunai (Cash)
              </span>
              <Banknote className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-black font-mono text-blue-600">
              {formatRupiah(ringkasan.total_tunai)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-1">
              Uang fisik di laci kasir petugas
            </div>
          </div>
        </AnimatedCard>

        <AnimatedCard delay={0.3}>
          <div className="neu-card rounded-3xl p-5 h-full">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider">
                Pembayaran QRIS Midtrans
              </span>
              <QrCode className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black font-mono text-amber-600">
              {formatRupiah(ringkasan.total_non_tunai)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono mt-1">
              Settlement digital rekening
            </div>
          </div>
        </AnimatedCard>
      </div>

      {/* Grafik Tren Pendapatan Recharts */}
      <AnimatedCard delay={0.1}>
        <div className="neu-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            <h3 className="font-bold text-sm text-slate-900">
              Grafik Tren Omzet Pendapatan
            </h3>
          </div>

          <div className="flex gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 self-start">
            <button
              onClick={() => setTipeGrafik("harian")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                tipeGrafik === "harian"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Harian (Minggu Ini)
            </button>
            <button
              onClick={() => setTipeGrafik("bulanan")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                tipeGrafik === "bulanan"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Bulanan (Tahun Ini)
            </button>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={grafikData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="periode"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                tickFormatter={(val) => `Rp ${val / 1000}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#e2e8f0",
                  borderRadius: "0.75rem",
                  fontSize: "12px",
                  color: "#1e293b",
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                }}
                formatter={(value: any) => [formatRupiah(value), "Pendapatan"]}
              />
              <Bar
                dataKey="pemasukan"
                fill="#3b82f6"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
        </AnimatedCard>

      {/* Filter Form */}
      <AnimatedCard delay={0.1}>
        <div className="neu-card rounded-3xl p-5">
        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Periode Cepat
            </label>
            <select
              value={periodPreset}
              onChange={(e) => {
                const value = e.target.value;
                if (
                  value === "semua" ||
                  value === "minggu_ini" ||
                  value === "bulan_ini" ||
                  value === "custom"
                ) {
                  handlePeriodPresetChange(value);
                }
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-400"
            >
              <option value="semua">Semua Waktu</option>
              <option value="minggu_ini">Minggu Ini</option>
              <option value="bulan_ini">Bulan Ini</option>
              <option value="custom">Rentang Manual</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={tanggalMulai}
              max={today}
              onChange={(e) => {
                setTanggalMulai(e.target.value);
                setPeriodPreset("custom");
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={tanggalSelesai}
              max={today}
              onChange={(e) => {
                setTanggalSelesai(e.target.value);
                setPeriodPreset("custom");
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-mono focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Metode Pembayaran
            </label>
            <select
              value={metode}
              onChange={(e) => setMetode(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-400"
            >
              <option value="">Semua Metode</option>
              <option value="tunai">Tunai (Cash)</option>
              <option value="non_tunai">Non-Tunai (QRIS)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Area Parkir
            </label>
            <select
              value={idArea}
              onChange={(e) => setIdArea(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs font-semibold focus:outline-none focus:border-blue-400"
            >
              <option value="">Semua Area</option>
              {areas.map((a) => (
                <option key={a.id_area} value={a.id_area}>
                  {a.nama_area}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn-3d-royal py-2.5 rounded-xl text-xs font-bold"
          >
            Terapkan Filter
          </button>
        </form>
      </div>
        </AnimatedCard>

      {/* Tabel Data Rekap (Printable) */}
      <AnimatedCard delay={0.1}>
        <div
          id="thermal-print-area"
          className="neu-card rounded-3xl overflow-hidden"
        >
        <div className="p-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
          <span className="font-bold text-xs text-slate-900 uppercase font-mono">
            Rincian Seluruh Transaksi Parkir
          </span>
          <span className="text-xs font-mono text-slate-500">
            {listTransaksi.length} Data Ditampilkan
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-mono uppercase border-b border-slate-200/80">
              <tr>
                <th className="p-4">Kode</th>
                <th className="p-4">Plat Nomor</th>
                <th className="p-4">Waktu Masuk</th>
                <th className="p-4">Waktu Keluar</th>
                <th className="p-4">Durasi</th>
                <th className="p-4">Metode</th>
                <th className="p-4 text-right">Biaya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-mono">
                    Memuat data laporan...
                  </td>
                </tr>
              ) : listTransaksi.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 font-mono">
                    Tidak ada transaksi pada rentang filter ini.
                  </td>
                </tr>
              ) : (
                listTransaksi.map((item: any) => (
                  <tr key={item.id_transaksi} className="hover:bg-blue-50/40">
                    <td className="p-4 font-mono font-bold text-slate-900">
                      {item.kode_transaksi}
                    </td>
                    <td className="p-4 font-black font-mono text-sm tracking-wider text-slate-900">
                      {item.kendaraan?.plat_nomor}
                    </td>
                    <td className="p-4 text-slate-500 font-mono">
                      {formatDateTime(item.waktu_masuk)}
                    </td>
                    <td className="p-4 text-slate-500 font-mono">
                      {formatDateTime(item.waktu_keluar)}
                    </td>
                    <td className="p-4 font-mono">
                      {formatDuration(item.durasi_jam)}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold font-mono uppercase bg-slate-100 text-slate-600 border border-slate-200">
                        {item.metode_pembayaran || "-"}
                      </span>
                    </td>
                    <td className="p-4 text-right font-mono font-bold text-emerald-600 text-sm">
                      {formatRupiah(item.biaya_total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
        </AnimatedCard>

    {printData && (
      <section className="hidden report-print-page">
        <header className="report-print-header">
          <div>
            <p className="report-print-eyebrow">PARKIR • LAPORAN KEUANGAN</p>
            <h1>Laporan Transaksi Parkir</h1>
            <p>Rekap transaksi dan pembayaran sesuai filter laporan</p>
          </div>
          <div className="report-print-timestamp">
            <span>Waktu cetak</span>
            <strong>{formatDateTime(new Date().toISOString())}</strong>
          </div>
        </header>

        <section className="report-print-filters">
          <h2>Filter Laporan</h2>
          <div>
            <span>
              <small>Periode</small>
              <strong>
                {formatReportDate(tanggalMulai)} – {formatReportDate(tanggalSelesai)}
              </strong>
            </span>
            <span>
              <small>Metode pembayaran</small>
              <strong>{metode || "Semua"}</strong>
            </span>
            <span>
              <small>Area parkir</small>
              <strong>
                {areas.find((area) => String(area.id_area) === idArea)?.nama_area ||
                  (idArea ? `Area ${idArea}` : "Semua")}
              </strong>
            </span>
          </div>
        </section>

        <section className="report-print-summary-section">
          <h2>Ringkasan Pendapatan</h2>
          <table className="report-print-summary-table">
            <thead>
              <tr>
                <th>Jumlah Transaksi</th>
                <th>Total Pendapatan</th>
                <th>Pembayaran Tunai</th>
                <th>Pembayaran QRIS</th>
                <th>Rata-rata per Transaksi</th>
                <th>Data Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{printData.summary.total_transaksi}</td>
                <td>{formatRupiah(printData.summary.grand_total)}</td>
                <td>{formatRupiah(printData.summary.total_tunai)}</td>
                <td>{formatRupiah(printData.summary.total_non_tunai)}</td>
                <td>{formatRupiah(printData.summary.rata_rata_transaksi)}</td>
                <td>{printData.transactions.length}</td>
              </tr>
            </tbody>
          </table>

          <h2>Rekonsiliasi Keuangan</h2>
          <table className="report-print-reconciliation-table">
            <thead>
              <tr>
                <th>Pemeriksaan</th>
                <th>Ringkasan</th>
                <th>Detail Transaksi</th>
                <th>Selisih</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Jumlah Transaksi</td>
                <td>{printData.summary.total_transaksi}</td>
                <td>{printData.transactions.length}</td>
                <td>
                  {Number(printData.summary.total_transaksi) -
                    printData.transactions.length}
                </td>
              </tr>
              <tr>
                <td>Total Pendapatan</td>
                <td>{formatRupiah(printData.summary.grand_total)}</td>
                <td>{formatRupiah(printData.detailTotals.total)}</td>
                <td>
                  {formatRupiah(
                    Number(printData.summary.grand_total) -
                      printData.detailTotals.total,
                  )}
                </td>
              </tr>
              <tr>
                <td>Pembayaran Tunai</td>
                <td>{formatRupiah(printData.summary.total_tunai)}</td>
                <td>{formatRupiah(printData.detailTotals.tunai)}</td>
                <td>
                  {formatRupiah(
                    Number(printData.summary.total_tunai) -
                      printData.detailTotals.tunai,
                  )}
                </td>
              </tr>
              <tr>
                <td>Pembayaran QRIS</td>
                <td>{formatRupiah(printData.summary.total_non_tunai)}</td>
                <td>{formatRupiah(printData.detailTotals.nonTunai)}</td>
                <td>
                  {formatRupiah(
                    Number(printData.summary.total_non_tunai) -
                      printData.detailTotals.nonTunai,
                  )}
                </td>
              </tr>
            </tbody>
          </table>
          <p className="report-print-reconciliation">
            Data detail transaksi cocok dengan ringkasan keuangan.
          </p>
        </section>

        <section className="report-print-details">
          <h2>Detail Transaksi</h2>
          <p>{printData.transactions.length} transaksi lunas sesuai filter laporan.</p>
          <table className="report-print-table">
            <thead>
              <tr>
                <th>Kode Transaksi</th>
                <th>Aktivitas Transaksi</th>
                <th>Status Transaksi</th>
                <th>Plat Nomor</th>
                <th>Jenis Kendaraan</th>
                <th>Area Parkir</th>
                <th>Waktu Masuk</th>
                <th>Waktu Keluar</th>
                <th>Waktu Bayar</th>
                <th>Durasi (Jam)</th>
                <th>Tarif/Jam</th>
                <th>Biaya Total</th>
                <th>Metode Pembayaran</th>
                <th>Status Pembayaran</th>
                <th>Jumlah Bayar</th>
                <th>Kembalian</th>
                <th>Petugas Masuk</th>
                <th>Petugas Keluar</th>
              </tr>
            </thead>
            <tbody>
              {printData.transactions.map((item, index) => (
                <tr key={`${item.kode_transaksi}-${index}`}>
                  <td>{item.kode_transaksi}</td>
                  <td>
                    {item.status === "masuk" ? "Kendaraan Masuk" : "Kendaraan Keluar"}
                  </td>
                  <td>{item.status}</td>
                  <td>{item.kendaraan?.plat_nomor || "-"}</td>
                  <td>{item.kendaraan?.jenis?.nama_jenis || "-"}</td>
                  <td>{item.area?.nama_area || "-"}</td>
                  <td>{formatDateTime(item.waktu_masuk)}</td>
                  <td>{formatDateTime(item.waktu_keluar)}</td>
                  <td>{formatDateTime(item.waktu_bayar)}</td>
                  <td>{Number(item.durasi_jam)}</td>
                  <td className="report-print-amount">
                    {formatRupiah(item.tarif_per_jam_snapshot)}
                  </td>
                  <td className="report-print-amount">
                    {formatRupiah(item.biaya_total)}
                  </td>
                  <td>{item.metode_pembayaran || "-"}</td>
                  <td>{item.status_pembayaran}</td>
                  <td className="report-print-amount">
                    {item.jumlah_bayar == null ? "-" : formatRupiah(item.jumlah_bayar)}
                  </td>
                  <td className="report-print-amount">
                    {item.kembalian == null ? "-" : formatRupiah(item.kembalian)}
                  </td>
                  <td>{item.user_masuk?.nama_lengkap || "-"}</td>
                  <td>{item.user_keluar?.nama_lengkap || "-"}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={11}>
                  TOTAL DETAIL ({printData.transactions.length} transaksi)
                </td>
                <td className="report-print-amount">
                  {formatRupiah(printData.detailTotals.total)}
                </td>
                <td colSpan={6}></td>
              </tr>
            </tfoot>
          </table>
        </section>
      </section>
    )}
    </div>
  );
}

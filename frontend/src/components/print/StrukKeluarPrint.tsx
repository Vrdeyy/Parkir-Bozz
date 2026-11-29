"use client";

import React from "react";
import { Transaksi } from "@/types";
import { formatDateTime, formatRupiah, formatDuration } from "@/lib/utils";
import { Printer } from "lucide-react";

interface StrukKeluarPrintProps {
  transaksi: Transaksi;
  onPrintDone?: () => void;
}

export default function StrukKeluarPrint({
  transaksi,
  onPrintDone,
}: StrukKeluarPrintProps) {
  const handlePrint = () => {
    window.print();
    if (onPrintDone) onPrintDone();
  };

  const isQris = transaksi.metode_pembayaran !== "tunai";

  return (
    <div className="thermal-receipt-page">
      {/* Tombol cetak — disembunyikan saat print */}
      <button
        onClick={handlePrint}
        className="no-print btn-3d btn-3d-emerald w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm shadow-tactile mb-4"
      >
        <Printer className="w-4 h-4" />
        <span>Cetak Struk Pembayaran (Print)</span>
      </button>

      {/* Preview struk di layar — ukuran 300px untuk tampilan */}
      {/* Saat print, CSS globals.css override jadi 80mm thermal */}
      <div
        id="thermal-print-area"
        className="mx-auto w-[300px] bg-white text-black font-mono text-[11px] leading-snug border border-dashed border-slate-300 rounded-md p-3"
      >
        {/* ===== HEADER ===== */}
        <div className="text-center border-b-2 border-dashed border-black pb-2 mb-2">
          <div className="font-black text-[13px] tracking-widest">PARKIR-BOZZ</div>
          <div className="text-[9px] text-slate-500">Sistem Parkir Otomatis & Terintegrasi</div>
          <div className="font-bold text-[11px] mt-1 border border-black rounded px-1">
            STRUK PEMBAYARAN PARKIR
          </div>
          <div className="text-[9px] font-bold text-green-700 mt-0.5">✓ LUNAS / BERHASIL</div>
        </div>

        {/* ===== DETAIL KENDARAAN ===== */}
        <div className="space-y-[3px] mb-2">
          <div className="flex justify-between items-center">
            <span className="text-slate-500">No. Polisi</span>
            <span className="font-black text-[11px] bg-black text-white px-1.5 py-[1px] rounded tracking-widest">
              {transaksi.kendaraan?.plat_nomor || "-"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Jenis</span>
            <span className="font-semibold uppercase">
              {transaksi.kendaraan?.jenis?.nama_jenis || "KENDARAAN"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Area</span>
            <span>{transaksi.area?.nama_area || "-"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Masuk</span>
            <span className="text-right text-[10px]">
              {formatDateTime(transaksi.waktu_masuk)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Keluar</span>
            <span className="text-right text-[10px]">
              {formatDateTime(transaksi.waktu_keluar)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Durasi</span>
            <span className="font-semibold">{formatDuration(transaksi.durasi_jam)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Tarif/Jam</span>
            <span>{formatRupiah(transaksi.tarif_per_jam_snapshot)}</span>
          </div>
        </div>

        {/* ===== TOTAL & PEMBAYARAN ===== */}
        <div className="border-t-2 border-b-2 border-dashed border-black py-2 my-1 space-y-[3px]">
          <div className="flex justify-between font-black text-[13px]">
            <span>TOTAL BIAYA:</span>
            <span>{formatRupiah(transaksi.biaya_total)}</span>
          </div>
          <div className="flex justify-between text-[10px]">
            <span className="text-slate-500">Metode Bayar:</span>
            <span className="font-bold uppercase">
              {isQris ? "QRIS (NON-TUNAI)" : "TUNAI (CASH)"}
            </span>
          </div>
          {isQris ? (
            <div className="flex justify-between text-[9px]">
              <span className="text-slate-500">Ref ID:</span>
              <span className="font-mono text-right max-w-[55%] break-all">
                {transaksi.referensi_pembayaran || "-"}
              </span>
            </div>
          ) : (
            <>
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-500">Diterima:</span>
                <span>{formatRupiah(transaksi.jumlah_bayar)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Kembalian:</span>
                <span>{formatRupiah(transaksi.kembalian)}</span>
              </div>
            </>
          )}
        </div>

        {/* ===== FOOTER ===== */}
        <div className="text-center pt-1.5 text-[8px] text-slate-500 space-y-[2px]">
          <div>Petugas Kasir: {transaksi.user_keluar?.nama_lengkap || "Kasir 01"}</div>
          <div className="font-bold text-black text-[9px] pt-0.5">
            SEMOGA PERJALANAN ANDA MENYENANGKAN
          </div>
          <div>Parkir-Bozz Automated Parking System</div>
        </div>
      </div>
    </div>
  );
}

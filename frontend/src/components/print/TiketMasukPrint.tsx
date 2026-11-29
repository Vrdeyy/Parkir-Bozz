"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { Transaksi } from "@/types";
import { formatDateTime } from "@/lib/utils";
import { Printer } from "lucide-react";

interface TiketMasukPrintProps {
  transaksi: Transaksi;
  onPrintDone?: () => void;
}

export default function TiketMasukPrint({
  transaksi,
  onPrintDone,
}: TiketMasukPrintProps) {
  const handlePrint = () => {
    window.print();
    if (onPrintDone) onPrintDone();
  };

  const qrValue =
    transaksi.kode_transaksi || transaksi.qr_token || "PARKIR-BOZZ";

  return (
    <div className="thermal-ticket-page">
      {/* Tombol cetak — disembunyikan saat print via .no-print */}
      <button
        onClick={handlePrint}
        className="no-print btn-3d btn-3d-blue w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm shadow-tactile mb-4"
      >
        <Printer className="w-4 h-4" />
        <span>Cetak Ulang Tiket (Print)</span>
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
            TIKET MASUK
          </div>
        </div>

        {/* ===== DETAIL ===== */}
        <div className="space-y-[3px] mb-2">
          <div className="flex justify-between">
            <span className="text-slate-500">No. Tiket</span>
            <span className="font-bold text-[9px] text-right max-w-[55%] break-all">
              {transaksi.kode_transaksi}
            </span>
          </div>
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
            <span className="font-semibold">{transaksi.area?.nama_area || "-"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Waktu Masuk</span>
            <span className="text-right text-[10px]">
              {formatDateTime(transaksi.waktu_masuk)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Petugas</span>
            <span>{transaksi.user_masuk?.nama_lengkap || "Petugas 01"}</span>
          </div>
        </div>

        {/* ===== QR CODE ===== */}
        <div className="border-t-2 border-b-2 border-dashed border-black py-2 my-1 flex flex-col items-center">
          <QRCodeSVG
            value={qrValue}
            size={100}
            level="M"
            includeMargin={false}
            bgColor="#ffffff"
            fgColor="#000000"
          />
          <div className="text-[8px] font-mono text-slate-600 mt-1 text-center break-all max-w-full">
            {transaksi.kode_transaksi}
          </div>
        </div>

        {/* ===== FOOTER ===== */}
        <div className="text-center pt-1.5 text-[8px] text-slate-500 space-y-[2px]">
          <div className="font-bold text-black text-[9px]">SIMPAN TIKET INI</div>
          <div>Scan QR di pintu keluar. Tiket hilang = denda.</div>
          <div className="font-bold text-black pt-0.5">Terima Kasih!</div>
        </div>
      </div>
    </div>
  );
}

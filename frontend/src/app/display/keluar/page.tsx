"use client";

import React, { useEffect, useState } from "react";
import { displayKeluarChannel, DisplayPayload } from "@/lib/broadcast";
import { QRCodeSVG } from "qrcode.react";
import { formatRupiah, formatDateTime, formatDuration } from "@/lib/utils";
import WordReveal from "@/components/motion/WordReveal";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Clock,
  CheckCircle2,
  QrCode,
  Banknote,
  ParkingSquare,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Smartphone,
} from "lucide-react";

export default function DisplayGateKeluarPage() {
  const [payload, setPayload] = useState<DisplayPayload>({
    screen: "keluar",
    state: "standby",
  });

  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    // Jam digital real-time
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      setCurrentDate(
        now.toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      );
    }, 1000);

    // Langganan pesan broadcast khusus Gate Keluar
    const unsubscribe = displayKeluarChannel.subscribe((newPayload) => {
      if (newPayload.screen === "keluar") {
        setPayload(newPayload);

        // Jika lunas, reset otomatis ke standby setelah 8 detik
        if (newPayload.state === "lunas") {
          setTimeout(() => {
            setPayload({
              screen: "keluar",
              state: "standby",
            });
          }, 8000);
        }
      }
    });

    return () => {
      clearInterval(timer);
      unsubscribe();
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-4 sm:p-8 font-sans selection:bg-blue-600 relative overflow-hidden">
      {/* Background Lighting Grid Accents */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      {/* Top Header Signage Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 border-b-4 border-amber-800 shadow-[0_8px_20px_rgba(245,158,11,0.4)] flex items-center justify-center font-black text-2xl text-slate-950">
            <ParkingSquare className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white">
                PARKIR<span className="text-amber-400">BOZZ</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[11px] font-mono font-bold uppercase tracking-wider">
                Gate Keluar & Kasir
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Layar Informasi Biaya & QRIS Pembayaran Pengendara
            </p>
          </div>
        </div>

        {/* Jam & Tanggal Digital Besar */}
        <div className="text-right font-mono">
          <div className="text-2xl sm:text-4xl font-black text-white tracking-widest leading-none">
            {currentTime || "12:00:00"}
          </div>
          <div className="text-xs text-slate-400 font-medium mt-1">
            {currentDate}
          </div>
        </div>
      </header>

      {/* MAIN SCREEN AREA */}
      <main className="relative z-10 my-auto py-6">
        <AnimatePresence mode="wait">
          {/* STATE 1: STANDBY GERBANG KELUAR */}
          {payload.state === "standby" && (
            <motion.div
              key="standby"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4 }}
              className="max-w-3xl mx-auto text-center space-y-6"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-slate-900 border-2 border-slate-800 shadow-2xl text-amber-400 mb-2">
                <Car className="w-12 h-12 animate-pulse" />
              </div>

              <div>
                <WordReveal
                  text="POS KASIR PEMBAYARAN KELUAR"
                  className="justify-center text-3xl sm:text-5xl font-black text-white tracking-tight uppercase"
                  wordClassName="text-slate-100"
                />
                <p className="text-sm sm:text-lg text-slate-400 mt-3 font-medium">
                  Silakan serahkan tiket parkir fisik / tunjukkan QR tiket Anda kepada petugas kasir
                </p>
              </div>

              {/* Status Palang Pintu */}
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl font-mono text-sm">
                <span className="w-3.5 h-3.5 rounded-full bg-amber-400 animate-ping" />
                <span className="text-slate-400">STATUS GERBANG:</span>
                <span className="text-amber-400 font-bold uppercase">
                  STANDBY MENUNGGU TIKET
                </span>
              </div>
            </motion.div>
          )}

          {/* STATE 2: TIKET DISCAN (RINCIAN DURASI & TOTAL BIAYA) ATAU BAYAR TUNAI */}
          {(payload.state === "scanned" || (payload.state === "payment" && payload.metode === "tunai")) && (
            <motion.div
              key="tagihan-keluar"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-3xl mx-auto p-6 sm:p-8 bg-slate-900/95 border-2 border-slate-800 shadow-2xl space-y-6 rounded-3xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Rincian Tagihan Parkir Anda
                </div>
                <span className="text-xs font-mono font-bold text-blue-400 bg-slate-800 px-3 py-1 rounded-lg">
                  {payload.kode_transaksi || "TRANSAKSI AKTIF"}
                </span>
              </div>

              {/* Plat Nomor & Total Tagihan Jumbo */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="p-6 rounded-2xl bg-black border-2 border-slate-700 text-center">
                  <div className="text-[11px] font-mono text-slate-400 uppercase">
                    Nomor Polisi
                  </div>
                  <div className="text-3xl sm:text-5xl font-black font-mono tracking-widest text-white mt-1">
                    {payload.plat_nomor || "-"}
                  </div>
                  <div className="text-xs text-blue-400 font-semibold mt-2">
                    {payload.jenis ? payload.jenis.toUpperCase() : "KENDARAAN"} • {payload.area || "Area Parkir"}
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-emerald-950/40 border-2 border-emerald-500/60 text-center">
                  <div className="text-[11px] font-mono text-emerald-400 uppercase font-bold">
                    Total Biaya Parkir
                  </div>
                  <div className="text-3xl sm:text-5xl font-black font-mono text-emerald-400 mt-1">
                    {formatRupiah(payload.biaya_total || 0)}
                  </div>
                  <div className="text-xs text-slate-300 font-mono mt-2">
                    Durasi: <span className="font-bold text-white">{formatDuration(payload.durasi_jam)}</span>
                  </div>
                </div>
              </div>

              {/* Rincian Waktu Masuk & Keluar */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">WAKTU MASUK</span>
                  <span className="text-slate-200 font-semibold">
                    {formatDateTime(payload.waktu_masuk)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">WAKTU KELUAR</span>
                  <span className="text-slate-200 font-semibold">
                    {formatDateTime(payload.waktu_keluar || new Date().toISOString())}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 col-span-2 sm:col-span-1">
                  <span className="text-slate-500 block text-[10px]">METODE BAYAR</span>
                  <span className="text-amber-400 font-bold uppercase">
                    {payload.metode ? payload.metode.toUpperCase() : "MENUNGGU PILIHAN KASIR"}
                  </span>
                </div>
              </div>

              {/* Rincian Uang Tunai & Kembalian Jika Bayar Tunai */}
              {payload.metode === "tunai" && payload.jumlah_bayar !== undefined && (
                <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 flex justify-between items-center font-mono">
                  <div>
                    <span className="text-xs text-slate-400 block">Uang Diterima:</span>
                    <span className="text-xl font-bold text-white">
                      {formatRupiah(payload.jumlah_bayar)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Kembalian:</span>
                    <span className="text-2xl font-black text-amber-400">
                      {formatRupiah(payload.kembalian || 0)}
                    </span>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* STATE 3: PEMBAYARAN QRIS NON-TUNAI (FULL-SIZE DEDICATED QR CODE) */}
          {payload.state === "payment" && payload.metode === "qris" && (
            <motion.div
              key="qris-display"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="max-w-xl mx-auto p-8 bg-slate-900 border-2 border-emerald-500/70 shadow-[0_20px_60px_rgba(16,185,129,0.3)] text-center space-y-5 rounded-3xl"
            >
              {/* Badge Pembayaran Non-Tunai */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold">
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span>PEMBAYARAN NON-TUNAI (QRIS)</span>
              </div>

              {/* QR Code Container Jumbo */}
              <div className="p-5 bg-white rounded-3xl inline-block shadow-2xl border-4 border-slate-300">
                <QRCodeSVG
                  value={
                    payload.qris_code ||
                    `QRIS-PARKIRBOZZ-${payload.kode_transaksi || "123"}`
                  }
                  size={280}
                  level="H"
                />
              </div>

              {/* Total Tagihan Jumbo */}
              <div>
                <div className="text-xs text-slate-400 font-mono uppercase tracking-wider">
                  Total Tagihan Parkir
                </div>
                <div className="text-4xl sm:text-5xl font-black font-mono text-emerald-400 mt-1">
                  {formatRupiah(payload.biaya_total || 0)}
                </div>
                <div className="text-xs text-slate-300 font-mono mt-2">
                  Plat: <span className="font-bold text-white">{payload.plat_nomor || "-"}</span> • Durasi:{" "}
                  <span className="font-bold text-white">{formatDuration(payload.durasi_jam)}</span>
                </div>
              </div>

              {/* Instruksi Scan */}
              <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-sm font-semibold flex items-center justify-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>Silakan Scan QRIS via Mobile Banking / E-Wallet</span>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs font-mono text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Menunggu konfirmasi pembayaran otomatis dari bank...</span>
              </div>
            </motion.div>
          )}

          {/* STATE 4: PEMBAYARAN LUNAS (PALANG DIBUKA & STRUK DICETAK) */}
          {payload.state === "lunas" && (
            <motion.div
              key="lunas-screen"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto p-10 bg-emerald-950/40 border-4 border-emerald-500 text-center space-y-6 shadow-[0_20px_60px_rgba(16,185,129,0.35)] rounded-3xl"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald-500 text-slate-950 shadow-2xl">
                <CheckCircle2 className="w-14 h-14" />
              </div>

              <div>
                <WordReveal
                  text="LUNAS - HATI-HATI DI JALAN"
                  className="justify-center text-3xl sm:text-5xl font-black text-emerald-400 tracking-tight"
                  wordClassName="text-emerald-400"
                />
                <p className="text-base sm:text-lg text-slate-300 mt-2 font-medium">
                  {payload.pesan || "Pembayaran Anda telah sukses diverifikasi oleh sistem"}
                </p>
              </div>

              {/* Info Plat & Biaya */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/40 inline-flex items-center gap-6 font-mono">
                <div>
                  <span className="text-[10px] text-slate-400 block">NOMOR KENDARAAN</span>
                  <span className="text-xl font-black text-white">{payload.plat_nomor || "-"}</span>
                </div>
                <div className="w-px h-8 bg-slate-800" />
                <div>
                  <span className="text-[10px] text-slate-400 block">TOTAL TERBAYAR</span>
                  <span className="text-xl font-black text-emerald-400">
                    {formatRupiah(payload.biaya_total || 0)}
                  </span>
                </div>
              </div>

              <div className="text-sm font-mono text-emerald-300 flex items-center justify-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <span>PALANG PINTU TERBUKA • SILAKAN JALAN</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between text-xs text-slate-500 font-mono border-t border-slate-900 pt-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
          <span>SISTEM PARKIR-BOZZ AKTIF (GATE OUT & KASIR)</span>
        </div>
        <div>Mendukung QRIS Realtime & Pembayaran Tunai</div>
      </footer>
    </div>
  );
}

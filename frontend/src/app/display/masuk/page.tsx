"use client";

import React, { useEffect, useState } from "react";
import { displayMasukChannel, DisplayPayload } from "@/lib/broadcast";
import { api } from "@/lib/api";
import { AreaParkir } from "@/types";
import WordReveal from "@/components/motion/WordReveal";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Bike,
  Sparkles,
  CheckCircle2,
  Clock,
  MapPin,
  ParkingSquare,
  ShieldCheck,
  ArrowRight,
  Maximize2,
} from "lucide-react";

export default function DisplayGateMasukPage() {
  const [payload, setPayload] = useState<DisplayPayload>({
    screen: "masuk",
    state: "standby",
  });

  const [areas, setAreas] = useState<AreaParkir[]>([]);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  // Ambil data kapasitas slot per area
  const fetchAreas = async () => {
    try {
      const res = await api.get("/area-parkir");
      const list = res.data?.data || res.data || [];
      if (Array.isArray(list)) {
        setAreas(list);
      }
    } catch {
      // Fallback data demo jika backend belum running
      setAreas([
        { id_area: 1, nama_area: "Area Motor A", kapasitas: 50, terisi: 12, status_aktif: true },
        { id_area: 2, nama_area: "Area Mobil B", kapasitas: 30, terisi: 8, status_aktif: true },
      ]);
    }
  };

  useEffect(() => {
    fetchAreas();
    const areaInterval = setInterval(fetchAreas, 10000);

    // Jam Digital Real-time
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

    // Langganan Broadcast Channel khusus Gate Masuk
    const unsubscribe = displayMasukChannel.subscribe((newPayload) => {
      if (newPayload.screen === "masuk") {
        setPayload(newPayload);
        fetchAreas();

        // Jika terdeteksi/processing tiket masuk, auto-reset ke standby setelah 7 detik
        if (newPayload.state === "processing") {
          setTimeout(() => {
            setPayload({
              screen: "masuk",
              state: "standby",
            });
          }, 7000);
        }
      }
    });

    return () => {
      clearInterval(timer);
      clearInterval(areaInterval);
      unsubscribe();
    };
  }, []);

  const totalSlot = areas.reduce((acc, a) => acc + (a.kapasitas || 0), 0);
  const totalTerisi = areas.reduce((acc, a) => acc + (a.terisi || 0), 0);
  const sisaTotalSlot = Math.max(0, totalSlot - totalTerisi);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-4 sm:p-8 font-sans selection:bg-blue-600 relative overflow-hidden">
      {/* Background Lighting Grid Accents */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      {/* Top Header Signage Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 border-b-4 border-blue-900 shadow-[0_8px_20px_rgba(37,99,235,0.4)] flex items-center justify-center font-black text-2xl text-white">
            <ParkingSquare className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white">
                PARKIR<span className="text-blue-500">BOZZ</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-mono font-bold uppercase tracking-wider">
                Gate Masuk
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Layar Kendaraan Hadap Pengendara (Pos Masuk)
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
          {/* STATE 1: STANDBY GERBANG MASUK */}
          {payload.state === "standby" && (
            <motion.div
              key="standby"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4 }}
              className="max-w-4xl mx-auto text-center space-y-6"
            >
              {/* Animasi Kendaraan Masuk */}
              <div className="relative inline-block">
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                  className="inline-flex items-center justify-center w-28 h-28 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 border-2 border-blue-400 shadow-[0_12px_36px_rgba(37,99,235,0.4)] text-white mb-2"
                >
                  <Car className="w-14 h-14" />
                </motion.div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-3 bg-blue-500/20 rounded-full blur-sm" />
              </div>

              <div>
                <WordReveal
                  text="SELAMAT DATANG DI PARKIR BOZZ"
                  className="justify-center text-3xl sm:text-5xl font-black text-white tracking-tight uppercase"
                  wordClassName="text-slate-100"
                />
                <p className="text-sm sm:text-xl text-slate-300 mt-3 font-medium">
                  Silakan tempelkan kendaraan atau tekan tombol untuk mengambil tiket parkir
                </p>
              </div>

              {/* Status Palang Pintu */}
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl font-mono text-sm">
                <span className="w-3.5 h-3.5 rounded-full bg-amber-400 animate-ping" />
                <span className="text-slate-400">STATUS GERBANG:</span>
                <span className="text-amber-400 font-bold uppercase">
                  STANDBY • PALANG TERTUTUP
                </span>
              </div>

              {/* SISA SLOT PARKIR PER AREA */}
              <div className="mt-8 pt-6 border-t border-slate-800/80">
                <div className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-4 flex items-center justify-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  <span>KETERSEDIAAN SLOT PARKIR TERKINI</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left">
                  {areas.length > 0 ? (
                    areas.map((area) => {
                      const sisa = Math.max(0, area.kapasitas - area.terisi);
                      const isFull = sisa === 0;
                      return (
                        <div
                          key={area.id_area}
                          className={`p-4 rounded-2xl border transition-all ${
                            isFull
                              ? "bg-rose-950/30 border-rose-600/40"
                              : "bg-slate-900/80 border-slate-800 hover:border-blue-500/40"
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs mb-2">
                            <span className="font-bold text-white truncate">
                              {area.nama_area}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                                isFull
                                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                                  : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              }`}
                            >
                              {isFull ? "PENUH" : "TERSEDIA"}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between font-mono">
                            <span className="text-2xl font-black text-white">
                              {sisa}
                              <span className="text-xs text-slate-400 font-normal">
                                {" "}
                                slot kosong
                              </span>
                            </span>
                            <span className="text-xs text-slate-400">
                              Kapasitas {area.kapasitas}
                            </span>
                          </div>
                          {/* Progress bar */}
                          <div className="w-full bg-slate-800 h-2 rounded-full mt-2.5 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-500 ${
                                isFull ? "bg-rose-500" : "bg-emerald-400"
                              }`}
                              style={{
                                width: `${Math.min(
                                  100,
                                  Math.round((area.terisi / area.kapasitas) * 100)
                                )}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-3 text-center text-slate-500 text-xs font-mono py-4">
                      Memuat ketersediaan slot...
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* STATE 2: KENDARAAN MASUK TERDETEKSI & TIKET SEDANG DICETAK */}
          {payload.state === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-2xl mx-auto card-tactile p-8 bg-slate-900/95 border-2 border-emerald-500/60 shadow-[0_20px_60px_rgba(16,185,129,0.3)] text-center space-y-6 rounded-3xl"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold tracking-wide">
                <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
                <span>KENDARAAN BERHASIL TERCATAT</span>
              </div>

              {/* Plat Nomor Fisik Berbingkai Kontras Tinggi */}
              <div className="p-6 rounded-2xl bg-black border-4 border-slate-200 shadow-2xl inline-block px-12">
                <div className="text-4xl sm:text-6xl font-black font-mono tracking-widest text-white">
                  {payload.plat_nomor || "B 1234 BOS"}
                </div>
                <div className="text-xs text-slate-400 font-mono mt-2 tracking-wider">
                  INDONESIA • {payload.jenis ? payload.jenis.toUpperCase() : "KENDARAAN"}
                </div>
              </div>

              {/* Area Tujuan Parkir */}
              <div className="text-xl font-bold text-slate-200 font-mono">
                AREA PARKIR:{" "}
                <span className="text-emerald-400 font-black">
                  {payload.area || "Area Gedung Utama"}
                </span>
              </div>

              {/* Notifikasi Palang Terbuka & Ambil Tiket */}
              <motion.div
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="p-5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-extrabold text-lg sm:text-xl shadow-[0_12px_30px_rgba(16,185,129,0.4)] flex items-center justify-center gap-3"
              >
                <CheckCircle2 className="w-7 h-7 text-emerald-200 shrink-0" />
                <span>Silakan Ambil Tiket & Palang Terbuka!</span>
              </motion.div>

              <div className="text-xs text-slate-400 font-mono">
                Harap simpan tiket fisik Anda dengan baik untuk proses keluar gerbang.
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Footer */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between text-xs text-slate-500 font-mono border-t border-slate-900 pt-3">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>SISTEM PARKIR-BOZZ AKTIF (GATE IN)</span>
        </div>
        <div>Total Kapasitas: {sisaTotalSlot} / {totalSlot} Slot Kosong</div>
      </footer>
    </div>
  );
}

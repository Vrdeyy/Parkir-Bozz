"use client";

import React, { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Camera, CameraOff, AlertCircle } from "lucide-react";

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onClose?: () => void;
}

export default function QRScanner({ onScanSuccess, onClose }: QRScannerProps) {
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [switchingCamera, setSwitchingCamera] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const onScanSuccessRef = useRef(onScanSuccess);
  const containerId = "html5qr-code-region";

  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
  }, [onScanSuccess]);

  const startCamera = async (scanner: Html5Qrcode, cameraId: string) => {
    await scanner.start(
      cameraId || { facingMode: "environment" },
      {
        fps: 10,
        qrbox: { width: 220, height: 220 },
      },
      (decodedText) => {
        onScanSuccessRef.current(decodedText);
        if (scanner.isScanning) {
          scanner.stop().catch(() => {});
        }
      },
      () => {}
    );
  };

  useEffect(() => {
    let cancelled = false;
    const html5QrCode = new Html5Qrcode(containerId);
    scannerRef.current = html5QrCode;

    const startScanner = async () => {
      try {
        try {
          const availableCameras = await Html5Qrcode.getCameras();
          if (!cancelled) {
            setCameras(
              availableCameras.map((camera, index) => ({
                id: camera.id,
                label: camera.label || `Kamera ${index + 1}`,
              }))
            );
          }
        } catch {
          // Tetap coba kamera default; daftar perangkat mungkin belum bisa dibaca.
        }

        await startCamera(html5QrCode, selectedCameraId);
        const availableCameras = await Html5Qrcode.getCameras();
        if (!cancelled) {
          setCameras(
            availableCameras.map((camera, index) => ({
              id: camera.id,
              label: camera.label || `Kamera ${index + 1}`,
            }))
          );
          setCameraError(null);
        }
      } catch (err: any) {
        if (!cancelled) {
          setCameraError(
            err?.message || "Tidak dapat mengakses kamera. Pastikan izin kamera aktif."
          );
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      if (html5QrCode.isScanning) {
        html5QrCode.stop().catch(() => {});
      }
      if (scannerRef.current === html5QrCode) scannerRef.current = null;
    };
  }, []);

  const handleCameraChange = async (cameraId: string) => {
    const scanner = scannerRef.current;
    if (!scanner || switchingCamera) return;

    setSwitchingCamera(true);
    setCameraError(null);
    try {
      if (scanner.isScanning) await scanner.stop();
      setSelectedCameraId(cameraId);
      await startCamera(scanner, cameraId);
    } catch (err: any) {
      setCameraError(err?.message || "Kamera tidak dapat digunakan.");
    } finally {
      setSwitchingCamera(false);
    }
  };

  return (
    <div className="p-4 rounded-xl bg-slate-950 border-2 border-emerald-500/40 space-y-3 shadow-tactile">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-white">
          <Camera className="w-4 h-4 text-emerald-400" />
          <span>Scanner Kamera Aktif (html5-qrcode)</span>
        </div>
        {onClose && (
          <button
            onClick={() => {
              if (scannerRef.current?.isScanning) {
                scannerRef.current.stop().catch(() => {});
              }
              onClose();
            }}
            className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-mono"
          >
            <CameraOff className="w-3.5 h-3.5" />
            <span>Tutup Kamera</span>
          </button>
        )}
      </div>

      {cameras.length > 0 && (
        <label className="flex flex-col gap-1.5 text-xs text-slate-300">
          <span>Pilih kamera</span>
          <select
            value={selectedCameraId}
            onChange={(event) => handleCameraChange(event.target.value)}
            disabled={switchingCamera}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none focus:border-emerald-500 disabled:opacity-60"
          >
            <option value="">Kamera belakang (otomatis)</option>
            {cameras.map((camera) => (
              <option key={camera.id} value={camera.id}>
                {camera.label}
              </option>
            ))}
          </select>
        </label>
      )}

      <div
        id={containerId}
        className="overflow-hidden rounded-lg border border-slate-700 bg-slate-900 w-full max-w-sm mx-auto"
      />

      {cameraError && (
        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 font-mono">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{cameraError}</span>
        </div>
      )}

      <p className="text-[11px] text-slate-400 text-center font-mono">
        Arahkan QR Code pada tiket masuk ke sorotan kamera untuk scan otomatis
      </p>
    </div>
  );
}

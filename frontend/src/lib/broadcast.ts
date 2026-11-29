/**
 * Real-time Broadcast Channel untuk sinkronisasi seketika antara
 * Layar Kasir Petugas dan Layar Hadap Pengendara (Customer Display)
 * bekerja secara peer-to-peer antar tab / monitor tanpa delay.
 */

export type DisplayScreen = "masuk" | "keluar";

export type DisplayState = "standby" | "processing" | "scanned" | "payment" | "lunas";

export interface DisplayPayload {
  screen: DisplayScreen;
  state: DisplayState;
  plat_nomor?: string;
  jenis?: string;
  area?: string;
  kode_transaksi?: string;
  waktu_masuk?: string;
  waktu_keluar?: string;
  durasi_jam?: number | string;
  biaya_total?: number;
  metode?: "tunai" | "qris";
  jumlah_bayar?: number;
  kembalian?: number;
  qris_code?: string;
  pesan?: string;
}

export class TypedDisplayChannel {
  private channelName: string;
  private storageKey: string;
  private channel: BroadcastChannel | null = null;

  constructor(screen: DisplayScreen) {
    this.channelName = `parkir_bozz_display_${screen}_v2`;
    this.storageKey = `latest_display_${screen}_payload`;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      this.channel = new BroadcastChannel(this.channelName);
    }
  }

  emit(payload: DisplayPayload) {
    if (!this.channel && typeof window !== "undefined" && "BroadcastChannel" in window) {
      this.channel = new BroadcastChannel(this.channelName);
    }
    if (this.channel) {
      this.channel.postMessage(payload);
    }
    if (typeof window !== "undefined") {
      localStorage.setItem(this.storageKey, JSON.stringify(payload));
    }
  }

  subscribe(callback: (payload: DisplayPayload) => void): () => void {
    if (!this.channel && typeof window !== "undefined" && "BroadcastChannel" in window) {
      this.channel = new BroadcastChannel(this.channelName);
    }

    const handler = (event: MessageEvent<DisplayPayload>) => {
      if (event.data) {
        callback(event.data);
      }
    };

    if (this.channel) {
      this.channel.addEventListener("message", handler);
    }

    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        try {
          callback(JSON.parse(saved));
        } catch {}
      }
    }

    return () => {
      if (this.channel) {
        this.channel.removeEventListener("message", handler);
      }
    };
  }
}

export const displayMasukChannel = new TypedDisplayChannel("masuk");
export const displayKeluarChannel = new TypedDisplayChannel("keluar");

// Backward compatibility helper
export const displayChannel = {
  emit(payload: DisplayPayload) {
    if (payload.screen === "masuk") {
      displayMasukChannel.emit(payload);
    } else {
      displayKeluarChannel.emit(payload);
    }
  },
  subscribe(callback: (payload: DisplayPayload) => void): () => void {
    const unsubMasuk = displayMasukChannel.subscribe(callback);
    const unsubKeluar = displayKeluarChannel.subscribe(callback);
    return () => {
      unsubMasuk();
      unsubKeluar();
    };
  },
};

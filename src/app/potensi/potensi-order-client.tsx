"use client";

import React, { useState } from "react";
import { WhatsappLogo } from "@phosphor-icons/react";
import { POTENSI_DATA } from "@/lib/kpbaru-data";
import { useKpBaruCms } from "@/lib/kpbaru-store";
import { toWhatsAppUrl } from "@/lib/utils";

export function PotensiOrderForm() {
  const { potensi } = useKpBaruCms();
  const [produk, setProduk] = useState<string>(POTENSI_DATA.products[0].name);
  const [jumlah, setJumlah] = useState("100 ekor / 10 kg");
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const msg = [
      `Halo ${potensi.manager} Desa Kampung Baru, saya ingin memesan produk:`,
      `- Produk: ${produk}`,
      `- Perkiraan Jumlah: ${jumlah}`,
      `- Nama Pemesan: ${nama || "-"}`,
      `- Alamat / Tujuan: ${alamat || "-"}`,
      `Mohon info ketersediaan stok dan harga terbaru. Terima kasih.`,
    ].join("\n");

    window.open(toWhatsAppUrl(potensi.whatsapp, msg), "_blank", "noopener,noreferrer");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl bg-white border border-[#0d2b24]/10 p-6 sm:p-8 shadow-[0_20px_50px_-32px_rgba(6,21,35,0.22)] space-y-5"
    >
      <div>
        <h3 className="text-lg font-bold text-[#0d2b24]">Formulir Pemesanan BUMDes</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Terhubung langsung ke WhatsApp {potensi.manager} ({potensi.whatsappDisplay})
        </p>
      </div>

      <div>
        <label htmlFor="pot-produk" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
          Pilih Produk BUMDes
        </label>
        <select
          id="pot-produk"
          value={produk}
          onChange={(e) => setProduk(e.target.value)}
          className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm font-medium text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
        >
          {POTENSI_DATA.products.map((p) => (
            <option key={p.id} value={p.name}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="pot-nama" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
            Nama Pemesan
          </label>
          <input
            id="pot-nama"
            type="text"
            required
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama lengkap Anda"
            className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="pot-qty" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
            Jumlah Pesanan
          </label>
          <input
            id="pot-qty"
            type="text"
            required
            value={jumlah}
            onChange={(e) => setJumlah(e.target.value)}
            placeholder="Contoh: 100 ekor meri / 2 karung beras"
            className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="pot-addr" className="block text-xs font-semibold text-[#0d2b24] mb-1.5">
          Alamat / Wilayah Pengambilan
        </label>
        <input
          id="pot-addr"
          type="text"
          required
          value={alamat}
          onChange={(e) => setAlamat(e.target.value)}
          placeholder="Contoh: Kp. Cibeo RT 02 / RW 01, Desa Kampung Baru"
          className="w-full rounded-xl border border-[#0d2b24]/20 bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#0d2b24] focus:border-emerald-700 focus:bg-white focus:outline-none"
        />
      </div>

      <button
        type="submit"
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white hover:bg-emerald-800 active:scale-[0.98] transition-all"
      >
        <WhatsappLogo size={18} weight="fill" />
        <span>Kirim Pesanan via WhatsApp BUMDes</span>
      </button>
    </form>
  );
}

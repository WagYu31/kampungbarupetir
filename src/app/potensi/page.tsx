import type { Metadata } from "next";
import React from "react";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr";
import {
  DepthSpotlightCard,
  MaskTextReveal,
  PageIntro,
  ParallaxImage,
  ScrollRevealBlock,
} from "@/components/ui/motion-primitives";
import { POTENSI_DATA } from "@/lib/kpbaru-data";
import { PotensiOrderForm } from "./potensi-order-client";

export const metadata: Metadata = {
  title: "BUMDes & Potensi",
  description:
    "Potensi unggulan Desa Kampung Baru: Peternakan bebek/itik penetasan anak bebek (meri), beras lokal, dan minyak goreng oleh BUMDes Abhipraya Sakti.",
};

export default function PotensiPage() {
  return (
    <>
      <PageIntro
        eyebrow={POTENSI_DATA.manager}
        titleLines={["Peternakan Bebek &", "Ekonomi Kreatif Desa."]}
        description={POTENSI_DATA.description}
      />

      <section className="py-24 bg-[#f8f7f2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {/* 3 Product Showcases */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {POTENSI_DATA.products.map((product, idx) => (
              <ScrollRevealBlock key={product.id} delay={idx * 0.06}>
                <DepthSpotlightCard
                  tilt={3}
                  className="h-full"
                  innerClassName="overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="p-2">
                      <ParallaxImage
                        src={product.image}
                        alt={product.name}
                        aspectClass="aspect-[16/10]"
                        offset={18}
                      />
                    </div>
                    <div className="p-6 space-y-3">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#c4551a]">
                        Unit 0{idx + 1} · {POTENSI_DATA.manager}
                      </p>
                      <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#0a241e]">
                        {product.name}
                      </h2>
                      <p className="text-sm leading-relaxed text-[#475a53]">
                        {product.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <ul className="space-y-2 pt-4 border-t border-[#0a241e]/10 text-xs text-[#0a241e]">
                      {product.highlights.map((hl) => (
                        <li key={hl} className="flex items-center gap-2">
                          <CheckCircle size={15} weight="fill" className="text-[#c4551a] shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </DepthSpotlightCard>
              </ScrollRevealBlock>
            ))}
          </div>

          {/* Direct WhatsApp Order Form to BUMDes Abhipraya Sakti */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <MaskTextReveal
                as="h2"
                lines={["Pesan Langsung Ke", "BUMDes Abhipraya Sakti."]}
                italicLineIndex={1}
                italicClassName="text-[#c4551a]"
                className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#0a241e]"
              />
              <p className="text-sm leading-relaxed text-[#475a53]">
                Pemesanan anak bebek (meri/DOD), beras lokal, maupun minyak goreng dapat diajukan
                langsung melalui formulir di samping. Pesan Anda otomatis terbuka di WhatsApp
                pengurus BUMDes ({POTENSI_DATA.whatsappDisplay}).
              </p>
              <ParallaxImage
                src="/images/infrastruktur-kpbaru.jpg"
                alt="Lingkungan produktif Desa Kampung Baru"
                aspectClass="aspect-[16/10]"
                offset={20}
              />
            </div>

            <div className="lg:col-span-7">
              <PotensiOrderForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

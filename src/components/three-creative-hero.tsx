"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowUpRight,
  FileText,
  MapPin,
  Pause,
  Play,
} from "@phosphor-icons/react";
import {
  AnimatedCounter,
  MagneticButton,
  MaskTextReveal,
} from "@/components/ui/motion-primitives";
import { VILLAGE_PROFILE } from "@/lib/kpbaru-data";
import { useKpBaruCms } from "@/lib/kpbaru-store";
import { cn } from "@/lib/utils";

const HERO_SCENES = [
  {
    id: "panorama",
    code: "01",
    label: "Panorama 200,27 Ha",
    caption: "Hamparan pertanian hijau & perbukitan asri Kampung Baru",
    image: "/images/hero-kpbaru.jpg",
  },
  {
    id: "bumdes",
    code: "02",
    label: "BUMDes Bebek & Meri",
    caption: "Unit penetasan anak bebek & pangan BUMDes Abhipraya Sakti",
    image: "/images/bumdes-bebek.jpg",
  },
  {
    id: "balai",
    code: "03",
    label: "Balai Desa Cibeo",
    caption: "Pusat digitalisasi 11 surat resmi di Jl. Cibeo - Seuat KM. 2",
    image: "/images/balai-kpbaru.jpg",
  },
] as const;

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uMix;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  uniform vec2 uImageRes;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 imgRes) {
    float screenAspect = res.x / max(res.y, 1.0);
    float imgAspect = imgRes.x / max(imgRes.y, 1.0);
    vec2 scale = vec2(1.0);
    if (screenAspect > imgAspect) {
      scale.y = imgAspect / screenAspect;
    } else {
      scale.x = screenAspect / imgAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  float lum(vec3 c) {
    return dot(c, vec3(0.299, 0.587, 0.114));
  }

  void main() {
    vec2 baseUv = coverUv(vUv, uResolution, uImageRes);

    // Subtle cinema Ken Burns breathing zoom + pointer depth parallax
    float breath = 0.905 - sin(uTime * 0.22) * 0.014;
    vec2 zoomed = (baseUv - 0.5) * breath + 0.5;
    float pseudoDepth = clamp(1.0 - vUv.y * 0.78, 0.0, 1.0);
    vec2 parallax = uPointer * (0.012 + pseudoDepth * 0.022);

    float breeze = sin(baseUv.x * 12.0 + uTime * 0.75) * 0.0012 * smoothstep(0.65, 0.14, vUv.y);
    vec2 uvA = clamp(zoomed + parallax + vec2(0.0, breeze), 0.002, 0.998);

    vec3 colA = texture2D(uTexA, uvA).rgb;
    vec3 colB = texture2D(uTexB, uvA).rgb;
    vec3 col = mix(colA, colB, smoothstep(0.0, 1.0, uMix));

    float depthTex = lum(col);
    vec2 microShift = uPointer * (depthTex - 0.5) * 0.014;
    vec3 refinedA = texture2D(uTexA, clamp(uvA + microShift, 0.002, 0.998)).rgb;
    vec3 refinedB = texture2D(uTexB, clamp(uvA + microShift, 0.002, 0.998)).rgb;
    col = mix(refinedA, refinedB, smoothstep(0.0, 1.0, uMix));

    // Warm golden morning sunlight bloom from upper right
    float sunDist = length(vUv - vec2(0.84, 0.86));
    float sunGlow = exp(-sunDist * 2.1) * 0.2;
    col += vec3(1.0, 0.82, 0.54) * sunGlow;

    // Sculpted asymmetric editorial scrim: rich pine shadow bottom-left, crisp clarity upper-right
    float bottomScrim = smoothstep(0.56, 0.0, vUv.y) * 0.74;
    float leftScrim = smoothstep(0.68, 0.0, vUv.x) * smoothstep(0.75, 0.05, vUv.y) * 0.34;
    float topScrim = smoothstep(0.82, 1.0, vUv.y) * 0.26;
    float shade = clamp(bottomScrim + leftScrim + topScrim, 0.0, 0.84);
    col = mix(col, vec3(0.039, 0.141, 0.118), shade);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function ThreeCreativeHero() {
  const { profile } = useKpBaruCms();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const sceneIndexRef = useRef(0);
  const pausedRef = useRef(false);
  const reduced = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const frameScale = useTransform(scrollYProgress, [0, 1], [1, 0.975]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  useEffect(() => {
    sceneIndexRef.current = sceneIndex;
  }, [sceneIndex]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (reduced || paused) return;
    const timer = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [reduced, paused]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host || reduced) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.domElement.className = "h-full w-full block";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const loader = new THREE.TextureLoader();
    const textures = HERO_SCENES.map((s) => {
      const tex = loader.load(s.image);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });

    const uniforms = {
      uTexA: { value: textures[0] },
      uTexB: { value: textures[0] },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(host.clientWidth, host.clientHeight) },
      uImageRes: { value: new THREE.Vector2(1408, 768) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let activeTexIdx = 0;
    let targetTexIdx = 0;
    let mixVal = 0;
    let rafId = 0;
    const clock = new THREE.Clock();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", onResize);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!pausedRef.current) {
        uniforms.uTime.value += dt;
      }

      if (sceneIndexRef.current !== targetTexIdx) {
        activeTexIdx = targetTexIdx;
        targetTexIdx = sceneIndexRef.current;
        uniforms.uTexA.value = textures[activeTexIdx];
        uniforms.uTexB.value = textures[targetTexIdx];
        mixVal = 0;
      }

      if (mixVal < 1) {
        mixVal = Math.min(1, mixVal + dt * 1.15);
        uniforms.uMix.value = mixVal;
      }

      curX += (targetX - curX) * 0.055;
      curY += (targetY - curY) * 0.055;
      uniforms.uPointer.value.set(curX, curY);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      textures.forEach((t) => t.dispose());
      material.dispose();
      mesh.geometry.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reduced]);

  const activeScene = HERO_SCENES[sceneIndex];

  return (
    <>
      {/* Framed Sovereign Gallery Cinema Hero */}
      <section
        ref={sectionRef}
        className="relative bg-[#f8f7f2] pt-[88px] pb-5 px-3 sm:px-5 lg:px-6 overflow-hidden"
      >
        <motion.div
          style={reduced ? undefined : { scale: frameScale }}
          className="mx-auto max-w-[1440px] p-1.5 sm:p-2 rounded-[2rem] sm:rounded-[2.25rem] bg-[#0a241e]/[0.045] ring-1 ring-[#0a241e]/10 shadow-[0_40px_100px_-44px_rgba(10,36,30,0.44),inset_0_1px_0_rgba(255,255,255,0.85)] will-change-transform"
        >
          <div className="relative min-h-[calc(100dvh-116px)] lg:min-h-[640px] lg:max-h-[820px] w-full overflow-hidden rounded-[calc(2rem-0.375rem)] sm:rounded-[calc(2.25rem-0.5rem)] bg-[#0a241e] flex flex-col justify-between p-6 sm:p-10 lg:p-14">
            {/* Static High-Res Fallback Image + Scrim for SSR / Reduced Motion */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeScene.image}
              alt={activeScene.caption}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0a241e]/85 via-[#0a241e]/28 to-[#0a241e]/24"
            />

            {/* Live WebGL 3D Depth & Golden-Hour Shader */}
            {!reduced && <div ref={canvasHostRef} className="absolute inset-0 z-[1]" />}

            {/* Top Architectural Bar inside the Cinema Stage */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div className="luxury-glass-dark inline-flex items-center gap-2.5 rounded-full bg-[#0a241e]/64 backdrop-blur-xl px-4 py-2 text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#f5dfb3] ring-1 ring-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#dd6f2c]" aria-hidden="true" />
                <span>
                  {VILLAGE_PROFILE.tagline} · {VILLAGE_PROFILE.subdistrict}, {VILLAGE_PROFILE.regency}
                </span>
              </div>

              <div className="luxury-glass-dark hidden sm:inline-flex items-center gap-2 rounded-full bg-[#0a241e]/58 backdrop-blur-xl px-4 py-2 text-[11px] font-mono font-medium text-white/90 ring-1 ring-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
                <MapPin size={13} weight="fill" className="text-[#dd6f2c]" aria-hidden="true" />
                <span>{VILLAGE_PROFILE.coordinates.plusCode} · Jl. Cibeo-Seuat KM. 2</span>
              </div>
            </div>

            {/* Bottom Asymmetric Editorial Composition */}
            <motion.div
              style={reduced ? undefined : { y: copyY }}
              className="relative z-10 mt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end will-change-transform"
            >
              {/* Bottom-Left: Sculptural Serif Display Title + Subtext + CTAs */}
              <div className="lg:col-span-7 space-y-5">
                <MaskTextReveal
                  as="h1"
                  immediate
                  lines={["Desa Kampung Baru,", "Mandiri & Sejahtera."]}
                  italicLineIndex={1}
                  italicClassName="text-[#f5dfb3]"
                  className="text-4xl sm:text-6xl lg:text-[4.65rem] font-semibold tracking-[-0.025em] leading-[1.05] text-white"
                />

                <p className="max-w-lg text-sm sm:text-base leading-relaxed text-white/86 font-normal">
                  Portal digitalisasi 11 surat resmi warga, transparansi pembangunan, dan unit usaha
                  peternakan bebek BUMDes Abhipraya Sakti.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <MagneticButton
                    href="/layanan"
                    variant="primary"
                    icon={<FileText size={16} weight="bold" />}
                  >
                    Ajukan Surat
                  </MagneticButton>
                  <MagneticButton
                    href="/potensi"
                    variant="glass"
                    icon={<ArrowUpRight size={16} weight="bold" />}
                  >
                    BUMDes Abhipraya
                  </MagneticButton>
                </div>
              </div>

              {/* Bottom-Right: Frosted Obsidian-Jade Interactive Chapter Dock */}
              <div className="lg:col-span-5 lg:justify-self-end w-full max-w-md">
                <div className="luxury-glass-dark rounded-[1.5rem] bg-[#0a241e]/72 backdrop-blur-2xl p-3.5 ring-1 ring-white/18 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.16)] space-y-3">
                  <div className="flex items-start justify-between gap-3 px-1">
                    <div className="min-w-0">
                      <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#f5dfb3]">
                        {activeScene.code} · {activeScene.label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-white/85 line-clamp-2">
                        {activeScene.caption}
                      </p>
                    </div>
                    {!reduced && (
                      <button
                        type="button"
                        onClick={() => setPaused((p) => !p)}
                        aria-label={paused ? "Putar tayangan latar" : "Jeda tayangan latar"}
                        title={paused ? "Putar" : "Jeda"}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/18 hover:bg-[#c4551a] hover:ring-[#c4551a] transition-colors"
                      >
                        {paused ? <Play size={13} weight="fill" /> : <Pause size={13} weight="fill" />}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {HERO_SCENES.map((scene, idx) => {
                      const active = sceneIndex === idx;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => setSceneIndex(idx)}
                          className={cn(
                            "relative overflow-hidden rounded-xl px-3 py-2 text-left transition-all duration-300",
                            active
                              ? "bg-white text-[#0a241e] shadow-sm"
                              : "bg-white/[0.07] text-white/78 hover:bg-white/14 hover:text-white"
                          )}
                        >
                          <span
                            className={cn(
                              "block font-mono text-[10px] font-bold",
                              active ? "text-[#c4551a]" : "text-[#f5dfb3]/80"
                            )}
                          >
                            {scene.code}
                          </span>
                          <span className="block truncate text-[11px] font-semibold mt-0.5">
                            {scene.label}
                          </span>
                          {active && !reduced && !paused && (
                            <motion.span
                              key={`bar-${scene.id}-${sceneIndex}`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{ duration: 8, ease: "linear" }}
                              className="absolute bottom-0 left-0 right-0 h-[2.5px] origin-left bg-[#c4551a]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Dedicated Sculpted Architectural Demographic Ledger (Cleanly Below Hero) */}
      <section className="bg-[#f8f7f2] border-b border-[#0a241e]/10 py-10 sm:py-12">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-y-6 gap-x-4 items-center">
            <div className="space-y-1">
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0a241e]">
                <AnimatedCounter value={profile.population} />
              </p>
              <p className="text-xs font-medium text-[#475a53]">Jiwa Penduduk</p>
            </div>

            <div className="lg:border-l lg:border-[#0a241e]/12 lg:pl-6 space-y-1">
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0a241e]">
                <AnimatedCounter value={profile.households} />
              </p>
              <p className="text-xs font-medium text-[#475a53]">Kepala Keluarga</p>
            </div>

            <div className="lg:border-l lg:border-[#0a241e]/12 lg:pl-6 space-y-1">
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0a241e]">
                <AnimatedCounter value={profile.areaHa} decimals={2} suffix=" Ha" />
              </p>
              <p className="text-xs font-medium text-[#475a53]">Luas Wilayah Desa</p>
            </div>

            <div className="lg:border-l lg:border-[#0a241e]/12 lg:pl-6 space-y-1">
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[#c4551a] tabular-nums">
                {profile.rt} RT / {profile.rw} RW
              </p>
              <p className="text-xs font-medium text-[#475a53]">Wilayah Administratif</p>
            </div>

            <div className="col-span-2 lg:col-span-1 lg:border-l lg:border-[#0a241e]/12 lg:pl-6 space-y-1">
              <p className="font-display text-3xl sm:text-4xl font-bold italic tracking-[-0.02em] text-[#0a241e] tabular-nums">
                Est. {VILLAGE_PROFILE.history.splitYear}
              </p>
              <p className="text-xs font-medium text-[#475a53]">Pemekaran Nagara Padang</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

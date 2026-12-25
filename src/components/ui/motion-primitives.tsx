"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

export const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function MaskTextReveal({
  lines,
  className,
  lineClassName,
  italicLineIndex,
  italicClassName,
  delay = 0,
  stagger = 0.09,
  immediate = false,
  as: Tag = "h2",
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  italicLineIndex?: number;
  italicClassName?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  as?: "h1" | "h2" | "h3" | "p" | "div";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reduced = Boolean(useReducedMotion());
  const active = immediate || inView || reduced;

  return (
    <div ref={ref}>
      <Tag className={className}>
        {lines.map((line, i) => {
          const isItalic = italicLineIndex === i;
          return (
            <span
              key={`${line}-${i}`}
              className={cn(
                "block overflow-hidden pb-[0.16em] -mb-[0.16em]",
                lineClassName
              )}
            >
              <motion.span
                className={cn(
                  "block will-change-transform",
                  isItalic && "italic font-semibold",
                  isItalic && italicClassName
                )}
                initial={
                  reduced
                    ? false
                    : {
                        y: "110%",
                        opacity: 0.001,
                        clipPath: "inset(0 0 100% 0)",
                      }
                }
                animate={
                  active
                    ? {
                        y: "0%",
                        opacity: 1,
                        clipPath: "inset(0 0 0% 0)",
                      }
                    : undefined
                }
                transition={{
                  duration: 0.84,
                  delay: delay + i * stagger,
                  ease: EASE_CINEMATIC,
                }}
              >
                {line}
              </motion.span>
            </span>
          );
        })}
      </Tag>
    </div>
  );
}

export function ScrollRevealBlock({
  children,
  className,
  delay = 0,
  y = 26,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.14 });
  const reduced = Boolean(useReducedMotion());

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      animate={inView || reduced ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.74, delay, ease: EASE_CINEMATIC }}
    >
      {children}
    </motion.div>
  );
}

export function ParallaxImage({
  src,
  alt,
  className,
  aspectClass = "aspect-[16/10]",
  offset = 30,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  darkFrame = false,
}: {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  offset?: number;
  priority?: boolean;
  sizes?: string;
  darkFrame?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.11, 1.05, 1.11]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "p-1.5 rounded-[1.75rem] transition-colors",
        darkFrame
          ? "bg-white/[0.06] ring-1 ring-white/14 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
          : "bg-[#0a241e]/[0.035] ring-1 ring-[#0a241e]/10 shadow-[0_24px_60px_-36px_rgba(10,36,30,0.34),inset_0_1px_0_rgba(255,255,255,0.75)]",
        className
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-[calc(1.75rem-0.375rem)] bg-[#0a241e]",
          aspectClass
        )}
      >
        <motion.div
          style={reduced ? undefined : { y, scale }}
          className="relative w-full h-full will-change-transform"
        >
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            unoptimized={src.startsWith("data:") || src.startsWith("http")}
            sizes={sizes}
            className="object-cover"
          />
        </motion.div>
      </div>
    </div>
  );
}

export function DepthSpotlightCard({
  children,
  className,
  innerClassName,
  dark = false,
  tilt = 3.5,
  spotlightColor,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  dark?: boolean;
  tilt?: number;
  spotlightColor?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const spotX = useMotionValue(-300);
  const spotY = useMotionValue(-300);

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [tilt, -tilt]), {
    stiffness: 200,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-tilt, tilt]), {
    stiffness: 200,
    damping: 26,
  });

  const glow =
    spotlightColor ||
    (dark ? "rgba(212, 176, 106, 0.16)" : "rgba(196, 85, 26, 0.08)");
  const background = useMotionTemplate`radial-gradient(320px circle at ${spotX}px ${spotY}px, ${glow}, transparent 72%)`;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse" || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    mouseX.set(x / rect.width);
    mouseY.set(y / rect.height);
    spotX.set(x);
    spotY.set(y);
  }

  function handlePointerLeave() {
    mouseX.set(0.5);
    mouseY.set(0.5);
    spotX.set(-300);
    spotY.set(-300);
  }

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        reduced
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 1100,
              transformStyle: "preserve-3d",
            }
      }
      className={cn(
        "group relative p-1.5 rounded-[1.75rem] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        dark
          ? "bg-white/[0.06] ring-1 ring-white/14 hover:ring-[#d4b06a]/45 shadow-[0_24px_60px_-34px_rgba(4,16,13,0.75)]"
          : "bg-[#0a241e]/[0.035] ring-1 ring-[#0a241e]/10 hover:ring-[#c4551a]/38 shadow-[0_24px_60px_-42px_rgba(10,36,30,0.32)]",
        className
      )}
    >
      <div
        className={cn(
          "relative h-full overflow-hidden rounded-[calc(1.75rem-0.375rem)]",
          dark
            ? "bg-[#0a241e] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            : "bg-white text-[#0a241e] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]",
          innerClassName
        )}
      >
        {!reduced && (
          <motion.div
            aria-hidden="true"
            style={{ background }}
            className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        )}
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </motion.div>
  );
}

export function MagneticButton({
  href,
  children,
  icon,
  variant = "primary",
  className,
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  variant?: "primary" | "dark" | "outline" | "glass";
  className?: string;
  external?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 22 });
  const springY = useSpring(y, { stiffness: 260, damping: 22 });

  function handleMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.14);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.14);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  const baseStyles = cn(
    "group inline-flex items-center gap-3.5 whitespace-nowrap rounded-full pl-6 pr-2 py-2 text-[13px] font-semibold tracking-[0.01em] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4551a] focus-visible:ring-offset-2",
    variant === "primary" &&
      "bg-[#c4551a] text-white hover:bg-[#ad4712] shadow-[0_18px_36px_-14px_rgba(196,85,26,0.68),inset_0_1px_0_rgba(255,255,255,0.22)]",
    variant === "dark" &&
      "bg-[#0a241e] text-white hover:bg-[#12362d] shadow-[0_18px_36px_-16px_rgba(10,36,30,0.62),inset_0_1px_0_rgba(255,255,255,0.14)]",
    variant === "outline" &&
      "bg-white/90 text-[#0a241e] ring-1 ring-[#0a241e]/18 hover:ring-[#c4551a] hover:text-[#c4551a] shadow-[0_12px_28px_-20px_rgba(10,36,30,0.32)]",
    variant === "glass" &&
      "luxury-glass-dark bg-[#0a241e]/68 backdrop-blur-xl text-white ring-1 ring-white/25 hover:bg-[#0a241e]/86 hover:ring-[#d4b06a]/65 shadow-[0_18px_36px_-18px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.18)]",
    className
  );

  const iconWrap = cn(
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:scale-105",
    variant === "primary" && "bg-white/18 text-white",
    variant === "dark" && "bg-[#c4551a] text-white",
    variant === "outline" &&
      "bg-[#0a241e]/8 text-[#0a241e] group-hover:bg-[#c4551a] group-hover:text-white",
    variant === "glass" &&
      "bg-white/15 text-[#f5dfb3] group-hover:bg-[#c4551a] group-hover:text-white"
  );

  const content = (
    <>
      <span>{children}</span>
      {icon && <span className={iconWrap}>{icon}</span>}
    </>
  );

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={reduced ? undefined : { x: springX, y: springY }}
      className="inline-block"
    >
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={baseStyles}>
          {content}
        </a>
      ) : (
        <Link href={href} className={baseStyles}>
          {content}
        </Link>
      )}
    </motion.div>
  );
}

const EMPTY_SUBSCRIBE = () => () => {};
function getNativeScrollTimelineSupport() {
  return (
    typeof CSS !== "undefined" &&
    CSS.supports("(animation-timeline: scroll()) and (animation-range: 0% 100%)")
  );
}

export function ScrollProgressBar() {
  const reduced = Boolean(useReducedMotion());
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  const nativeCss = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    getNativeScrollTimelineSupport,
    () => false
  );

  if (reduced) return null;

  if (nativeCss) {
    return (
      <div
        aria-hidden="true"
        className="css-scroll-progress fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-gradient-to-r from-[#0a241e] via-[#c4551a] to-[#d4b06a] pointer-events-none"
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-[#0a241e] via-[#c4551a] to-[#d4b06a] pointer-events-none"
    />
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = Boolean(useReducedMotion());
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || reduced) return;
    const duration = 1100;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const next = value * eased;
      setDisplay(decimals > 0 ? Number(next.toFixed(decimals)) : Math.round(next));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, reduced, decimals]);

  const shown = reduced ? value : display;

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {new Intl.NumberFormat("id-ID", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(shown)}
      {suffix}
    </span>
  );
}

/**
 * Sovereign Porcelain Editorial Masthead (100% distinct from dark ocean-navy headers)
 */
export function PageIntro({
  eyebrow,
  titleLines,
  description,
  children,
}: {
  eyebrow?: string;
  titleLines: string[];
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-porcelain-glow border-b border-[#0a241e]/10 pt-32 pb-16 md:pt-36 md:pb-22">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl space-y-5">
          {eyebrow && (
            <div className="inline-flex items-center gap-3 text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-[#c4551a]">
              <span className="h-[1.5px] w-8 bg-[#c4551a]" aria-hidden="true" />
              <span>{eyebrow}</span>
            </div>
          )}
          <MaskTextReveal
            as="h1"
            immediate
            lines={titleLines}
            italicLineIndex={titleLines.length > 1 ? 1 : undefined}
            italicClassName="text-[#12362d]"
            className="text-4xl sm:text-6xl lg:text-[4.25rem] font-semibold tracking-[-0.025em] leading-[1.05] text-[#0a241e]"
          />
          <p className="max-w-[62ch] text-base sm:text-lg leading-relaxed text-[#475a53]">
            {description}
          </p>
          {children && <div className="pt-2">{children}</div>}
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  ArrowRight,
  MessageCircle,
  Mail,
  ShieldCheck,
  Check,
  Award,
  Globe,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  COMPANY_PROFILE,
  COLLECTIONS_DATA,
  CarpetProduct,
} from "@/lib/tajmahal_data";
import { tajmahalDb } from "@/lib/tajmahal_db";
import { CarpetCard } from "@/components/CarpetCard";
import { useShortlist } from "@/context/ShortlistContext";
import { useLanguage } from "@/context/LanguageContext";
import { HOMEPAGE_FEATURED_BLOGS } from "@/lib/seo_blogs_data";

const HERO_SLIDES = [
  {
    src: "/hmc_assets/handmadecarept---Connection-with-Customers.jpg",
    alt: "Artisans knotting and beating wool on the upright loom",
    objectPosition: "center center",
  },
  {
    src: "/hmc_assets/hmc-new2.jpg",
    alt: "Master weaver crafting traditional carpet in Bhadohi",
    objectPosition: "center 25%",
  },
  {
    src: "/hmc_assets/hedaer85.jpg",
    alt: "Natural vegetal-dyed highland wool yarn skeins",
    objectPosition: "center center",
  },
  {
    src: "/hmc_assets/hmc-header-image.jpg",
    alt: "Artisans finishing an heirloom carpet in natural sunlight",
    objectPosition: "center center",
  },
];

const ATELIER_SLIDES = [
  {
    src: "/images/site/tajmahal_master_loom.jpg",
    alt: "Master craftsman hand-knotting traditional carpet on vertical loom in Bhadohi",
    objectPosition: "center 35%",
  },
  {
    src: "/hmc_assets/DSC07389_copy_f1e575ae-d027-4d87-bc22-7418dcadfcb5.jpg",
    alt: "Master weavers working side by side on upright timber loom",
    objectPosition: "center 25%",
  },
  {
    src: "/hmc_assets/HMC3Aa.jpg",
    alt: "Senior master artisan inspecting finished hand-knotted wool carpet",
    objectPosition: "center 25%",
  },
  {
    src: "/hmc_assets/HMC1A.jpg",
    alt: "Artisan preparing natural cotton warp threads on wooden reel",
    objectPosition: "center center",
  },
];

const FEATURED_SLIDE_VARIANTS = {
  enter: (dir: number) => ({
    x: dir > 0 ? 72 : -72,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -72 : 72,
    opacity: 0,
  }),
};

export default function HomePage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<CarpetProduct[]>([]);
  const [activeTab, setActiveTab] = useState<"traditional" | "modern">("traditional");
  const [heroIndex, setHeroIndex] = useState(0);
  const [atelierIndex, setAtelierIndex] = useState(0);
  const [atelierPaused, setAtelierPaused] = useState(false);
  const { openInquiryModal } = useShortlist();

  useEffect(() => {
    loadCatalog();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [heroIndex]);

  useEffect(() => {
    if (atelierPaused) return;
    const timer = window.setInterval(() => {
      setAtelierIndex((prev) => (prev + 1) % ATELIER_SLIDES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [atelierIndex, atelierPaused]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveTab((prev) => (prev === "traditional" ? "modern" : "traditional"));
    }, 4500);
    return () => window.clearInterval(timer);
  }, [activeTab]);

  const loadCatalog = async () => {
    const list = await tajmahalDb.getProducts();
    setProducts(list);
  };

  const traditionalProducts = products.filter((p) =>
    ["mughal-super", "mughal", "kazzak"].includes(p.collection_id)
  );

  const modernProducts = products.filter((p) =>
    ["gabbeh", "moroccan", "tufted"].includes(p.collection_id)
  );

  return (
    <div className="space-y-0 bg-white text-[#1C1C1C]">
      {/* =========================================================================
          1. ARCHIVAL HERO SECTION
         ========================================================================= */}
      <section className="relative w-full h-svh min-h-[540px] max-h-[920px] flex items-center justify-center overflow-hidden bg-[#1C1C1C] pt-20 sm:pt-24 pb-16 sm:pb-20">
        {/* Cycling Crossfade Background Carousel */}
        <div className="absolute inset-0 overflow-hidden">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === heroIndex;
            return (
              <motion.div
                key={slide.src}
                initial={false}
                animate={{
                  opacity: isActive ? 1 : 0,
                  scale: isActive ? 1.03 : 1,
                }}
                transition={{
                  opacity: { duration: 1.1, ease: "easeInOut" },
                  scale: { duration: 4.4, ease: "easeOut" },
                }}
                className="absolute inset-0"
                style={{ zIndex: isActive ? 1 : 0 }}
                aria-hidden={!isActive}
              >
                <img
                  src={slide.src}
                  alt={slide.alt}
                  style={{ objectPosition: slide.objectPosition }}
                  className="w-full h-full object-cover filter brightness-[0.70] contrast-105"
                />
              </motion.div>
            );
          })}
        </div>
        <div className="absolute inset-0 z-[2] bg-black/35" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center text-white space-y-7">
          <div className="space-y-3.5 max-w-4xl mx-auto">
            <div className="text-[12.5px] sm:text-xs font-medium uppercase tracking-[0.28em] text-[#E8D39D]">
              {t("hero_tag")}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-normal uppercase tracking-[0.16em] leading-[1.2] text-white">
              {t("hero_title")}
            </h1>
          </div>

          <div className="pt-2 flex items-center justify-center">
            <Link
              href="/shop"
              className="btn-stroke-white px-9 py-3.5 text-xs font-semibold uppercase tracking-[0.22em] shadow-xl inline-block"
            >
              {t("hero_btn_explore")}
            </Link>
          </div>
        </div>

        {/* Clean Minimal Photo Indicator Dots */}
        <div
          className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5"
          role="tablist"
          aria-label="Hero showcase slides"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === heroIndex;
            return (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View slide ${idx + 1}`}
                onClick={() => setHeroIndex(idx)}
                className="p-1.5 cursor-pointer group focus:outline-none"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ease-out ${
                    isActive
                      ? "w-6 bg-white shadow-sm"
                      : "w-1.5 bg-white/45 group-hover:bg-white/80"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          2. THE ATELIER CHRONICLES SECTION
         ========================================================================= */}
      <section className="py-12 sm:py-16 bg-white border-b border-[#EBEBEB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Eyebrow Header: The Atelier Chronicles */}
          <div className="text-center space-y-1.5">
            <div className="text-[11.5px] sm:text-[12.5px] uppercase tracking-[0.28em] text-[#0F2C59] font-semibold">
              The Genesis of Every Rug
            </div>
            <h2 className="text-xl sm:text-2xl font-normal uppercase tracking-[0.18em] text-[#1C1C1C]">
              The Atelier Chronicles
            </h2>
          </div>

          {/* 4 Tall Vertical Portrait Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {/* Card 1: Trimming / Cutting on Loom */}
            <div className="relative aspect-[3/5] w-full overflow-hidden bg-zinc-100 group">
              <img
                src="/hmc_assets/1a.jpg"
                alt="Artisan weaving threads on the loom"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Card 2: Spun Yarn Skeins */}
            <div className="relative aspect-[3/5] w-full overflow-hidden bg-zinc-100 group">
              <img
                src="/hmc_assets/legacy-in-everythread.jpg"
                alt="Pure virgin spun yarn spools"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Card 3: Hands Tying Knots with Beater */}
            <div className="relative aspect-[3/5] w-full overflow-hidden bg-zinc-100 group">
              <img
                src="/hmc_assets/weaver-hmc.jpg"
                alt="Master hands knotting pile"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Card 4: Female Artisan at Loom */}
            <div className="relative aspect-[3/5] w-full overflow-hidden bg-zinc-100 group">
              <img
                src="/hmc_assets/women-empowring-hmc.jpg"
                alt="Empowered artisan weaving master carpet"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* 3 Columns of Storytelling Text */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 pt-4 max-w-6xl mx-auto">
            <div className="space-y-2 text-center md:text-left">
              <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#1C1C1C]">
                High-Altitude Fleece Grading
              </div>
              <p className="text-xs text-[#1C1C1C] leading-relaxed">
                Hand-sorting raw mountain fleece rich in natural lanolin, ensuring our spun yarns offer inherent soil resilience and a supple, velvet touch.
              </p>
            </div>

            <div className="space-y-2 text-center md:text-left">
              <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#1C1C1C]">
                Knot Density & Talim Chants
              </div>
              <p className="text-xs text-[#1C1C1C] leading-relaxed">
                Guided by the melodic recitation of the Talim, master artisans hand-tie up to 400 Persian knots per square inch on upright timber looms.
              </p>
            </div>

            <div className="space-y-2 text-center md:text-left">
              <div className="text-xs uppercase tracking-[0.2em] font-semibold text-[#1C1C1C]">
                Botanical Wash & Sun Oxidation
              </div>
              <p className="text-xs text-[#1C1C1C] leading-relaxed">
                Conditioned in botanical herb baths and cured under the open Bhadohi sun, producing an organic patina that enriches over decades of living.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. ARTISANAL MASTERY & LOOM HERITAGE BANNER
         ========================================================================= */}
      <section className="py-14 sm:py-20 bg-[#F8F9FA] border-b border-[#EBEBEB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Editorial Headline, Blended Heritage Copy & CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="space-y-4">
                <h3 className="text-xl sm:text-2xl lg:text-[25px] font-normal uppercase tracking-[0.07em] sm:tracking-[0.09em] text-[#1C1C1C] leading-snug max-w-xl mx-auto lg:mx-0">
                  <span className="block">Generational Artistry</span>
                  <span className="block">in Every Hand-Tied Knot</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#1C1C1C] max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                  Established in 1967, our Government-recognised Star Export House and Label STEP fair-trade atelier weaves 100% hand-knotted and hand-tufted rugs, tying hundreds of thousands of individual knots by hand over months of exacting discipline to preserve India&apos;s most revered carpet-weaving heritage.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/founder"
                  className="btn-fill-dark-to-stroke px-7 sm:px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] shadow-sm inline-block"
                >
                  Discover Founder Lineage
                </Link>
                <Link
                  href="/shop"
                  className="btn-stroke-dark px-7 sm:px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] inline-block"
                >
                  Browse Masterpieces
                </Link>
              </div>
            </div>

            {/* Right Column: Auto-Cycling Atelier Craft Carousel with Arrows & Dots */}
            <div className="lg:col-span-5">
              <div
                className="relative w-full aspect-[4/3] overflow-hidden bg-zinc-200 border border-[#E5E5E5] select-none group"
                onMouseEnter={() => setAtelierPaused(true)}
                onMouseLeave={() => setAtelierPaused(false)}
              >
                {ATELIER_SLIDES.map((slide, idx) => {
                  const isActive = idx === atelierIndex;
                  return (
                    <motion.div
                      key={slide.src}
                      initial={false}
                      animate={{
                        opacity: isActive ? 1 : 0,
                        scale: isActive ? 1.03 : 1,
                      }}
                      transition={{
                        opacity: { duration: 0.9, ease: "easeInOut" },
                        scale: { duration: 4.2, ease: "easeOut" },
                      }}
                      className="absolute inset-0"
                      style={{ zIndex: isActive ? 1 : 0 }}
                      aria-hidden={!isActive}
                    >
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        style={{ objectPosition: slide.objectPosition }}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  );
                })}

                {/* Subtle bottom gradient for crisp dot contrast */}
                <div className="absolute inset-x-0 bottom-0 h-20 z-[2] bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />

                {/* Left & Right Subtle Light-White Arrows (appear on image hover on desktop) */}
                <button
                  type="button"
                  onClick={() => setAtelierIndex((prev) => (prev - 1 + ATELIER_SLIDES.length) % ATELIER_SLIDES.length)}
                  aria-label="Previous atelier photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/30 hover:bg-white/55 text-[#1C1C1C] border border-white/35 backdrop-blur-md flex items-center justify-center opacity-75 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 hover:scale-105 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 stroke-[2]" />
                </button>
                <button
                  type="button"
                  onClick={() => setAtelierIndex((prev) => (prev + 1) % ATELIER_SLIDES.length)}
                  aria-label="Next atelier photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/30 hover:bg-white/55 text-[#1C1C1C] border border-white/35 backdrop-blur-md flex items-center justify-center opacity-75 md:opacity-0 md:group-hover:opacity-100 transition-all duration-300 hover:scale-105 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4 stroke-[2]" />
                </button>

                {/* Bottom Indicator Dots */}
                <div
                  className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1"
                  role="tablist"
                  aria-label="Atelier showcase slides"
                >
                  {ATELIER_SLIDES.map((slide, idx) => {
                    const isActive = idx === atelierIndex;
                    return (
                      <button
                        key={slide.src}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`View atelier slide ${idx + 1}`}
                        onClick={() => setAtelierIndex(idx)}
                        className="p-1 cursor-pointer group/dot focus:outline-none"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-all duration-500 ease-out ${
                            isActive
                              ? "w-5 bg-white/65 shadow-xs"
                              : "w-1.5 bg-white/30 group-hover/dot:bg-white/60"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. FEATURED COLLECTIONS SHOWCASE (Traditional & Modern Tabs)
         ========================================================================= */}
      <section className="py-12 sm:py-16 bg-white border-b border-[#EBEBEB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EBEBEB] pb-6">
            <div>
              <div className="hidden sm:block text-[12.5px] uppercase tracking-[0.22em] text-[#0F2C59] font-semibold">
                Curated Heirloom Pieces
              </div>
              <h2 className="text-2xl sm:text-3xl font-normal uppercase tracking-[0.16em] text-[#1C1C1C] sm:mt-1">
                <span className="sm:hidden">Featured Collections</span>
                <span className="hidden sm:inline">Featured Rug Collections</span>
              </h2>
            </div>

            {/* Collection Tabs with Gliding Bar */}
            <div className="flex items-center space-x-4 sm:space-x-6 text-[10px] sm:text-xs uppercase tracking-[0.11em] sm:tracking-[0.18em]">
              <button
                onClick={() => setActiveTab("traditional")}
                className={`relative py-1 sm:py-2 px-0.5 sm:px-1 whitespace-nowrap transition-colors ${
                  activeTab === "traditional"
                    ? "text-[#0F2C59] font-semibold"
                    : "text-[#767676] hover:text-[#1C1C1C]"
                }`}
              >
                <span>Traditional Rugs</span>
                {activeTab === "traditional" && (
                  <motion.div
                    layoutId="collectionTabIndicator"
                    className="absolute -bottom-1.5 left-0 right-0 h-[2.5px] bg-[#0F2C59] rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>

              <button
                onClick={() => setActiveTab("modern")}
                className={`relative py-1 sm:py-2 px-0.5 sm:px-1 whitespace-nowrap transition-colors ${
                  activeTab === "modern"
                    ? "text-[#0F2C59] font-semibold"
                    : "text-[#767676] hover:text-[#1C1C1C]"
                }`}
              >
                <span>Modern & Berber Rugs</span>
                {activeTab === "modern" && (
                  <motion.div
                    layoutId="collectionTabIndicator"
                    className="absolute -bottom-1.5 left-0 right-0 h-[2.5px] bg-[#0F2C59] rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            </div>
          </div>

          {/* Single-Row Carpet Showcase with Directional Left <-> Right Slide Animation */}
          <div className="overflow-hidden">
            <AnimatePresence mode="wait" initial={false} custom={activeTab === "modern" ? 1 : -1}>
              <motion.div
                key={activeTab}
                custom={activeTab === "modern" ? 1 : -1}
                variants={FEATURED_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-2 md:grid-cols-4 gap-x-4 sm:gap-x-7 lg:gap-x-9 gap-y-10"
              >
                {(activeTab === "traditional" ? traditionalProducts : modernProducts)
                  .slice(0, 4)
                  .map((product) => (
                    <CarpetCard
                      key={product.id}
                      product={product}
                      nameOnly
                      slim
                      centered
                    />
                  ))}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="text-center pt-4 sm:pt-6">
            <Link
              href="/shop"
              className="btn-stroke-navy inline-flex items-center space-x-2 px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] shadow-sm"
            >
              <span>View More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. FOUNDER TRIBUTE: LATE HAJI JALIL AHMAD ANSARI
         ========================================================================= */}
      <section className="py-12 sm:py-16 bg-[#F8F9FA] border-b border-[#EBEBEB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5 text-center">
              <div className="w-full max-w-[340px] sm:max-w-[380px] mx-auto">
                <img
                  src="/images/site/Late_Haji_Jalil_Ahmad_Ansari__found.jpg"
                  alt="Late Haji Jalil Ahmad Ansari"
                  className="w-full h-auto object-cover"
                />
                <div className="pt-3.5 text-center">
                  <div className="text-xs uppercase tracking-[0.16em] font-semibold text-[#1C1C1C]">
                    Late Haji Jalil Ahmad Ansari
                  </div>
                  <div className="text-[11.5px] uppercase tracking-widest text-[#767676] font-medium">
                    Founder &amp; Master Craftsman &middot; Bhadohi
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 text-center flex flex-col items-center space-y-5">
              <h2 className="text-2xl sm:text-3xl font-normal uppercase tracking-[0.16em] text-[#1C1C1C] leading-snug max-w-2xl">
                Six Generations of Craftsmanship &amp; Leadership
              </h2>
              <p className="text-xs sm:text-sm text-[#1C1C1C] leading-relaxed max-w-2xl">
                The foundation of Tajmahal Products was established through the dedication and leadership of Late Mr. Jalil Ahmad Ansari. Having mastered every stage of carpet production, including design development, wool dyeing, knotting, washing, clipping, and finishing, he represented Bhadohi weaving internationally for decades, serving as Honorary Secretary of the All India Carpet Manufacturers Association (AICMA) for 4 consecutive years, President of the All India Carpet Trade Fair Committee for 6 consecutive years, and an Elected Member of the Committee of Administration at CEPC New Delhi for over 18 years.
              </p>

              {/* Animated Black-Stroked Read More Button */}
              <div className="pt-2">
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-block"
                >
                  <Link
                    href="/founder"
                    className="group relative inline-flex items-center space-x-2.5 px-7 py-3 border border-[#1C1C1C] text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white transition-all duration-300 text-xs font-semibold uppercase tracking-[0.2em] shadow-xs hover:shadow-md"
                  >
                    <span>Read Founder Biography</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1.5 transition-transform duration-300" />
                  </Link>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. BLOG SPOT: BLOG POSTS
         ========================================================================= */}
      <section className="py-12 sm:py-16 bg-[#F8F9FA] border-b border-[#EBEBEB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Minimal Centered Header */}
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-normal uppercase tracking-[0.25em] text-[#1C1C1C]">
              Blog Posts
            </h2>
          </div>

          {/* Minimal 3-Column Editorial Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-12">
            {HOMEPAGE_FEATURED_BLOGS.map((blog) => (
              <article key={blog.slug} className="group flex flex-col">
                <Link
                  href={`/news/${blog.slug}`}
                  className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100 block"
                >
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </Link>

                <div className="pt-4 space-y-2">
                  <div className="text-[12px] uppercase tracking-[0.20em] text-[#8C8C8C] font-normal">
                    {blog.category}
                  </div>

                  <Link href={`/news/${blog.slug}`} className="block">
                    <h3 className="text-sm sm:text-[15.5px] font-normal uppercase tracking-[0.11em] text-[#1C1C1C] group-hover:text-[#0F2C59] transition-colors leading-relaxed">
                      {blog.title}
                    </h3>
                  </Link>

                  <p className="text-xs sm:text-[13.5px] text-[#1C1C1C] leading-relaxed line-clamp-3 font-normal">
                    {blog.metaDescription}
                  </p>

                  <div className="pt-2">
                    <Link
                      href={`/news/${blog.slug}`}
                      className="text-xs text-[#555555] hover:text-[#111111] underline underline-offset-4 decoration-[#888888] hover:decoration-[#111111] transition-all font-normal inline-block"
                    >
                      Read more
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Animated View All Button */}
          <div className="text-center pt-2">
            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="inline-block"
            >
              <Link
                href="/news"
                className="group relative inline-flex items-center space-x-2.5 px-8 sm:px-9 py-3 border border-[#1C1C1C] text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white transition-all duration-300 text-xs font-semibold uppercase tracking-[0.2em] shadow-xs hover:shadow-md"
              >
                <span>View All Articles</span>
                <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. THE AUTHENTICITY PROMISE & OFFICIAL ACCREDITATIONS
         ========================================================================= */}
      <section className="py-12 sm:py-16 bg-white border-b border-[#EBEBEB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="space-y-2">
            <h2 className="text-xs uppercase tracking-[0.25em] text-[#0F2C59] font-semibold">
              The Authenticity Promise
            </h2>
            <h3 className="text-xl sm:text-2xl font-normal uppercase tracking-[0.16em] text-[#1C1C1C]">
              Recognised & Accredited Globally
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-4xl mx-auto pt-4">
            {COMPANY_PROFILE.certifications.map((c) => (
              <div
                key={c.id}
                className="p-4 flex flex-col items-center text-center space-y-3"
              >
                <div className="h-14 w-28 relative flex items-center justify-center">
                  <img
                    src={c.image}
                    alt={c.name}
                    className="max-h-full max-w-full object-contain filter contrast-125"
                  />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#1C1C1C] uppercase tracking-wider">{c.name}</h4>
                  <p className="text-[11.5px] text-[#1C1C1C] mt-0.5">{c.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

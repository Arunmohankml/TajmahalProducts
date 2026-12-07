"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  User,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  Phone,
  MessageCircle,
  Bookmark,
  Globe,
  Check,
} from "lucide-react";
import { HmcLogo } from "./HmcLogo";
import { useShortlist } from "@/context/ShortlistContext";
import { useLanguage, LANGUAGES } from "@/context/LanguageContext";
import { COLLECTIONS_DATA, COMPANY_PROFILE } from "@/lib/tajmahal_data";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [mobileLangOpen, setMobileLangOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [headerHovered, setHeaderHovered] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const { shortlist, setIsDrawerOpen } = useShortlist();
  const { language, setLanguage, currentOption, t } = useLanguage();
  const pathname = usePathname();

  const getActiveNavKey = () => {
    if (pathname === "/about") return "explore";
    if (pathname?.startsWith("/shop")) return "collections";
    if (pathname?.startsWith("/news")) return "journal";
    if (pathname === "/contact") return "contact";
    return null;
  };

  const activeKey = getActiveNavKey();
  const currentIndicator = hoveredNav || activeKey;

  const hasTransparentHero = pathname === "/" || pathname === "/contact";
  // Keep navbar height independent of hover/dropdown states so hovering near the bottom edge
  // cannot shrink the header out from under the cursor and cause a hover flicker loop.
  const isCompactHeight = !hasTransparentHero || scrolled;
  const isTransparent =
    hasTransparentHero &&
    !scrolled &&
    !mobileOpen &&
    !searchOpen &&
    !langOpen &&
    !headerHovered &&
    !exploreOpen &&
    !collectionsOpen;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setExploreOpen(false);
    setCollectionsOpen(false);
    setSearchOpen(false);
    setLangOpen(false);
  }, [pathname]);

  // Reliable click-outside listener for language dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setLangOpen(false);
      }
    };
    if (langOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [langOpen]);

  return (
    <header
      onMouseEnter={() => setHeaderHovered(true)}
      onMouseLeave={() => {
        setHeaderHovered(false);
        setHoveredNav(null);
        setExploreOpen(false);
        setCollectionsOpen(false);
      }}
      className={`transition-[background-color,color,border-color,box-shadow] duration-300 ease-out w-full ${
        hasTransparentHero ? "fixed top-0 left-0 right-0 z-50" : "sticky top-0 z-40"
      } ${
        isTransparent
          ? "bg-transparent border-b border-transparent text-white shadow-none"
          : hasTransparentHero
          ? "bg-white/95 backdrop-blur-md border-b border-[#EBEBEB] text-[#1C1C1C] shadow-sm"
          : `bg-white border-b border-[#EBEBEB] text-[#1C1C1C] ${scrolled ? "shadow-sm" : ""}`
      }`}
    >
      {/* Top Navbar Row */}
      <div
        className={`w-full flex items-center transition-[height] duration-300 ease-out ${
          isCompactHeight ? "h-14 sm:h-16" : "h-16 sm:h-20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between w-full">
          {/* Left: Mobile hamburger & Logo grouped together on mobile */}
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            <button
              onClick={() => {
                setMobileOpen(!mobileOpen);
                setSearchOpen(false);
              }}
              className={`lg:hidden p-1.5 -ml-1.5 rounded transition-colors ${
                isTransparent ? "text-white hover:text-white/80" : "text-[#1C1C1C] hover:text-zinc-500"
              }`}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <HmcLogo variant={isTransparent ? "light" : "dark"} />
          </div>

        {/* Center: Desktop Navigation */}
        <nav
          className={`hidden lg:flex items-center space-x-8 text-[13px] font-medium uppercase tracking-[0.18em] transition-colors ${
            isTransparent ? "text-white" : "text-[#1C1C1C]"
          }`}
          onMouseLeave={() => setHoveredNav(null)}
        >
          {/* About Us Nav Item */}
          <div
            className="relative py-2"
            onMouseEnter={() => {
              setHoveredNav("explore");
              setExploreOpen(true);
              setCollectionsOpen(false);
            }}
          >
            <Link
              href="/about"
              className={`relative flex items-center space-x-1 py-1 transition-colors ${
                currentIndicator === "explore"
                  ? isTransparent
                    ? "text-white font-semibold"
                    : "text-[#1C1C1C] font-semibold"
                  : isTransparent
                  ? "hover:text-white text-white/90"
                  : "hover:text-zinc-500"
              }`}
            >
              <span>{t("nav_explore")}</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-300 ${
                  exploreOpen ? "rotate-180" : ""
                } ${isTransparent ? "text-white" : exploreOpen ? "text-[#1C1C1C]" : ""}`}
              />
              {currentIndicator === "explore" && (
                <motion.div
                  layoutId="navbar-indicator-bar"
                  className={`absolute -bottom-1 left-0 right-0 h-[2.5px] rounded-full ${
                    isTransparent ? "bg-white" : "bg-[#1C1C1C]"
                  }`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          </div>

          {/* Our Collections Nav Item */}
          <div
            className="relative py-2"
            onMouseEnter={() => {
              setHoveredNav("collections");
              setCollectionsOpen(true);
              setExploreOpen(false);
            }}
          >
            <Link
              href="/shop"
              className={`relative flex items-center space-x-1 py-1 transition-colors ${
                currentIndicator === "collections"
                  ? isTransparent
                    ? "text-white font-semibold"
                    : "text-[#1C1C1C] font-semibold"
                  : isTransparent
                  ? "hover:text-white text-white/90"
                  : "hover:text-zinc-500"
              }`}
            >
              <span>{t("nav_collections")}</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-300 ${
                  collectionsOpen ? "rotate-180" : ""
                } ${isTransparent ? "text-white" : collectionsOpen ? "text-[#1C1C1C]" : ""}`}
              />
              {currentIndicator === "collections" && (
                <motion.div
                  layoutId="navbar-indicator-bar"
                  className={`absolute -bottom-1 left-0 right-0 h-[2.5px] rounded-full ${
                    isTransparent ? "bg-white" : "bg-[#1C1C1C]"
                  }`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          </div>

          {/* Blog Spot Nav Item */}
          <div
            className="relative py-2"
            onMouseEnter={() => {
              setHoveredNav("journal");
              setExploreOpen(false);
              setCollectionsOpen(false);
            }}
          >
            <Link
              href="/news"
              className={`relative block py-1 transition-colors ${
                currentIndicator === "journal"
                  ? isTransparent
                    ? "text-white font-semibold"
                    : "text-[#1C1C1C] font-semibold"
                  : isTransparent
                  ? "hover:text-white text-white/90"
                  : "hover:text-zinc-500"
              }`}
            >
              <span>{t("nav_journal")}</span>
              {currentIndicator === "journal" && (
                <motion.div
                  layoutId="navbar-indicator-bar"
                  className={`absolute -bottom-1 left-0 right-0 h-[2.5px] rounded-full ${
                    isTransparent ? "bg-white" : "bg-[#1C1C1C]"
                  }`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          </div>

          {/* Contact */}
          <div
            className="relative py-2"
            onMouseEnter={() => {
              setHoveredNav("contact");
              setExploreOpen(false);
              setCollectionsOpen(false);
            }}
          >
            <Link
              href="/contact"
              className={`relative block py-1 transition-colors ${
                currentIndicator === "contact"
                  ? isTransparent
                    ? "text-white font-semibold"
                    : "text-[#1C1C1C] font-semibold"
                  : isTransparent
                  ? "hover:text-white text-white/90"
                  : "hover:text-zinc-500"
              }`}
            >
              <span>{t("nav_contact")}</span>
              {currentIndicator === "contact" && (
                <motion.div
                  layoutId="navbar-indicator-bar"
                  className={`absolute -bottom-1 left-0 right-0 h-[2.5px] rounded-full ${
                    isTransparent ? "bg-white" : "bg-[#1C1C1C]"
                  }`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          </div>
        </nav>

        {/* Right: Language Switcher, Account, Search, Shortlist */}
        <div className="flex items-center space-x-2.5 sm:space-x-4">
          {/* Language Switcher Dropdown - Desktop only; on mobile & tablet, cleanly accessed inside the expanded drawer */}
          <div className="relative hidden lg:block" ref={langDropdownRef}>
            <button
              type="button"
              onClick={() => setLangOpen(!langOpen)}
              className={`h-7 sm:h-8 px-2 sm:px-2.5 rounded-full flex items-center gap-1.5 select-none border transition-all duration-200 ${
                isTransparent
                  ? "border-white/30 text-white hover:bg-white/15 bg-white/5"
                  : "border-zinc-300 text-[#1C1C1C] hover:border-[#1C1C1C] hover:bg-zinc-50 bg-white"
              }`}
              title="Select Language"
              aria-label="Select Language"
              aria-expanded={langOpen}
            >
              <Globe className={`w-3.5 h-3.5 stroke-[1.8] flex-shrink-0 ${isTransparent ? "text-white" : "text-[#1C1C1C]"}`} />
              <span className="font-semibold uppercase text-[12.5px] tracking-wider leading-none">
                {currentOption.code}
              </span>
              <ChevronDown
                className={`w-3 h-3 stroke-[2] transition-transform duration-300 ease-out ${
                  langOpen ? "rotate-180" : ""
                } ${isTransparent ? "text-white/80" : "text-zinc-500"}`}
              />
            </button>

            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: "top right" }}
                  className="absolute top-full right-0 mt-2 w-56 bg-white text-[#1C1C1C] border border-[#EBEBEB] shadow-2xl rounded-xl py-2 z-50 overflow-hidden"
                >
                <div className="flex items-center justify-between px-3.5 py-1.5 border-b border-zinc-100 mb-1">
                  <span className="text-[11.5px] uppercase font-semibold text-[#1C1C1C] tracking-wider">
                    Select Language
                  </span>
                  <Globe className="w-3.5 h-3.5 text-[#1C1C1C]" />
                </div>

                <div className="max-h-72 overflow-y-auto no-scrollbar py-0.5">
                  {LANGUAGES.map((lang) => {
                    const isSelected = language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-left transition-colors ${
                          isSelected
                            ? "bg-zinc-100 font-semibold text-[#1C1C1C]"
                            : "text-[#1C1C1C] hover:bg-zinc-50"
                        }`}
                      >
                        <div className="flex items-center space-x-2.5 min-w-0">
                          <span
                            className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-bold font-mono uppercase flex-shrink-0 ${
                              isSelected ? "bg-[#1C1C1C] text-white" : "bg-zinc-100 text-zinc-700"
                            }`}
                          >
                            {lang.code}
                          </span>
                          <div className="truncate">
                            <span className="font-medium">{lang.nativeName}</span>
                            {lang.label !== lang.nativeName && (
                              <span className="text-[11.5px] text-[#1C1C1C] ml-1.5 font-normal">
                                ({lang.label})
                              </span>
                            )}
                          </div>
                        </div>

                        {isSelected && (
                          <Check className="w-4 h-4 text-[#1C1C1C] stroke-[2.5] flex-shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Search Button */}
          <button
            onClick={() => {
              setSearchOpen(!searchOpen);
              setMobileOpen(false);
            }}
            className={`p-1 transition-colors ${
              isTransparent ? "text-white hover:text-white/80" : "text-[#1C1C1C] hover:text-zinc-500"
            }`}
            title="Search Catalogue"
            aria-label="Search"
          >
            <Search className="w-5 h-5 stroke-[1.7]" />
          </button>

          {/* Admin / Account Icon */}
          <Link
            href="/admin"
            className={`p-1 transition-colors ${
              isTransparent ? "text-white hover:text-white/80" : "text-[#1C1C1C] hover:text-zinc-500"
            }`}
            title="Staff Admin Portal"
            aria-label="Admin"
          >
            <User className="w-5 h-5 stroke-[1.7]" />
          </Link>

          {/* Shortlist / Bag Icon */}
          <button
            onClick={() => setIsDrawerOpen(true)}
            className={`p-1 transition-colors relative ${
              isTransparent ? "text-white hover:text-white/80" : "text-[#1C1C1C] hover:text-zinc-500"
            }`}
            title="View Shortlist / Quotes"
            aria-label="Shortlist"
          >
            <ShoppingBag className="w-5 h-5 stroke-[1.7]" />
            {shortlist.length > 0 && (
              <span
                className={`absolute -top-1.5 -right-1.5 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
                  isTransparent ? "bg-white text-[#1C1C1C]" : "bg-[#1C1C1C] text-white"
                }`}
              >
                {shortlist.length}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>

      {/* Full-Width Mega Menu for About Us (Architectural 2-Card + 3-Column Layout) */}
      <div
        onMouseEnter={() => {
          setHoveredNav("explore");
          setExploreOpen(true);
          setCollectionsOpen(false);
        }}
        onMouseLeave={() => {
          setExploreOpen(false);
          setHoveredNav(null);
        }}
        className={`hidden lg:block absolute top-full left-0 right-0 w-full bg-white text-[#1C1C1C] border-b border-[#EBEBEB] shadow-2xl z-50 transition-all duration-300 ease-out before:absolute before:-top-3 before:left-0 before:w-full before:h-3 before:content-[''] ${
          exploreOpen
            ? "opacity-100 translate-y-0 pointer-events-auto visible"
            : "opacity-0 -translate-y-2 pointer-events-none invisible"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="grid grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left 8 cols: 4 Categorized Single-Line Navigation Columns */}
            <div className="col-span-8 grid grid-cols-4 gap-6 lg:gap-7">
              {/* Column 1: Ancestral Heritage */}
              <div className="space-y-3">
                <div className="text-[11.5px] uppercase font-bold tracking-[0.18em] text-[#1C1C1C] pb-2 border-b border-zinc-100">
                  Ancestral Heritage
                </div>
                <ul className="space-y-2.5 text-[13px] text-[#1C1C1C]">
                  <li>
                    <Link href="/about#lineage" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_lineage")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/founder" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_founder")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#artisans" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_artisans")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Founded in 1967
                    </Link>
                  </li>
                  <li>
                    <Link href="/founder" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      CEPC Leadership Tribute
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 2: Craft & Materials */}
              <div className="space-y-3">
                <div className="text-[11.5px] uppercase font-bold tracking-[0.18em] text-[#1C1C1C] pb-2 border-b border-zinc-100">
                  Craft &amp; Materials
                </div>
                <ul className="space-y-2.5 text-[13px] text-[#1C1C1C]">
                  <li>
                    <Link href="/about#artisans" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_craft")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#artisans" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Upright Looms &amp; Talim
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#pillars" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Highland Virgin Wool
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#pillars" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Botanical Dye Chemistry
                    </Link>
                  </li>
                  <li>
                    <Link href="/care" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Sun-Cured Herbal Wash
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 3: Ethics & Standards */}
              <div className="space-y-3">
                <div className="text-[11.5px] uppercase font-bold tracking-[0.18em] text-[#1C1C1C] pb-2 border-b border-zinc-100">
                  Ethics &amp; Standards
                </div>
                <ul className="space-y-2.5 text-[13px] text-[#1C1C1C]">
                  <li>
                    <Link href="/about#pillars" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_pillars")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#welfare" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_welfare")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#welfare" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Label STEP Fair Trade
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#pillars" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Star Export House QA
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Column 4: Publications & Trade */}
              <div className="space-y-3">
                <div className="text-[11.5px] uppercase font-bold tracking-[0.18em] text-[#1C1C1C] pb-2 border-b border-zinc-100">
                  Publications &amp; Trade
                </div>
                <ul className="space-y-2.5 text-[13px] text-[#1C1C1C]">
                  <li>
                    <Link href="/news" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_journal_art")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/care" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_care_manual")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/about#commissions" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Bespoke Commissions
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      {t("nav_export_desk")}
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" onClick={() => setExploreOpen(false)} className="hover:text-zinc-500 transition-colors block">
                      Factory &amp; Showrooms
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            {/* Right 4 cols: Architectural Atelier Showcase Panel */}
            <div className="col-span-4 space-y-3.5 pl-4 border-l border-zinc-100">
              <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-200 border border-zinc-200/80">
                <img
                  src="/hmc_assets/women-empowring-hmc.jpg"
                  alt="Atelier Heritage"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 ease-out"
                />
              </div>
              <div className="space-y-1.5">
                <div className="text-[11.5px] uppercase font-semibold tracking-[0.2em] text-[#767676]">
                  Atelier Dispatch &middot; Established 1967
                </div>
                <h4 className="text-sm font-semibold tracking-[0.01em] text-[#1C1C1C]">
                  Six Generations of Loom Mastery
                </h4>
                <p className="text-[12.5px] text-[#1C1C1C] leading-relaxed">
                  Bhadohi master artisans preserving centuries-old hand-knotting traditions with fair living wages.
                </p>
              </div>
              <Link
                href="/about"
                onClick={() => setExploreOpen(false)}
                className="inline-flex items-center space-x-1.5 text-[12px] uppercase tracking-[0.18em] font-semibold text-[#1C1C1C] hover:text-zinc-500 transition-colors"
              >
                <span>Read Our Atelier Story</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Mega Menu for Our Collections (Multi-Column Carpet Directory + Highlight Strip) */}
      <div
        onMouseEnter={() => {
          setHoveredNav("collections");
          setCollectionsOpen(true);
          setExploreOpen(false);
        }}
        onMouseLeave={() => {
          setCollectionsOpen(false);
          setHoveredNav(null);
        }}
        className={`hidden lg:block absolute top-full left-0 right-0 w-full bg-white text-[#1C1C1C] border-b border-[#EBEBEB] shadow-2xl z-50 max-h-[calc(100vh-5rem)] overflow-y-auto transition-all duration-300 ease-out before:absolute before:-top-3 before:left-0 before:w-full before:h-3 before:content-[''] ${
          collectionsOpen
            ? "opacity-100 translate-y-0 pointer-events-auto visible"
            : "opacity-0 -translate-y-2 pointer-events-none invisible"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 lg:py-9">
          {/* 6-Column Curated Directory */}
          <div className="grid grid-cols-6 gap-6 lg:gap-8 items-start">
            {/* Column 1: Collections */}
            <div className="space-y-3">
              <div className="text-[12px] font-semibold tracking-[0.06em] text-[#1C1C1C] pb-1.5 border-b border-zinc-100">
                Collections
              </div>
              <ul className="space-y-2 text-[13px] text-[#1C1C1C]">
                <li><Link href="/shop?collection=mughal-super" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">{t("nav_mughal_super")}</Link></li>
                <li><Link href="/shop?collection=mughal" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">{t("nav_mughal")}</Link></li>
                <li><Link href="/shop?collection=kazzak" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">{t("nav_kazzak")}</Link></li>
                <li><Link href="/shop?collection=gabbeh" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">{t("nav_gabbeh")}</Link></li>
                <li><Link href="/shop?collection=moroccan" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">{t("nav_moroccan")}</Link></li>
                <li><Link href="/shop?collection=tufted" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">{t("nav_tufted")}</Link></li>
                <li className="pt-1"><Link href="/shop" onClick={() => setCollectionsOpen(false)} className="font-semibold text-[#1C1C1C] hover:underline block">View All 55 Pieces →</Link></li>
              </ul>
            </div>

            {/* Column 2: Size */}
            <div className="space-y-3">
              <div className="text-[12px] font-semibold tracking-[0.06em] text-[#1C1C1C] pb-1.5 border-b border-zinc-100">
                Size
              </div>
              <ul className="space-y-2 text-[13px] text-[#1C1C1C]">
                <li><Link href="/shop?size=5x7" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">5 x 7 ft</Link></li>
                <li><Link href="/shop?size=6x9" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">6 x 9 ft</Link></li>
                <li><Link href="/shop?size=8x10" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">8 x 10 ft</Link></li>
                <li><Link href="/shop?size=9x12" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">9 x 12 ft</Link></li>
                <li><Link href="/shop?size=10x14" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">10 x 14 ft</Link></li>
                <li><Link href="/shop?size=12x15" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">12 x 15 ft</Link></li>
                <li><Link href="/shop?size=14x20" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">14 x 20 ft</Link></li>
                <li><Link href="/contact" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Custom Sizes</Link></li>
              </ul>
            </div>

            {/* Column 3: Color */}
            <div className="space-y-3">
              <div className="text-[12px] font-semibold tracking-[0.06em] text-[#1C1C1C] pb-1.5 border-b border-zinc-100">
                Color
              </div>
              <ul className="space-y-2 text-[13px] text-[#1C1C1C]">
                <li><Link href="/shop?color=Red" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Red</Link></li>
                <li><Link href="/shop?color=Cream" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Cream</Link></li>
                <li><Link href="/shop?color=Ivory" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Ivory</Link></li>
                <li><Link href="/shop?color=Navy" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Navy</Link></li>
                <li><Link href="/shop?color=Charcoal" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Charcoal</Link></li>
                <li><Link href="/shop?color=Gold" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Gold</Link></li>
                <li><Link href="/shop?color=Beige" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Beige</Link></li>
                <li><Link href="/shop?color=Grey" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Grey</Link></li>
                <li><Link href="/shop?color=Rust" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Rust</Link></li>
                <li><Link href="/shop?color=Sage" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Sage Green</Link></li>
              </ul>
            </div>

            {/* Column 4: Style */}
            <div className="space-y-3">
              <div className="text-[12px] font-semibold tracking-[0.06em] text-[#1C1C1C] pb-1.5 border-b border-zinc-100">
                Style
              </div>
              <ul className="space-y-2 text-[13px] text-[#1C1C1C]">
                <li><Link href="/shop?style=Traditional" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Traditional</Link></li>
                <li><Link href="/shop?style=Floral%20Medallion" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Floral Medallion</Link></li>
                <li><Link href="/shop?style=Caucasian%20Tribal" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Caucasian Tribal</Link></li>
                <li><Link href="/shop?style=Berber" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Minimal &amp; Berber</Link></li>
                <li><Link href="/shop?style=Contemporary" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Contemporary</Link></li>
                <li><Link href="/shop?style=Heirloom" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Luxury Heirloom</Link></li>
              </ul>
            </div>

            {/* Column 5: Construction */}
            <div className="space-y-3">
              <div className="text-[12px] font-semibold tracking-[0.06em] text-[#1C1C1C] pb-1.5 border-b border-zinc-100">
                Construction
              </div>
              <ul className="space-y-2 text-[13px] text-[#1C1C1C]">
                <li><Link href="/shop?weave=Hand-Knotted" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Hand-Knotted</Link></li>
                <li><Link href="/shop?weave=Fine%20Knot" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Fine Knot Count</Link></li>
                <li><Link href="/shop?weave=Highest%20Knot" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Highest Knot Density</Link></li>
                <li><Link href="/shop?weave=Hand-Tufted" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Hand-Tufted</Link></li>
              </ul>
            </div>

            {/* Column 6: Material & Trade */}
            <div className="space-y-3">
              <div className="text-[12px] font-semibold tracking-[0.06em] text-[#1C1C1C] pb-1.5 border-b border-zinc-100">
                Material &amp; Trade
              </div>
              <ul className="space-y-2 text-[13px] text-[#1C1C1C]">
                <li><Link href="/shop?material=Highland%20Wool" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">100% Highland Wool</Link></li>
                <li><Link href="/shop?material=Hand-Spun%20Wool" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Hand-Spun Wool</Link></li>
                <li><Link href="/shop?material=Silk" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Wool &amp; Natural Silk</Link></li>
                <li><Link href="/shop?material=Wool-Blend" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">Wool / Wool-Blend</Link></li>
                <li className="pt-1 border-t border-zinc-100"><Link href="/contact" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">{t("nav_bespoke_sizes")}</Link></li>
                <li><Link href="/contact" onClick={() => setCollectionsOpen(false)} className="hover:text-zinc-500 transition-colors block">{t("nav_arch_orders")}</Link></li>
              </ul>
            </div>
          </div>

          {/* Bottom Architectural Highlight Strip */}
          <div className="mt-7 pt-5 border-t border-zinc-100 grid grid-cols-3 gap-6">
            <Link
              href="/shop?collection=mughal-super"
              onClick={() => setCollectionsOpen(false)}
              className="group flex items-center space-x-3.5"
            >
              <div className="w-14 h-16 overflow-hidden bg-zinc-100 border border-zinc-200 flex-shrink-0">
                <img
                  src="/images/mughal-super/01-kashan-p109-red-cream.jpg"
                  alt="Signature Heirlooms"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1C1C] group-hover:text-zinc-500 transition-colors">
                  Signature Heirlooms
                </div>
                <div className="text-[12px] text-[#1C1C1C] mt-0.5">
                  Mughal Super fine-knot masterworks.
                </div>
              </div>
            </Link>

            <Link
              href="/shop?collection=kazzak"
              onClick={() => setCollectionsOpen(false)}
              className="group flex items-center space-x-3.5"
            >
              <div className="w-14 h-16 overflow-hidden bg-zinc-100 border border-zinc-200 flex-shrink-0">
                <img
                  src="/images/kazzak/kazzak_01.jpg"
                  alt="Archival Tribal Weaves"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1C1C] group-hover:text-zinc-500 transition-colors">
                  Archival Tribal Weaves
                </div>
                <div className="text-[12px] text-[#1C1C1C] mt-0.5">
                  Hand-knotted Caucasian geometry.
                </div>
              </div>
            </Link>

            <Link
              href="/contact"
              onClick={() => setCollectionsOpen(false)}
              className="group flex items-center space-x-3.5"
            >
              <div className="w-14 h-16 overflow-hidden bg-zinc-100 border border-zinc-200 flex-shrink-0">
                <img
                  src="/images/tufted/11-tufted-circle-motif.jpg"
                  alt="Bespoke Commissions"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div>
                <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#1C1C1C] group-hover:text-zinc-500 transition-colors">
                  Bespoke &amp; Trade
                </div>
                <div className="text-[12px] text-[#1C1C1C] mt-0.5">
                  Custom sizes &amp; architectural orders.
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
      {/* Search Dropdown - Absolute overlay directly below the navbar row */}
      <div
        className={`absolute top-full left-0 right-0 w-full overflow-hidden transition-all duration-300 ease-out border-b border-[#EBEBEB] bg-[#F8F9FA] shadow-md z-40 ${
          searchOpen
            ? "max-h-24 opacity-100 py-3 px-4 visible pointer-events-auto"
            : "max-h-0 opacity-0 py-0 px-4 border-none invisible pointer-events-none"
        }`}
      >
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <Search className="w-4 h-4 text-[#1C1C1C]" />
          <input
            type="text"
            placeholder="Search by collection (Kazzak, Gabbeh, Mughal), colorway, or design code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchQuery.trim()) {
                window.location.href = `/shop?q=${encodeURIComponent(searchQuery)}`;
              }
            }}
            className="w-full bg-transparent text-xs text-[#1C1C1C] outline-none placeholder-[#767676]"
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="text-xs text-[#767676] hover:text-[#1C1C1C] uppercase tracking-wider"
          >
            Close
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer - Full-width dropdown overlay below header */}
      <div
        className={`lg:hidden absolute top-full left-0 right-0 w-full bg-white border-b border-[#EBEBEB] overflow-y-auto ${isCompactHeight ? "max-h-[calc(100vh-3.5rem)] sm:max-h-[calc(100vh-4rem)]" : "max-h-[calc(100vh-4rem)] sm:max-h-[calc(100vh-5rem)]"} transition-all duration-300 ease-out shadow-2xl z-50 ${
          mobileOpen
            ? "opacity-100 py-6 px-6 visible pointer-events-auto"
            : "opacity-0 py-0 px-6 max-h-0 invisible pointer-events-none"
        }`}
      >
        <div className="flex flex-col space-y-3 text-xs uppercase tracking-[0.18em] font-medium text-[#1C1C1C]">
          <Link
            href="/shop"
            onClick={() => setMobileOpen(false)}
            className="py-2.5 border-b border-zinc-100 flex items-center justify-between hover:text-zinc-500 transition-colors"
          >
            <span>{t("nav_collections")} (55 Pieces)</span>
            <span className="text-[#1C1C1C]">→</span>
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileOpen(false)}
            className="py-2.5 border-b border-zinc-100 flex items-center justify-between hover:text-zinc-500 transition-colors"
          >
            <span>{t("nav_explore")} · Six Generations</span>
            <span className="text-zinc-400">→</span>
          </Link>
          <Link
            href="/founder"
            onClick={() => setMobileOpen(false)}
            className="py-2.5 border-b border-zinc-100 flex items-center justify-between hover:text-zinc-500 transition-colors"
          >
            <span>Founder Biography · Haji Jalil</span>
            <span className="text-zinc-400">→</span>
          </Link>
          <Link
            href="/news"
            onClick={() => setMobileOpen(false)}
            className="py-2.5 border-b border-zinc-100 flex items-center justify-between hover:text-zinc-500 transition-colors"
          >
            <span>{t("nav_journal")} · Stories</span>
            <span className="text-zinc-400">→</span>
          </Link>
          <Link
            href="/care"
            onClick={() => setMobileOpen(false)}
            className="py-2.5 border-b border-zinc-100 flex items-center justify-between hover:text-zinc-500 transition-colors"
          >
            <span>Carpet Care & Restoration</span>
            <span className="text-zinc-400">→</span>
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="py-2.5 border-b border-zinc-100 flex items-center justify-between hover:text-zinc-500 transition-colors"
          >
            <span>{t("nav_contact")} & Bespoke Inquiries</span>
            <span className="text-zinc-400">→</span>
          </Link>
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="py-2.5 text-[#1C1C1C] font-semibold flex items-center justify-between hover:underline"
          >
            <span>{t("nav_admin")} Portal</span>
            <span className="text-[#1C1C1C]">→</span>
          </Link>
        </div>

        {/* Collapsible Language Selector for Mobile - Expanded by user toggle */}
        <div className="pt-3 pb-1 border-t border-zinc-100">
          <button
            type="button"
            onClick={() => setMobileLangOpen(!mobileLangOpen)}
            className="w-full flex items-center justify-between py-2.5 text-left group cursor-pointer"
            aria-expanded={mobileLangOpen}
          >
            <div className="flex items-center space-x-2">
              <Globe className="w-3.5 h-3.5 text-[#1C1C1C]" />
              <span className="text-[11.5px] uppercase font-semibold text-[#767676] group-hover:text-[#1C1C1C] tracking-wider">
                Select Language ({currentOption?.nativeName || "English"})
              </span>
            </div>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#1C1C1C] transition-transform duration-300 ${
                mobileLangOpen ? "rotate-180 text-[#1C1C1C]" : ""
              }`}
            />
          </button>

          {/* Expandable Language Grid */}
          <div
            className={`overflow-hidden transition-all duration-300 ease-out ${
              mobileLangOpen
                ? "max-h-80 opacity-100 pt-2 pb-1 visible"
                : "max-h-0 opacity-0 invisible pointer-events-none"
            }`}
          >
            <div className="grid grid-cols-2 gap-1.5">
              {LANGUAGES.map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      setLanguage(lang.code);
                      setMobileLangOpen(false);
                    }}
                    className={`py-2 px-2.5 text-xs rounded-lg flex items-center justify-between border transition-all ${
                      isSelected
                        ? "border-[#1C1C1C] bg-[#1C1C1C] text-white font-semibold shadow-xs"
                        : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    <div className="flex items-center space-x-2 min-w-0">
                      <span
                        className={`w-4 h-4 rounded text-[10px] font-bold font-mono uppercase flex items-center justify-center flex-shrink-0 ${
                          isSelected ? "bg-white/20 text-white" : "bg-zinc-200 text-zinc-700"
                        }`}
                      >
                        {lang.code}
                      </span>
                      <span className="truncate text-[12.5px]">{lang.nativeName}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5] flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-3">
          <a
            href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
              "Namaste Tajmahal Products, I would like to inquire about your handmade carpets."
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative w-full py-3 px-4 bg-[#1C1C1C] hover:bg-white text-white hover:text-[#1C1C1C] border border-[#1C1C1C] text-xs uppercase tracking-wider font-semibold flex items-center justify-center space-x-2 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
          >
            <MessageCircle className="w-4 h-4 fill-current text-white group-hover:text-[#1C1C1C] transition-colors duration-300" />
            <span className="transition-colors duration-300">WhatsApp Hotline (+91 82995 01435)</span>
          </a>
        </div>
      </div>

      {/* Mobile Drawer Backdrop Tint */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className={`lg:hidden fixed inset-0 ${isCompactHeight ? "top-14 sm:top-16" : "top-16 sm:top-20"} bg-black/40 backdrop-blur-xs z-40 transition-opacity`}
          aria-hidden="true"
        />
      )}
      </header>
    );
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  MessageCircle,
  Mail,
  Copy,
  Check,
  Bookmark,
  ShieldCheck,
  ZoomIn,
  Plus,
  Minus,
} from "lucide-react";
import {
  CarpetProduct,
  COMPANY_PROFILE,
  COLLECTIONS_DATA,
  createWhatsAppInquiryLink,
  createEmailInquiryLink,
} from "@/lib/tajmahal_data";
import { tajmahalDb } from "@/lib/tajmahal_db";
import { useShortlist } from "@/context/ShortlistContext";
import { CarpetCard } from "@/components/CarpetCard";

interface SizeOption {
  label: string;
  cm: string;
}

const STANDARD_FALLBACK_SIZES: SizeOption[] = [
  { label: "5 x 7 ft", cm: "152 x 213 cm" },
  { label: "6 x 9 ft", cm: "183 x 274 cm" },
  { label: "8 x 10 ft", cm: "244 x 305 cm" },
  { label: "9 x 12 ft", cm: "274 x 366 cm" },
];

function formatFtToCm(w: number, h: number): string {
  return `${Math.round(w * 30.48)} x ${Math.round(h * 30.48)} cm`;
}

function getSelectableSizes(sizeText: string): SizeOption[] {
  const lower = (sizeText || "").toLowerCase();
  const options: SizeOption[] = [];
  const seen = new Set<string>();

  const addOpt = (w: number, h: number) => {
    const label = `${w} x ${h} ft`;
    if (!seen.has(label)) {
      seen.add(label);
      options.push({ label, cm: formatFtToCm(w, h) });
    }
  };

  if (lower.includes("5x7") && lower.includes("12x15")) {
    addOpt(5, 7);
    addOpt(6, 9);
    addOpt(8, 10);
    addOpt(9, 12);
    addOpt(12, 15);
  } else if (lower.includes("9x12") && lower.includes("14x20")) {
    addOpt(9, 12);
    addOpt(10, 14);
    addOpt(12, 15);
    addOpt(14, 20);
  } else {
    const matches = Array.from(sizeText.matchAll(/(\d+)\s*x\s*(\d+)/gi));
    for (const m of matches) {
      addOpt(Number(m[1]), Number(m[2]));
    }
  }

  for (const fallback of STANDARD_FALLBACK_SIZES) {
    if (options.length >= 4) break;
    if (!seen.has(fallback.label)) {
      seen.add(fallback.label);
      options.push(fallback);
    }
  }

  options.push({ label: "Custom Size", cm: "Made to Order" });
  return options;
}

export default function CarpetDetailPage() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string);

  const [product, setProduct] = useState<CarpetProduct | null>(null);
  const [related, setRelated] = useState<CarpetProduct[]>([]);
  const [copied, setCopied] = useState(false);
  const [selectedSize, setSelectedSize] = useState("");
  const [customSize, setCustomSize] = useState("");
  const customInputRef = useRef<HTMLInputElement>(null);
  const [clientNotes, setClientNotes] = useState("");
  const [openAccordion, setOpenAccordion] = useState<string | null>("specs");

  const toggleAccordion = (key: string) => {
    setOpenAccordion((prev) => (prev === key ? null : key));
  };

  // Circular Zoom Loupe State (Amazon-style, desktop only)
  const [zoomActive, setZoomActive] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setContainerSize({ width: rect.width, height: rect.height });
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    setZoomActive(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setContainerSize({ width: rect.width, height: rect.height });
    setMousePos({
      x: Math.max(0, Math.min(rect.width, e.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, e.clientY - rect.top)),
    });
  };

  const handleMouseLeave = () => {
    setZoomActive(false);
  };

  const { isInShortlist, addToShortlist, removeFromShortlist, openInquiryModal } = useShortlist();

  useEffect(() => {
    async function loadData() {
      const all = await tajmahalDb.getProducts();
      const current = all.find((p) => p.id === id) || all[0];
      setProduct(current);
      if (current) {
        const opts = getSelectableSizes(current.size);
        if (opts.length > 0) setSelectedSize(opts[0].label);
      }

      if (current) {
        const others = all
          .filter((p) => p.id !== current.id && p.collection_id === current.collection_id)
          .slice(0, 4);
        setRelated(others);
      }
    }
    loadData();
  }, [id]);

  if (!product) {
    return (
      <div className="py-24 text-center text-xs uppercase tracking-widest text-[#1C1C1C]">
        Loading carpet details...
      </div>
    );
  }

  const isShortlisted = isInShortlist(product.id);

  const handleToggleShortlist = () => {
    if (isShortlisted) {
      removeFromShortlist(product.id);
    } else {
      addToShortlist(product);
    }
  };

  const handleCopySpecs = () => {
    const text = `*Tajmahal Products: Carpet Specification*\n` +
      `Piece: ${product.title}\n` +
      `Code: ${product.order_code}\n` +
      `Collection: ${product.collection_name}\n` +
      `Colorway: ${product.color}\n` +
      `Weave: ${product.weave}\n` +
      `Material: ${product.material}\n` +
      `Finish: ${product.finish}\n` +
      `Style: ${product.style}\n` +
      (requestedDimension ? `Requested Size: ${requestedDimension}\n` : `Standard Size: ${product.size}\n`) +
      (clientNotes ? `Notes: ${clientNotes}\n` : "") +
      `Origin: Bhadohi, Uttar Pradesh, India\n` +
      `Direct Hotline: +91 82995 01435 | tmproducts.bhadohi@gmail.com`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const sizeOptions = getSelectableSizes(product.size);
  const requestedDimension =
    customSize.trim() ||
    (selectedSize && selectedSize !== "Custom Size" ? selectedSize : "");

  const whatsAppLink = createWhatsAppInquiryLink(product, requestedDimension, clientNotes);
  const emailLink = createEmailInquiryLink(product, requestedDimension, clientNotes);

  const displayName = product.title;
  const displayColl = product.collection_name;
  const showCollectionSuffix = !displayName.toLowerCase().includes(displayColl.toLowerCase());

  return (
    <div className="bg-white text-[#1C1C1C] min-h-screen">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#EBEBEB] py-3.5 px-4 sm:px-6 lg:px-8 text-xs text-[#1C1C1C]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/shop"
            className="flex items-center space-x-1.5 hover:text-[#1C1C1C] transition-colors uppercase tracking-wider"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Collections</span>
          </Link>

          <div className="text-[12.5px] uppercase tracking-widest text-[#1C1C1C] font-mono">
            {product.order_code}
          </div>
        </div>
      </div>

      {/* Main Product Showcase */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Image Gallery with Amazon-style Circular Zoom (Refined Size: lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-4">
            <div
              onMouseEnter={handleMouseEnter}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative aspect-[3/4] w-full bg-[#F5F5F5] overflow-hidden border border-zinc-200 cursor-default md:cursor-crosshair group select-none shadow-sm"
            >
              <img
                src={product.image_url}
                alt={product.title}
                className="w-full h-full object-cover object-center pointer-events-none select-none"
              />
              <div className="absolute top-4 left-4 bg-white/95 px-3 py-1 text-[12px] uppercase font-semibold tracking-wider text-[#1C1C1C] border border-zinc-200 pointer-events-none">
                {product.collection_name} Collection
              </div>

              {/* Amazon Zoom Hint Badge (hidden on mobile screen) */}
              {!zoomActive && (
                <div className="hidden md:flex absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-2.5 py-1 text-[11.5px] uppercase font-semibold tracking-wider text-[#1C1C1C] border border-zinc-200 items-center space-x-1.5 shadow-sm pointer-events-none">
                  <ZoomIn className="w-3.5 h-3.5 text-[#1C1C1C]" />
                  <span>Hover to Zoom Weave</span>
                </div>
              )}

              {/* Amazon-style Circular Zoom Loupe Magnifier (hidden on mobile screen) */}
              {zoomActive && containerSize.width > 0 && (
                <div
                  className="hidden md:block absolute pointer-events-none rounded-full overflow-hidden border-2 border-white shadow-[0_12px_40px_rgba(0,0,0,0.45)] z-30 ring-1 ring-black/20 bg-white"
                  style={{
                    width: "210px",
                    height: "210px",
                    left: `${mousePos.x}px`,
                    top: `${mousePos.y}px`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <img
                    src={product.image_url}
                    alt={product.title}
                    className="absolute pointer-events-none select-none"
                    style={{
                      width: `${containerSize.width * 2.6}px`,
                      height: `${containerSize.height * 2.6}px`,
                      maxWidth: "none",
                      left: `${105 - mousePos.x * 2.6}px`,
                      top: `${105 - mousePos.y * 2.6}px`,
                    }}
                  />
                  <div className="absolute inset-0 rounded-full border border-white/40 pointer-events-none" />
                </div>
              )}
            </div>

            <p className="text-xs text-[#1C1C1C] text-center italic">
              Photographed under natural ambient light · Handcrafted in Bhadohi, India
            </p>
          </div>

          {/* Right Column: Editorial Overview, Size Selector, Inquiry Actions & Expandable Accordions */}
          <div className="lg:col-span-7 space-y-6 lg:pl-4">
            <div className="space-y-3 border-b border-[#EBEBEB] pb-6">
              <div className="text-xs uppercase tracking-[0.25em] font-semibold text-[#1C1C1C]">
                Handmade {displayColl} Carpet · Ref: {product.order_code}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-normal tracking-[0.02em] text-[#1C1C1C] leading-snug">
                {showCollectionSuffix ? `${displayName} | ${displayColl}` : displayName}
              </h1>

              <div className="text-lg sm:text-xl font-semibold text-[#1C1C1C] uppercase tracking-wider pt-1">
                Price on Request
              </div>

              <p className="text-sm sm:text-[15.5px] text-[#1C1C1C] leading-relaxed pt-1">
                {product.description}
              </p>
            </div>

            {/* Choosable Size Boxes */}
            <div className="space-y-3 border-b border-[#EBEBEB] pb-6">
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs sm:text-sm font-semibold text-[#1C1C1C]">
                  Available Size:
                </span>
                {requestedDimension && (
                  <span className="text-xs font-medium text-[#767676]">
                    Selected: <strong className="text-[#1C1C1C]">{requestedDimension}</strong>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {sizeOptions.map((opt) => {
                  const isActive =
                    opt.label === "Custom Size"
                      ? Boolean(customSize.trim()) || selectedSize === "Custom Size"
                      : !customSize.trim() && selectedSize === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => {
                        setSelectedSize(opt.label);
                        if (opt.label === "Custom Size") {
                          customInputRef.current?.focus();
                        } else {
                          setCustomSize("");
                        }
                      }}
                      className={`px-3.5 py-2 border text-center transition-all duration-200 min-w-[96px] cursor-pointer ${
                        isActive
                          ? "border-[#1C1C1C] bg-[#1C1C1C] text-white"
                          : "border-zinc-300 bg-white text-[#1C1C1C] hover:border-[#1C1C1C]"
                      }`}
                    >
                      <div className="text-xs font-semibold tracking-wide">{opt.label}</div>
                      <div className={`text-[10.5px] mt-0.5 ${isActive ? "text-zinc-300" : "text-zinc-500"}`}>
                        {opt.cm}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Dimension Input */}
            <div className="space-y-3 bg-[#F8F9FA] p-5 border border-[#EBEBEB]">
              <div className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#1C1C1C]">
                Custom Dimension / Project Notes:
              </div>
              <input
                ref={customInputRef}
                type="text"
                placeholder="Required custom dimensions (e.g. 9 x 12 ft, hallway runner)"
                value={customSize}
                onChange={(e) => setCustomSize(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 outline-none text-[#1C1C1C] focus:border-[#1C1C1C] transition-colors"
              />
              <input
                type="text"
                placeholder="Placement / Delivery Notes (e.g. Living room, export to USA)"
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-300 outline-none text-[#1C1C1C] focus:border-[#1C1C1C] transition-colors"
              />
            </div>

            {/* Direct Inquiry Actions */}
            <div className="space-y-3">
              <a
                href={whatsAppLink}
                target="_blank"
                rel="noopener noreferrer"
                onClick={async () => {
                  await tajmahalDb.createInquiry({
                    clientName: "WhatsApp Inquirer",
                    email: "direct_whatsapp@client.com",
                    phone: COMPANY_PROFILE.phoneNumbers[0],
                    productId: product.id,
                    productTitle: product.title,
                    collectionName: product.collection_name,
                    productCode: product.order_code,
                    requestedSize: requestedDimension || product.size,
                    notes: clientNotes,
                    channel: "whatsapp_click",
                  });
                }}
                className="w-full py-4 px-6 bg-[#1C1C1C] hover:bg-white text-white hover:text-[#1C1C1C] border border-[#1C1C1C] text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] flex items-center justify-center space-x-2 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99]"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Enquire on WhatsApp</span>
              </a>

              <a
                href={emailLink}
                onClick={async () => {
                  await tajmahalDb.createInquiry({
                    clientName: "Email RFQ Inquirer",
                    email: COMPANY_PROFILE.emails[0],
                    phone: "",
                    productId: product.id,
                    productTitle: product.title,
                    collectionName: product.collection_name,
                    productCode: product.order_code,
                    requestedSize: requestedDimension || product.size,
                    notes: clientNotes,
                    channel: "email_click",
                  });
                }}
                className="btn-stroke-dark w-full py-4 px-6 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] flex items-center justify-center space-x-2 shadow-sm"
              >
                <Mail className="w-4 h-4" />
                <span>Request Email Quotation</span>
              </a>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleToggleShortlist}
                  className={`py-3 px-4 text-xs sm:text-sm uppercase tracking-wider font-semibold flex items-center justify-center space-x-1.5 transition-all duration-300 ${
                    isShortlisted
                      ? "bg-[#1C1C1C] text-white border border-[#1C1C1C]"
                      : "btn-stroke-dark"
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isShortlisted ? "fill-current" : ""}`} />
                  <span>{isShortlisted ? "Shortlisted" : "Shortlist Piece"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopySpecs}
                  className="btn-stroke-dark py-3 px-4 text-xs sm:text-sm uppercase tracking-wider font-semibold flex items-center justify-center space-x-1.5"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Details</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Clean Expandable Accordion Sections */}
            <div className="border-y border-[#EBEBEB] divide-y divide-[#EBEBEB] pt-1">
              {/* 1. Know your carpet */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("specs")}
                  aria-expanded={openAccordion === "specs"}
                  className="w-full py-4 flex items-center justify-between text-left text-sm sm:text-base font-medium text-[#1C1C1C] hover:opacity-75 transition-opacity"
                >
                  <span>Know your carpet</span>
                  {openAccordion === "specs" ? (
                    <Minus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  ) : (
                    <Plus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === "specs" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <dl className="grid grid-cols-2 gap-x-6 gap-y-3.5 pb-5 text-xs sm:text-sm text-[#1C1C1C]">
                        <div>
                          <dt className="text-xs uppercase tracking-wider font-medium text-[#1C1C1C]">Weave Technique</dt>
                          <dd className="font-semibold pt-0.5">{product.weave}</dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider font-medium text-[#1C1C1C]">Material</dt>
                          <dd className="font-semibold pt-0.5">{product.material}</dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider font-medium text-[#1C1C1C]">Colorway</dt>
                          <dd className="font-semibold pt-0.5">{product.color}</dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider font-medium text-[#1C1C1C]">Finish / Wash</dt>
                          <dd className="font-semibold pt-0.5">{product.finish}</dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider font-medium text-[#1C1C1C]">Design Style</dt>
                          <dd className="font-semibold pt-0.5">{product.style}</dd>
                        </div>
                        <div>
                          <dt className="text-xs uppercase tracking-wider font-medium text-[#1C1C1C]">Dimensions</dt>
                          <dd className="font-semibold pt-0.5">{product.size}</dd>
                        </div>
                      </dl>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 2. Care & maintenance */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("care")}
                  aria-expanded={openAccordion === "care"}
                  className="w-full py-4 flex items-center justify-between text-left text-sm sm:text-base font-medium text-[#1C1C1C] hover:opacity-75 transition-opacity"
                >
                  <span>Care &amp; repair</span>
                  {openAccordion === "care" ? (
                    <Minus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  ) : (
                    <Plus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === "care" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 space-y-2 text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
                        <p>Vacuum gently using a suction-only attachment without rotating beater bars. Rotate your rug 180 degrees every six months for even light exposure.</p>
                        <p>For spills, blot immediately with a clean white cloth and cold water. See our full <Link href="/care" className="underline font-semibold">Carpet Care &amp; Restoration Guide</Link> for specialist wool care.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 3. Custom sizing & commissions */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("bespoke")}
                  aria-expanded={openAccordion === "bespoke"}
                  className="w-full py-4 flex items-center justify-between text-left text-sm sm:text-base font-medium text-[#1C1C1C] hover:opacity-75 transition-opacity"
                >
                  <span>Custom sizing &amp; bespoke orders</span>
                  {openAccordion === "bespoke" ? (
                    <Minus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  ) : (
                    <Plus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === "bespoke" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 space-y-2 text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
                        <p>Every design can be custom-loomed to residential, hospitality, or architectural dimensions (runners, oversized estates, and irregular plans) as well as custom color palettes.</p>
                        <p>Direct loom-progress photography is shared via WhatsApp throughout weaving and finishing.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 4. Shipping & export */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("shipping")}
                  aria-expanded={openAccordion === "shipping"}
                  className="w-full py-4 flex items-center justify-between text-left text-sm sm:text-base font-medium text-[#1C1C1C] hover:opacity-75 transition-opacity"
                >
                  <span>Shipping &amp; export delivery</span>
                  {openAccordion === "shipping" ? (
                    <Minus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  ) : (
                    <Plus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === "shipping" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 space-y-2 text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
                        <p>Moisture-sealed wrapped dispatch worldwide via insured air freight (DHL/FedEx) or full ocean container logistics from our Star Export House facility in Bhadohi.</p>
                        <p>Delivered complete with export invoice, Certificate of Authenticity, and CEPC clearance documents.</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 5. Additional info */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleAccordion("info")}
                  aria-expanded={openAccordion === "info"}
                  className="w-full py-4 flex items-center justify-between text-left text-sm sm:text-base font-medium text-[#1C1C1C] hover:opacity-75 transition-opacity"
                >
                  <span>Additional info</span>
                  {openAccordion === "info" ? (
                    <Minus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  ) : (
                    <Plus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {openAccordion === "info" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 space-y-2.5 text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
                        <ul className="space-y-1.5">
                          <li><strong>Manufactured &amp; Exported By:</strong> Taj Mahal Products</li>
                          <li><strong>Address:</strong> Chauri Road, Bhadohi 221401, Uttar Pradesh, India</li>
                          <li><strong>Export Desk:</strong> {COMPANY_PROFILE.phoneNumbers[0]} | {COMPANY_PROFILE.emails[0]}</li>
                          <li><strong>Country of Origin:</strong> India</li>
                        </ul>
                        <div className="pt-2 border-t border-zinc-100 text-xs italic text-[#1C1C1C] space-y-1">
                          <div className="font-semibold not-italic">Please Note:</div>
                          <p>1. Motif scale and border proportion adjust harmoniously across custom sizes.</p>
                          <p>2. Subtle tonal variations (abrash) reflect authentic natural dyeing and photography lighting.</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Authenticity Guarantee Note */}
            <div className="pt-2 text-xs sm:text-sm text-[#1C1C1C] flex items-start space-x-2.5">
              <ShieldCheck className="w-4 h-4 text-[#1C1C1C] flex-shrink-0 mt-0.5" />
              <span>
                Export-certified handmade rug from Bhadohi, India. Accompanied by official Certificate of Authenticity and CEPC clearance documents.
              </span>
            </div>
          </div>
        </div>

        {/* Craft & Material Quality Showcase */}
        <section className="mt-16 sm:mt-20 pt-14 sm:pt-16 border-t border-[#EBEBEB] space-y-12 sm:space-y-16">
          {[
            {
              img: "/hmc_assets/art-of-hmc-social-media3.jpg",
              alt: "Natural hand-spun wool yarn skeins",
              objPos: "center center",
              title: product.material.toLowerCase().includes("silk")
                ? "Virgin Wool & Natural Silk"
                : "Pure Highland Virgin Wool",
              body: "Spun from unbleached, high-altitude mountain fleece rich in natural lanolin, giving every piece innate stain resilience, luminous depth, and heirloom durability for generations.",
            },
            {
              img: "/hmc_assets/art-of-hmc-social-media2.jpg",
              alt: "Dense hand-knotted pile beaten on the loom",
              objPos: "center center",
              title: "Plush, Hand-Clipped Pile",
              body: "Tightly packed knots sculpted with traditional hand-shears and conditioned in botanical herbal baths for an extraordinarily supple texture and rich underfoot warmth.",
            },
            {
              img: "/hmc_assets/art-of-hmc-social-media5.jpg",
              alt: "Master weavers hand-knotting carpet in Bhadohi",
              objPos: "center 20%",
              title: product.weave.toLowerCase().includes("tufted")
                ? "Hand-Crafted in Bhadohi"
                : "Hand-Knotted in Bhadohi",
              body: "Woven knot by knot on upright timber looms by sixth-generation master artisans working under Label STEP ethical fair-trade stewardship in Bhadohi, India.",
            },
          ].map((item, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <div
                key={item.title}
                className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center group"
              >
                <div
                  className={`md:col-span-6 ${
                    isReversed ? "md:order-2" : "md:order-1"
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100 border border-[#EBEBEB]">
                    <img
                      src={item.img}
                      alt={item.alt}
                      style={{ objectPosition: item.objPos }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  </div>
                </div>

                <div
                  className={`md:col-span-6 text-center px-2 sm:px-6 ${
                    isReversed ? "md:order-1" : "md:order-2"
                  }`}
                >
                  <div className="max-w-md mx-auto space-y-3">
                    <h3 className="text-sm sm:text-base uppercase tracking-[0.16em] font-semibold text-[#1C1C1C]">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Related Collection Pieces */}
        {related.length > 0 && (
          <div className="mt-16 sm:mt-20 pt-12 border-t border-[#EBEBEB] space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg uppercase tracking-[0.18em] font-normal text-[#1C1C1C]">
                More from {product.collection_name}
              </h2>
              <Link
                href={`/shop?collection=${product.collection_id}`}
                className="text-xs uppercase tracking-wider text-[#1C1C1C] font-semibold hover:underline"
              >
                View Full Collection →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {related.map((p) => (
                <CarpetCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

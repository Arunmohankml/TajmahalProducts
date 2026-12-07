"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sparkles,
  RotateCw,
  Droplets,
  Layers,
  Sun,
  ShieldCheck,
  Check,
  X,
  Plus,
  Minus,
  ArrowRight,
  Mail,
} from "lucide-react";
import { COMPANY_PROFILE } from "@/lib/tajmahal_data";

const CARE_STEPS = [
  {
    num: "01",
    icon: Sparkles,
    title: "Suction-Only Vacuuming",
    desc: "Vacuum regularly using a gentle suction nozzle without rotating beater bars. Glide strictly in the direction of the pile nap to preserve knots and minimize surface fuzzing.",
    tag: "Weekly Grooming",
  },
  {
    num: "02",
    icon: RotateCw,
    title: "Six-Month Rotation",
    desc: "Rotate your carpet 180 degrees twice a year so sunlight exposure and daily footfall distribute evenly across motifs, borders, and natural dye tones.",
    tag: "Balanced Wear",
  },
  {
    num: "03",
    icon: Droplets,
    title: "Immediate Spot Blotting",
    desc: "Blot spills right away with an un-dyed white cotton cloth from the outer rim inward. Never rub wet wool; dampen lightly with cold water and a drop of mild wool soap.",
    tag: "Spill Response",
  },
  {
    num: "04",
    icon: Layers,
    title: "Breathable Underlay Pad",
    desc: "Pair your carpet with a dense, breathable felt rug pad over marble, stone, or hardwood floors to prevent knot abrasion, slipping, and uneven compression.",
    tag: "Foundation Support",
  },
  {
    num: "05",
    icon: Sun,
    title: "Artisan Herbal Immersion",
    desc: "Every 3 to 5 years, commission a specialist cold-water botanical wash. Avoid harsh solvent dry-cleaning that strips natural protective lanolin from highland wool.",
    tag: "Deep Restoration",
  },
  {
    num: "06",
    icon: ShieldCheck,
    title: "Breathable Rolled Storage",
    desc: "When storing long-term, roll tightly with the pile facing inward around a clean acid-free tube and wrap in breathable cotton or Tyvek rather than sealed plastic.",
    tag: "Conservation",
  },
];

const DO_PRACTICES = [
  "Blot liquid spills immediately using clean, dry white cotton towels.",
  "Use a breathable natural felt or non-staining rug underlay pad.",
  "Trim loose sprout yarn flush with the pile using sharp small scissors rather than pulling.",
  "Allow freshly shipped carpets 24 to 48 hours lying flat to settle naturally.",
];

const AVOID_PRACTICES = [
  "Never engage vacuum beater bars or stiff motorized bristles on hand-knotted wool or silk.",
  "Never steam-clean at high heat or apply bleach, ammonia, or alkaline carpet shampoos.",
  "Never fold hand-knotted carpets sharply for long periods or seal in airtight polythene.",
  "Avoid prolonged direct midday glare on delicate natural-dyed highlights without curtains.",
];

const CARE_FAQS = [
  {
    q: "Is light shedding normal on a new hand-knotted or hand-tufted rug?",
    a: "Yes. Natural staple-spun wool releases loose surface fibers settled during shearing and carving over the first few weeks. Regular suction-only vacuuming along the pile direction removes this lint cleanly without affecting knot density or longevity.",
  },
  {
    q: "How do shipping creases flatten after international delivery?",
    a: "Your carpet arrives moisture-wrapped and rolled for export transit. Unroll it pile-side up in a dry room; any light transit ripples or fold marks relax naturally under room warmth within 48 hours. Reverse-rolling the ends gently for an hour accelerates leveling.",
  },
  {
    q: "What should I do if a heavy chair leaves an indentation on the wool pile?",
    a: "Place a damp white cloth over the compressed spot for 20 minutes or glide cool steam several inches above the fiber without touching it, then gently lift the wool tuft with a spoon edge or soft brush while damp.",
  },
  {
    q: "Can Tajmahal Products advise on repairing fringes or selvedge edges?",
    a: "Yes. Our Bhadohi restoration workshop handles re-fringing, selvedge binding, and spot re-knotting. Share close-up daylight photographs on WhatsApp or email with your rug code so our finishing team can guide local conservators or arrange studio repair.",
  },
];

export default function CarpetCarePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-white text-[#1C1C1C]">
      {/* 1. Architectural Hero Banner */}
      <section className="relative w-full min-h-[340px] sm:min-h-[420px] flex items-center justify-center bg-[#1C1C1C] text-white border-b border-[#EBEBEB] py-16 sm:py-24 text-center overflow-hidden">
        <img
          src="/hmc_assets/art-of-hmc-social-media2.jpg"
          alt="Hand-knotted carpet conservation and finishing in Bhadohi"
          className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.6] contrast-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/50" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 space-y-3">
          <div className="text-[11.5px] sm:text-[12.5px] font-semibold tracking-[0.25em] uppercase text-[#E8D39D]">
            Atelier Stewardship · Since 1967
          </div>
          <h1 className="text-3xl sm:text-5xl font-normal uppercase tracking-[0.2em] text-white">
            Rug Care &amp; Conservation
          </h1>
          <p className="text-xs sm:text-sm text-zinc-100 max-w-2xl mx-auto leading-relaxed pt-2">
            Every hand-knotted and hand-tufted rug from Tajmahal Products is crafted from virgin wool and fine silk to endure across generations with thoughtful daily care.
          </p>
        </div>
      </section>

      {/* 2. Fiber Stewardship Editorial Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-14 sm:space-y-16 border-b border-[#EBEBEB]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="md:col-span-6">
            <div className="overflow-hidden bg-[#F5F5F5] border border-[#EBEBEB] aspect-[4/3]">
              <img
                src="/hmc_assets/art-of-hmc-social-media3.jpg"
                alt="Hand-spun virgin wool yarn skeins cured in natural sunlight"
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
          <div className="md:col-span-6 space-y-4">
            <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#767676]">
              Natural Fiber Chemistry
            </div>
            <h2 className="text-xl sm:text-3xl font-normal uppercase tracking-[0.14em] text-[#1C1C1C]">
              Preserving Wool Lanolin
            </h2>
            <p className="text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
              Highland virgin wool retains microscopic scales coated in natural lanolin, giving your carpet innate soil resistance and elastic bounce. Harsh detergents strip that coating; simple suction grooming and cool water blotting allow the wool to age gracefully and develop a richer patina.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="md:col-span-6 md:order-2">
            <div className="overflow-hidden bg-[#F5F5F5] border border-[#EBEBEB] aspect-[4/3]">
              <img
                src="/hmc_assets/art-of-hmc-social-media5.jpg"
                alt="Master weavers finishing dense carpet pile at the loom"
                className="w-full h-full object-cover object-[center_20%] hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
          <div className="md:col-span-6 md:order-1 space-y-4">
            <div className="text-xs uppercase tracking-[0.22em] font-semibold text-[#767676]">
              Structural Longevity
            </div>
            <h2 className="text-xl sm:text-3xl font-normal uppercase tracking-[0.14em] text-[#1C1C1C]">
              Protecting Warp &amp; Selvedge
            </h2>
            <p className="text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
              Beneath the dense wool face lies an interlocked cotton foundation tied knot by knot. Pairing the rug with breathable felt padding cushions heel impact, eliminates sliding tension on hand-bound selvedges, and protects delicate fringe cords from floor moisture.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Six Essential Care Principles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-normal uppercase tracking-[0.16em] text-[#1C1C1C]">
            Six Principles of Maintenance
          </h2>
          <p className="text-xs sm:text-sm text-[#767676]">
            A clear, practical routine for residential collections, diplomatic estates, and architectural installations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CARE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-[#F8F9FA] p-7 sm:p-8 border border-[#EBEBEB] hover:border-[#1C1C1C] transition-colors space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-3">
                    <div className="flex items-center space-x-2.5">
                      <Icon className="w-4 h-4 text-[#1C1C1C]" />
                      <span className="font-mono text-xs text-[#1C1C1C] font-semibold">
                        {step.num}
                      </span>
                    </div>
                    <span className="text-[11px] tracking-[0.16em] uppercase px-2.5 py-1 bg-white text-[#767676] font-semibold border border-[#EBEBEB]">
                      {step.tag}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base uppercase tracking-wider font-semibold text-[#1C1C1C]">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Quick Checklist: Do & Avoid */}
      <section className="w-full bg-[#F8F9FA] border-y border-[#EBEBEB] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-xl sm:text-3xl font-normal uppercase tracking-[0.16em] text-[#1C1C1C]">
              Quick Reference Guide
            </h2>
            <p className="text-xs sm:text-sm text-[#767676]">
              Essential everyday habits to keep natural wool and silk vibrant for decades.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="bg-white border border-[#EBEBEB] p-7 sm:p-8 space-y-4">
              <div className="flex items-center space-x-2 border-b border-[#EBEBEB] pb-3">
                <Check className="w-4 h-4 text-[#1C1C1C]" />
                <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#1C1C1C]">
                  Recommended Practices
                </h3>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-[#1C1C1C]">
                {DO_PRACTICES.map((item) => (
                  <li key={item} className="flex items-start space-x-2.5">
                    <Check className="w-3.5 h-3.5 text-[#1C1C1C] mt-1 flex-shrink-0" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white border border-[#EBEBEB] p-7 sm:p-8 space-y-4">
              <div className="flex items-center space-x-2 border-b border-[#EBEBEB] pb-3">
                <X className="w-4 h-4 text-[#767676]" />
                <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[#1C1C1C]">
                  What to Avoid
                </h3>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-[#1C1C1C]">
                {AVOID_PRACTICES.map((item) => (
                  <li key={item} className="flex items-start space-x-2.5">
                    <X className="w-3.5 h-3.5 text-[#767676] mt-1 flex-shrink-0" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Expandable Care & Conservation Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-xl sm:text-3xl font-normal uppercase tracking-[0.16em] text-[#1C1C1C]">
            Common Care Questions
          </h2>
          <p className="text-xs sm:text-sm text-[#767676]">
            Practical guidance from our Bhadohi finishing masters.
          </p>
        </div>

        <div className="border-y border-[#EBEBEB] divide-y divide-[#EBEBEB]">
          {CARE_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium text-[#1C1C1C] hover:opacity-75 transition-opacity"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <Minus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  ) : (
                    <Plus className="w-4 h-4 text-[#1C1C1C] flex-shrink-0" />
                  )}
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-xs sm:text-sm text-[#1C1C1C] leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Architectural Restoration & Consultation CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <section className="bg-[#1C1C1C] text-white p-8 sm:p-14 text-center space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <div className="text-[11.5px] uppercase tracking-[0.25em] text-[#E8D39D] font-semibold">
              Atelier Restoration &amp; Washing Desk
            </div>
            <h2 className="text-2xl sm:text-4xl font-normal uppercase tracking-[0.16em]">
              Need Specialist Care Advice?
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Our Bhadohi finishing and conservation masters are available to guide antique re-knotting, fringe restoration, stain treatment, and archival washing.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                "Namaste Tajmahal Products, I would like to consult with your team regarding carpet care and restoration."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 px-7 py-3.5 bg-white text-[#1C1C1C] border border-white hover:bg-transparent hover:text-white font-semibold text-xs uppercase tracking-[0.2em] shadow-md transition-all duration-300"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                className="w-4 h-4 flex-shrink-0"
              >
                <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5.016L2 22l5.156-1.344a9.923 9.923 0 0 0 4.875 1.281c5.516 0 9.969-4.453 9.969-9.969C22 6.453 17.547 2 12.031 2Zm5.844 14.078c-.25.703-1.453 1.344-2 1.422-.516.078-1.156.109-1.875-.125-.438-.141-.984-.328-1.703-.641-3-1.297-4.969-4.328-5.125-4.531-.141-.203-1.219-1.625-1.219-3.094s.766-2.203 1.047-2.5c.266-.297.594-.375.781-.375.203 0 .391 0 .563.016.188 0 .422-.078.656.5.25.594.844 2.063.922 2.219.078.156.125.344.016.547-.094.203-.141.328-.297.5-.141.172-.313.391-.438.516-.156.156-.313.328-.141.641.188.313.797 1.313 1.703 2.125 1.172 1.047 2.156 1.375 2.469 1.531.313.156.5.125.688-.078.188-.219.797-.938 1.016-1.25.203-.313.422-.266.703-.156.281.094 1.797.844 2.109 1s.516.234.594.359c.078.141.078.797-.172 1.5Z" />
              </svg>
              <span>Consult on WhatsApp</span>
            </a>

            <Link
              href="/contact"
              className="inline-flex items-center space-x-2 px-7 py-3.5 border border-zinc-400 text-white hover:bg-white hover:text-[#1C1C1C] font-semibold text-xs uppercase tracking-[0.2em] transition-all duration-300"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Contact Export Desk</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  Send,
  CheckCircle2,
  ChevronDown,
  Globe,
  Clock,
  Building2,
} from "lucide-react";
import { COMPANY_PROFILE } from "@/lib/tajmahal_data";
import { tajmahalDb } from "@/lib/tajmahal_db";
import { useLanguage } from "@/context/LanguageContext";

const CARPET_FAQS = [
  {
    q: "How does the bespoke commission process work for custom sizes?",
    a: "We work directly with architects, interior designers, and collectors. You provide room measurements, preferred palette (or Pantone references), and construction grade (hand-knotted or hand-tufted). We provide a scaled artwork strike-off for approval before loom warping.",
  },
  {
    q: "Why are prices not listed directly with automated cart checkout?",
    a: "Authentic handmade carpets are high-value artisanal heirlooms ranging into lakhs of rupees. Prices depend on exact knot density, natural fiber composition (wool/silk blend), custom dimensions, and export freight. We provide customized, transparent quotations tailored to each commission.",
  },
  {
    q: "What international freight and export shipping methods are available?",
    a: "As a Star Export House, we ship globally via air cargo (for urgent or individual room commissions) and ocean container freight (FCL/LCL for volume container programs). All rugs are moisture-barrier wrapped and packed in reinforced export bales or wooden crates.",
  },
  {
    q: "Can you reproduce antique Persian or Caucasian tribal designs from archives?",
    a: "Yes. Our archive collection spans museum-grade Kashan, Kazzak, Gabbeh, and imperial Mughal patterns preserved across six generations in Bhadohi. Our master weavers can re-create historical motifs to custom scales.",
  },
];

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const { t } = useLanguage();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await tajmahalDb.createInquiry({
      clientName: formData.name || "Website Inquirer",
      email: formData.email,
      phone: "",
      productId: "contact-form",
      productTitle: "Direct Contact Inquiry",
      collectionName: "Trade Consultation",
      productCode: "TM-CONTACT",
      requestedSize: "To be confirmed",
      notes: formData.message,
      channel: "website_form",
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: "", email: "", message: "" });
    }, 5000);
  };

  return (
    <div className="bg-white text-[#1C1C1C]">
      {/* Top Banner with Background Image (Padded for transparent header overlay) */}
      <section className="relative w-full min-h-[380px] sm:min-h-[460px] flex items-center justify-center overflow-hidden bg-[#1C1C1C] border-b border-[#EBEBEB] pt-28 sm:pt-36 pb-16 sm:pb-24">
        <img
          src="/hmc_assets/hedaer85.jpg"
          alt="Tajmahal Carpets Weaving Facility & Export Office"
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.62] contrast-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/35 to-black/50" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white space-y-3">
          <div className="text-[11.5px] sm:text-[12.5px] font-semibold tracking-[0.28em] uppercase text-[#E8D39D]">
            {t("contact_tag")}
          </div>
          <h1 className="text-3xl sm:text-5xl font-normal uppercase tracking-[0.2em] text-white">
            {t("contact_title")}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-200 max-w-2xl mx-auto leading-relaxed pt-1">
            {t("contact_desc")}
          </p>
        </div>
      </section>

      {/* Main Unified Contact Section: Full width to both sides with matching grey background */}
      <section className="w-full bg-[#F8F9FA] border-y border-[#EBEBEB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row items-stretch">
            {/* Left Column: Corporate Headquarters (Simplified Labels) */}
            <div className="lg:w-5/12 p-6 sm:p-8 lg:p-10 space-y-6">
              <div className="border-b border-[#E5E5E5] pb-4 space-y-1">
                <h2 className="text-lg sm:text-xl font-normal uppercase tracking-[0.16em] text-[#1C1C1C]">
                  {t("contact_hq")}
                </h2>
                <p className="text-xs text-[#1C1C1C]">
                  {t("contact_capital")}
                </p>
              </div>

              <div className="space-y-5 text-xs sm:text-sm">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-[#0F2C59] flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs tracking-[0.01em] text-[#1C1C1C] block mb-0.5 font-semibold">
                      {t("contact_address")}
                    </strong>
                    <span className="text-[#1C1C1C] leading-relaxed block">
                      Taj Mahal Products<br />
                      Chauri Road, Bhadohi 221401<br />
                      Uttar Pradesh, India
                    </span>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Phone className="w-4 h-4 text-[#0F2C59] flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs tracking-[0.01em] text-[#1C1C1C] block mb-0.5 font-semibold">
                      {t("contact_phone")}
                    </strong>
                    <div className="text-[#1C1C1C] space-y-0.5 leading-relaxed">
                      <div>+91 82995 01435</div>
                      <div>+91 89896 97814</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Mail className="w-4 h-4 text-[#0F2C59] flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs tracking-[0.01em] text-[#1C1C1C] block mb-0.5 font-semibold">
                      {t("contact_mail")}
                    </strong>
                    <div className="text-[#1C1C1C] space-y-0.5 leading-relaxed">
                      <div>tmproducts.bhadohi@gmail.com</div>
                      <div>hasxxann@gmail.com</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Clock className="w-4 h-4 text-[#0F2C59] flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs tracking-[0.01em] text-[#1C1C1C] block mb-0.5 font-semibold">
                      {t("contact_hours")}
                    </strong>
                    <span className="text-[#1C1C1C]">
                      {t("contact_hours_val")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Stacked Direct Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <a
                  href={`tel:${COMPANY_PROFILE.phoneNumbers[0].replace(/\s+/g, "")}`}
                  className="w-full py-3 px-4 bg-[#1C1C1C] hover:bg-white text-white hover:text-[#1C1C1C] border border-[#1C1C1C] text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center space-x-2 transition-all duration-200"
                >
                  <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Call Right Now</span>
                </a>
                <a
                  href={`https://wa.me/${COMPANY_PROFILE.whatsappNumber}?text=${encodeURIComponent(
                    "Namaste Tajmahal Products, I would like to inquire about your handmade carpets."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-white hover:bg-[#1C1C1C] text-[#1C1C1C] hover:text-white border border-[#1C1C1C] text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center space-x-2 transition-all duration-200"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                    className="w-3.5 h-3.5 flex-shrink-0"
                  >
                    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5.016L2 22l5.156-1.344a9.923 9.923 0 0 0 4.875 1.281c5.516 0 9.969-4.453 9.969-9.969C22 6.453 17.547 2 12.031 2Zm5.844 14.078c-.25.703-1.453 1.344-2 1.422-.516.078-1.156.109-1.875-.125-.438-.141-.984-.328-1.703-.641-3-1.297-4.969-4.328-5.125-4.531-.141-.203-1.219-1.625-1.219-3.094s.766-2.203 1.047-2.5c.266-.297.594-.375.781-.375.203 0 .391 0 .563.016.188 0 .422-.078.656.5.25.594.844 2.063.922 2.219.078.156.125.344.016.547-.094.203-.141.328-.297.5-.141.172-.313.391-.438.516-.156.156-.313.328-.141.641.188.313.797 1.313 1.703 2.125 1.172 1.047 2.156 1.375 2.469 1.531.313.156.5.125.688-.078.188-.219.797-.938 1.016-1.25.203-.313.422-.266.703-.156.281.094 1.797.844 2.109 1s.516.234.594.359c.078.141.078.797-.172 1.5Z" />
                  </svg>
                  <span>Message on WhatsApp</span>
                </a>
                <a
                  href={`mailto:${COMPANY_PROFILE.emails[0]}?subject=${encodeURIComponent(
                    "Carpet Trade & Commission Inquiry"
                  )}`}
                  className="w-full py-3 px-4 bg-white hover:bg-[#1C1C1C] text-[#1C1C1C] hover:text-white border border-[#1C1C1C] text-xs font-semibold uppercase tracking-[0.14em] flex items-center justify-center space-x-2 transition-all duration-200"
                >
                  <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Send Mail</span>
                </a>
              </div>
            </div>

            {/* Inset Divider Line in the Middle (Does NOT touch top or bottom) */}
            <div className="hidden lg:block w-[1px] bg-[#E5E5E5] my-6 self-stretch flex-shrink-0" />
            <div className="block lg:hidden h-[1px] bg-[#E5E5E5] mx-6" />

            {/* Right Column: Send Formal RFQ (Clean Form with Labels Inside Inputs) */}
            <div className="lg:w-7/12 p-6 sm:p-8 lg:p-10 space-y-5">
              <div className="border-b border-[#E5E5E5] pb-4 space-y-1">
                <div className="text-[11.5px] uppercase tracking-[0.22em] text-[#0F2C59] font-semibold">
                  {t("contact_bespoke")}
                </div>
                <h2 className="text-lg sm:text-xl font-normal tracking-[0.02em] text-[#1C1C1C]">
                  {t("contact_rfq")}
                </h2>
                <p className="text-xs text-[#1C1C1C]">
                  {t("contact_rfq_desc")}
                </p>
              </div>

              {submitted ? (
                <div className="p-6 bg-white border border-emerald-300 text-center space-y-2 shadow-sm">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                  <h3 className="text-sm uppercase tracking-wider font-medium text-emerald-900">
                    {t("contact_success_title")}
                  </h3>
                  <p className="text-xs text-[#1C1C1C] max-w-md mx-auto leading-relaxed">
                    {t("contact_success_desc")}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={t("contact_input_name")}
                      className="w-full px-4 py-3.5 text-xs sm:text-sm bg-white border border-[#E5E7EB] text-[#1C1C1C] placeholder-[#767676] focus:outline-none focus:border-[#1C1C1C] transition-colors"
                    />

                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder={t("contact_input_email")}
                      className="w-full px-4 py-3.5 text-xs sm:text-sm bg-white border border-[#E5E7EB] text-[#1C1C1C] placeholder-[#767676] focus:outline-none focus:border-[#1C1C1C] transition-colors"
                    />
                  </div>

                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={t("contact_input_msg")}
                    className="w-full px-4 py-3.5 text-xs sm:text-sm bg-white border border-[#E5E7EB] text-[#1C1C1C] placeholder-[#767676] focus:outline-none focus:border-[#1C1C1C] transition-colors"
                  />

                  <button
                    type="submit"
                    className="w-full py-4 px-6 bg-[#1C1C1C] hover:bg-white text-white hover:text-[#1C1C1C] border border-[#1C1C1C] text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center space-x-2 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>{t("contact_btn_submit")}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">

        {/* FAQs */}
        <div className="space-y-8 pt-8 border-t border-[#EBEBEB]">
          <div className="space-y-1">
            <div className="text-[11.5px] uppercase tracking-[0.25em] text-[#0F2C59] font-semibold">
              Buyer Questions
            </div>
            <h2 className="text-2xl sm:text-3xl font-normal uppercase tracking-[0.16em] text-[#1C1C1C]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CARPET_FAQS.map((faq, idx) => (
              <div
                key={idx}
                className="bg-[#F8F9FA] p-6 border border-[#EBEBEB] space-y-2"
              >
                <h3 className="text-xs uppercase tracking-wider font-semibold text-[#1C1C1C]">
                  {faq.q}
                </h3>
                <p className="text-xs text-[#1C1C1C] leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Save, CheckCircle2 } from "lucide-react";
import { COMPANY_PROFILE } from "@/lib/tajmahal_data";

export default function AdminSettingsPage() {
  const [phone, setPhone] = useState(COMPANY_PROFILE.phoneNumbers[0]);
  const [altPhone, setAltPhone] = useState(COMPANY_PROFILE.phoneNumbers[1]);
  const [email, setEmail] = useState(COMPANY_PROFILE.emails[0]);
  const [altEmail, setAltEmail] = useState(COMPANY_PROFILE.emails[1]);
  const [address, setAddress] = useState(COMPANY_PROFILE.address);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="bg-white p-5 sm:p-6 border border-black/15">
        <h1 className="text-xl sm:text-2xl font-semibold text-black">
          Company Contact Info
        </h1>
        <p className="text-xs sm:text-sm text-black mt-1">
          Phone numbers, emails, and workshop address shown on your website.
        </p>
      </div>

      {saved && (
        <div className="p-3.5 bg-black text-white text-xs sm:text-sm font-medium flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>Company settings saved successfully.</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white p-5 sm:p-6 border border-black/15 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-black mb-1.5">
              Main Phone / WhatsApp
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-black mb-1.5">
              Second Phone Number
            </label>
            <input
              type="text"
              value={altPhone}
              onChange={(e) => setAltPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-black mb-1.5">
              Main Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-black mb-1.5">
              Second Email Address
            </label>
            <input
              type="email"
              value={altEmail}
              onChange={(e) => setAltEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-black mb-1.5">
            Factory / Office Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 bg-black hover:bg-white text-white hover:text-black border border-black text-xs font-semibold uppercase tracking-[0.14em] transition-colors flex items-center justify-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
}

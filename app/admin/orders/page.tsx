"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  Trash2,
  Phone,
  Mail,
  ExternalLink,
  Check,
  X,
} from "lucide-react";
import { ClientInquiry, tajmahalDb } from "@/lib/tajmahal_db";

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<ClientInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadInquiries();
    const handleUpdate = () => loadInquiries();
    window.addEventListener("tajmahal_inquiries_updated", handleUpdate);
    return () => window.removeEventListener("tajmahal_inquiries_updated", handleUpdate);
  }, []);

  const loadInquiries = async () => {
    const list = await tajmahalDb.getInquiries();
    setInquiries(list);
    setLoading(false);
  };

  const filtered = inquiries.filter((inq) => {
    const q = search.toLowerCase();
    const matchesSearch =
      inq.clientName.toLowerCase().includes(q) ||
      inq.email.toLowerCase().includes(q) ||
      inq.productTitle.toLowerCase().includes(q) ||
      inq.productCode.toLowerCase().includes(q) ||
      inq.phone.includes(search);

    const matchesStatus = statusFilter === "all" || inq.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (id: string, status: ClientInquiry["status"]) => {
    await tajmahalDb.updateInquiryStatus(id, status);
    await loadInquiries();
  };

  const handleDelete = async (id: string) => {
    await tajmahalDb.deleteInquiry(id);
    setConfirmDeleteId(null);
    setNotice("Inquiry deleted.");
    setTimeout(() => setNotice(""), 3000);
    await loadInquiries();
  };

  const statusTabs: Array<{ key: string; label: string; count: number }> = [
    { key: "all", label: "All", count: inquiries.length },
    { key: "new", label: "New", count: inquiries.filter((i) => i.status === "new").length },
    { key: "quoted", label: "Quoted", count: inquiries.filter((i) => i.status === "quoted").length },
    { key: "replied", label: "Replied", count: inquiries.filter((i) => i.status === "replied").length },
    { key: "archived", label: "Archived", count: inquiries.filter((i) => i.status === "archived").length },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 border border-black/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-black">
            Customer Inquiries
          </h1>
          <p className="text-xs sm:text-sm text-black mt-1">
            Questions and quote requests sent by visitors from your website.
          </p>
        </div>

        <div className="px-4 py-2 bg-black text-white text-xs font-semibold self-start sm:self-auto">
          Total Inquiries: {inquiries.length}
        </div>
      </div>

      {notice && (
        <div className="p-3.5 bg-black text-white text-xs sm:text-sm font-medium flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4" />
            <span>{notice}</span>
          </div>
          <button type="button" onClick={() => setNotice("")} aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* One-Tap Status Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {statusTabs.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3.5 py-2 text-xs font-semibold border transition-colors ${
                active
                  ? "bg-black text-white border-black"
                  : "bg-white text-black border-black/20 hover:border-black"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 border border-black/15">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-black" />
          <input
            type="text"
            placeholder="Search by customer name, email, phone, or carpet code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="bg-white border border-black/15 p-12 text-center text-sm text-black">
          Loading inquiries...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-black/15 p-12 text-center text-sm text-black">
          No customer inquiries found yet.
        </div>
      ) : (
        <>
          {/* Mobile Friendly Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((inq) => (
              <div key={inq.id} className="bg-white border border-black/15 p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-base text-black truncate">
                      {inq.clientName}
                    </div>
                    <div className="text-xs text-black mt-0.5 break-all">{inq.email}</div>
                    {inq.phone && <div className="text-xs text-black mt-0.5">{inq.phone}</div>}
                  </div>

                  <select
                    value={inq.status}
                    onChange={(e) =>
                      handleUpdateStatus(inq.id, e.target.value as ClientInquiry["status"])
                    }
                    className="px-2.5 py-1.5 border border-black bg-white text-black text-xs font-semibold flex-shrink-0"
                  >
                    <option value="new">New</option>
                    <option value="quoted">Quoted</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="pt-2.5 border-t border-black/10 space-y-1 text-xs text-black">
                  <div className="font-semibold text-black">{inq.productTitle}</div>
                  <div>
                    Code: {inq.productCode} · Size: {inq.requestedSize || "Standard"}
                  </div>
                  {inq.notes && <div>Notes: {inq.notes}</div>}
                </div>

                {confirmDeleteId === inq.id ? (
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/10">
                    <span className="text-xs font-semibold text-black">Delete this inquiry?</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(inq.id)}
                        className="px-3.5 py-2 bg-black text-white text-xs font-semibold"
                      >
                        Yes, Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-3.5 py-2 border border-black text-black text-xs font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-black/10">
                    {inq.phone && (
                      <a
                        href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2 px-3 bg-black text-white text-xs font-semibold flex items-center justify-center space-x-1.5"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    <a
                      href={`mailto:${inq.email}?subject=Tajmahal Products Quote: ${encodeURIComponent(
                        inq.productTitle
                      )}`}
                      className="flex-1 py-2 px-3 border border-black text-black text-xs font-semibold flex items-center justify-center space-x-1.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(inq.id)}
                      className="py-2 px-3 border border-black/30 text-black text-xs font-medium"
                      aria-label="Delete Inquiry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-black/15 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#111111] text-white font-semibold border-b border-black">
                  <tr>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Carpet Requested</th>
                    <th className="py-3.5 px-4">Requested Size</th>
                    <th className="py-3.5 px-4 hidden lg:table-cell">Notes</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {filtered.map((inq) => (
                    <tr key={inq.id} className="hover:bg-[#FAFAFA] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-black text-sm">{inq.clientName}</div>
                        <div className="flex items-center space-x-1.5 text-xs text-black mt-0.5">
                          <Mail className="w-3.5 h-3.5" />
                          <span>{inq.email}</span>
                        </div>
                        {inq.phone && (
                          <div className="flex items-center space-x-1.5 text-xs text-black mt-0.5">
                            <Phone className="w-3.5 h-3.5" />
                            <span>{inq.phone}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-black">{inq.productTitle}</div>
                        <div className="text-xs text-black mt-0.5">
                          {inq.productCode} · {inq.collectionName}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-black">
                        {inq.requestedSize || "Standard Dimensions"}
                      </td>

                      <td className="py-3.5 px-4 hidden lg:table-cell text-black max-w-xs truncate">
                        {inq.notes || "None"}
                      </td>

                      <td className="py-3.5 px-4">
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            handleUpdateStatus(inq.id, e.target.value as ClientInquiry["status"])
                          }
                          className={`px-2.5 py-1.5 text-xs font-semibold border ${
                            inq.status === "new"
                              ? "bg-black text-white border-black"
                              : "bg-white text-black border-black/30"
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="quoted">Quoted</option>
                          <option value="replied">Replied</option>
                          <option value="archived">Archived</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {confirmDeleteId === inq.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(inq.id)}
                              className="px-2.5 py-1.5 bg-black text-white text-xs font-semibold"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 border border-black text-black text-xs font-medium"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center space-x-1.5">
                            {inq.phone && (
                              <a
                                href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 border border-black/25 hover:border-black hover:bg-black hover:text-white text-black transition-colors"
                                title="Chat on WhatsApp"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <a
                              href={`mailto:${inq.email}?subject=Tajmahal Products Quote: ${encodeURIComponent(
                                inq.productTitle
                              )}`}
                              className="p-2 border border-black/25 hover:border-black hover:bg-black hover:text-white text-black transition-colors"
                              title="Send Email Reply"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(inq.id)}
                              className="p-2 border border-black/25 hover:border-black hover:bg-black hover:text-white text-black transition-colors"
                              title="Delete Inquiry"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

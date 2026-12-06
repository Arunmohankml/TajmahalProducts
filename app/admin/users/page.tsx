"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Plus,
  Mail,
  Trash2,
  Edit2,
  Check,
  X,
  Bell,
} from "lucide-react";
import { StaffEmail } from "@/lib/tajmahal_data";
import { tajmahalDb } from "@/lib/tajmahal_db";

export default function AdminStaffPage() {
  const [staffList, setStaffList] = useState<StaffEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Partial<StaffEmail> | null>(null);
  const [successMsg, setSuccessMsg] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    loadStaff();
    const handleUpdate = () => loadStaff();
    window.addEventListener("tajmahal_staff_updated", handleUpdate);
    return () => window.removeEventListener("tajmahal_staff_updated", handleUpdate);
  }, []);

  const loadStaff = async () => {
    const list = await tajmahalDb.getStaffEmails();
    setStaffList(list);
    setLoading(false);
  };

  const handleOpenAdd = () => {
    setEditingStaff({
      name: "",
      email: "",
      role: "Export Sales Desk",
      is_primary: staffList.length === 0,
      notify_inquiries: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (staff: StaffEmail) => {
    setEditingStaff({ ...staff });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff || !editingStaff.email) return;

    if (editingStaff.id) {
      await tajmahalDb.updateStaffEmail(editingStaff.id, {
        name: editingStaff.name || "Tajmahal Team",
        email: editingStaff.email.trim().toLowerCase(),
        role: editingStaff.role || "Team Member",
        is_primary: Boolean(editingStaff.is_primary),
        notify_inquiries: Boolean(editingStaff.notify_inquiries),
      });
      setSuccessMsg(`Updated "${editingStaff.email}".`);
    } else {
      await tajmahalDb.addStaffEmail({
        name: editingStaff.name || "Tajmahal Team",
        email: editingStaff.email.trim().toLowerCase(),
        role: editingStaff.role || "Team Member",
        is_primary: Boolean(editingStaff.is_primary),
        notify_inquiries: Boolean(editingStaff.notify_inquiries),
      });
      setSuccessMsg(`Added "${editingStaff.email}".`);
    }

    setIsModalOpen(false);
    setEditingStaff(null);
    setTimeout(() => setSuccessMsg(""), 4000);
    await loadStaff();
  };

  const handleDelete = async (id: string, email: string) => {
    await tajmahalDb.deleteStaffEmail(id);
    setConfirmDeleteId(null);
    setSuccessMsg(`Removed "${email}".`);
    setTimeout(() => setSuccessMsg(""), 4000);
    await loadStaff();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 border border-black/15">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-black">
            Team Emails
          </h1>
          <p className="text-xs sm:text-sm text-black mt-1">
            People on your team who receive customer inquiries and quote notifications.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-5 py-2.5 bg-black hover:bg-white text-white hover:text-black border border-black text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center space-x-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Team Email</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-black text-white text-xs sm:text-sm font-medium flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
          <button type="button" onClick={() => setSuccessMsg("")} aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full bg-white border border-black/15 p-10 text-center text-sm text-black">
            Loading team emails...
          </div>
        ) : staffList.length === 0 ? (
          <div className="col-span-full bg-white border border-black/15 p-10 text-center text-sm text-black">
            No team emails added yet.
          </div>
        ) : (
          staffList.map((staff) => (
            <div
              key={staff.id}
              className={`bg-white border p-5 space-y-3 relative ${
                staff.is_primary ? "border-2 border-black" : "border-black/15"
              }`}
            >
              {staff.is_primary && (
                <div className="absolute top-0 right-0 bg-black text-white text-xs font-semibold px-3 py-1">
                  Primary Contact
                </div>
              )}

              <div className="flex items-center space-x-3 pt-1">
                <div className="w-10 h-10 bg-black text-white flex items-center justify-center text-base font-semibold flex-shrink-0">
                  {staff.name.charAt(0).toUpperCase() || "T"}
                </div>
                <div className="min-w-0 flex-1 pr-20">
                  <div className="font-semibold text-sm text-black truncate">{staff.name}</div>
                  <div className="text-xs text-black truncate">{staff.role}</div>
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-black/10 text-xs text-black">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-black flex-shrink-0" />
                  <span className="truncate font-medium">{staff.email}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-black flex-shrink-0" />
                  <span>
                    {staff.notify_inquiries ? "Receiving inquiry alerts" : "Alerts turned off"}
                  </span>
                </div>
              </div>

              {confirmDeleteId === staff.id ? (
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/10">
                  <span className="text-xs font-semibold text-black">Remove email?</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(staff.id, staff.email)}
                      className="px-3 py-1.5 bg-black text-white text-xs font-semibold"
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1.5 border border-black text-black text-xs font-medium"
                    >
                      No
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-black/10">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(staff)}
                    className="py-2 px-3 border border-black text-black hover:bg-black hover:text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(staff.id)}
                    className="py-2 px-3 border border-black/30 text-black hover:border-black hover:bg-black hover:text-white text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Team Modal */}
      {isModalOpen && editingStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-0 sm:p-4 overflow-hidden">
          <div className="bg-white text-black w-full h-[100dvh] sm:h-auto sm:max-h-[90vh] sm:max-w-md border border-black/20 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-black/15 bg-white flex-shrink-0">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 bg-black text-white flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-black">
                    {editingStaff.id ? "Edit Team Member" : "Add Team Email"}
                  </h2>
                  <p className="text-xs text-black">Inquiry notification recipient</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 border border-black/20 hover:bg-black hover:text-white text-black transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto no-scrollbar p-5 sm:p-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-black mb-1.5">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingStaff.name || ""}
                    onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })}
                    placeholder="e.g. Tariq Ansari"
                    className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-black mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={editingStaff.email || ""}
                    onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })}
                    placeholder="e.g. export@tajmahalproducts.com"
                    className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-black mb-1.5">
                    Role / Title
                  </label>
                  <input
                    type="text"
                    value={editingStaff.role || ""}
                    onChange={(e) => setEditingStaff({ ...editingStaff, role: e.target.value })}
                    placeholder="e.g. Sales & Export Desk"
                    className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <label className="flex items-center space-x-2.5 text-sm text-black cursor-pointer font-medium select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(editingStaff.is_primary)}
                      onChange={(e) =>
                        setEditingStaff({ ...editingStaff, is_primary: e.target.checked })
                      }
                      className="w-4 h-4 accent-black border-black"
                    />
                    <span>Set as Primary Contact</span>
                  </label>

                  <label className="flex items-center space-x-2.5 text-sm text-black cursor-pointer font-medium select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(editingStaff.notify_inquiries)}
                      onChange={(e) =>
                        setEditingStaff({ ...editingStaff, notify_inquiries: e.target.checked })
                      }
                      className="w-4 h-4 accent-black border-black"
                    />
                    <span>Send inquiry alerts to this email</span>
                  </label>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-black/15 bg-white flex items-center justify-end space-x-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 border border-black/30 hover:border-black text-xs font-semibold text-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-black hover:bg-white text-white hover:text-black border border-black text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center space-x-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

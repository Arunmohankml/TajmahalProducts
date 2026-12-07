"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Plus,
  Search,
  Trash2,
  Edit2,
  Check,
  X,
  RotateCcw,
  UploadCloud,
  Link as LinkIcon,
  ChevronDown,
} from "lucide-react";
import { CarpetProduct, COLLECTIONS_DATA } from "@/lib/tajmahal_data";
import { tajmahalDb } from "@/lib/tajmahal_db";

const WEAVE_OPTIONS = [
  "Hand-Knotted",
  "Hand-Knotted, Fine Knot Count",
  "Hand-Knotted, Highest Knot Density",
  "Hand-Knotted, Low Knot Density",
  "Hand-Tufted",
  "Hand-Woven",
];

const MATERIAL_OPTIONS = [
  "100% Hand-Spun Wool",
  "100% Highland Wool",
  "Wool / Wool-Blend",
  "Wool with Silk Highlights",
  "Premium Blended Wool & Natural Silk",
  "100% Natural Silk",
];

const SIZE_OPTIONS = [
  "Custom & Architectural Sizes (5x7 to 12x15 ft)",
  "Bespoke / Standard (6x9, 8x10, 9x12 ft)",
  "Available in 8x10, 9x12, 10x14 ft & Bespoke",
  "Master Heirloom Sizes (9x12 to 14x20 ft & Custom)",
  "Standard & Custom Contract Sizes",
  "Bespoke Sizes upon Consultation",
];

const COLOR_PRESETS = [
  "Red",
  "Cream",
  "Navy",
  "Charcoal",
  "Gold",
  "Ivory",
  "Beige",
  "Grey",
  "Blue",
  "Rust",
  "Burgundy",
  "Sage Green",
  "Olive",
  "Teal",
  "Black",
  "Tan",
  "Ochre",
  "Multi-tone",
];

function parseColors(raw?: string): string[] {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(/\s*(?:,|&|\band\b)\s*/i)
    .map((c) => c.trim())
    .filter(Boolean);
}

function formatColors(list: string[]): string {
  if (list.length === 0) return "";
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} & ${list[1]}`;
  return `${list.slice(0, -1).join(", ")} & ${list[list.length - 1]}`;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<CarpetProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCollection, setSelectedCollection] = useState<string>("all");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Partial<CarpetProduct> | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string>("");
  const [imageInputMode, setImageInputMode] = useState<"upload" | "url">("upload");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [isMounted, setIsMounted] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [colorDropdownOpen, setColorDropdownOpen] = useState(false);
  const [customColorInput, setCustomColorInput] = useState("");
  const [useCustomSize, setUseCustomSize] = useState(false);
  const [formError, setFormError] = useState("");
  const colorDropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsMounted(true);
    loadProducts();
    const handleUpdate = () => loadProducts();
    window.addEventListener("tajmahal_db_updated", handleUpdate);
    return () => window.removeEventListener("tajmahal_db_updated", handleUpdate);
  }, []);

  useEffect(() => {
    if (isEditing) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isEditing]);

  useEffect(() => {
    if (!colorDropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (colorDropdownRef.current && !colorDropdownRef.current.contains(e.target as Node)) {
        setColorDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [colorDropdownOpen]);

  const loadProducts = async () => {
    const list = await tajmahalDb.getProducts();
    setProducts(list);
    setLoading(false);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        p.title.toLowerCase().includes(q) ||
        p.order_code.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.collection_name.toLowerCase().includes(q);

      const matchesCollection =
        selectedCollection === "all" || p.collection_id === selectedCollection;

      return matchesSearch && matchesCollection;
    });
  }, [products, search, selectedCollection]);

  const featuredCount = useMemo(
    () => products.filter((p) => p.is_featured).length,
    [products]
  );

  const processUploadedFile = async (file: File) => {
    setUploadError("");
    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose a valid photo file (JPG, PNG, or WEBP).");
      return;
    }
    setIsUploading(true);
    try {
      let processedDataUrl = "";
      try {
        const imageCompression = (await import("browser-image-compression")).default;
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.6,
          maxWidthOrHeight: 1280,
          useWebWorker: false,
        });
        processedDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(compressed);
        });
      } catch {
        processedDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      }

      setEditingProduct((prev) => (prev ? { ...prev, image_url: processedDataUrl } : null));
    } catch (err) {
      console.error("Image upload failed:", err);
      setUploadError("Could not read that photo. Please try another file.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const handleOpenAdd = () => {
    setUploadError("");
    setFormError("");
    setColorDropdownOpen(false);
    setCustomColorInput("");
    setUseCustomSize(false);
    setEditingProduct({
      id: "",
      title: "",
      collection_id: "kazzak",
      collection_name: "Kazzak",
      order_code: `TM-${Date.now().toString().slice(-4)}`,
      color: "Red & Cream",
      size: SIZE_OPTIONS[0],
      material: MATERIAL_OPTIONS[0],
      weave: WEAVE_OPTIONS[0],
      finish: "Hand-Washed, Natural Sheen",
      style: "Traditional",
      description: "Handcrafted rug woven by skilled artisans in Bhadohi, India.",
      image_url: "/images/kazzak/kazzak_01.jpg",
      is_featured: false,
      stock_status: "Available to Order",
    });
    setImageInputMode("upload");
    setIsEditing(true);
  };

  const handleOpenEdit = (prod: CarpetProduct) => {
    setUploadError("");
    setFormError("");
    setColorDropdownOpen(false);
    setCustomColorInput("");
    setUseCustomSize(Boolean(prod.size && !SIZE_OPTIONS.includes(prod.size)));
    setEditingProduct({ ...prod });
    setImageInputMode("upload");
    setIsEditing(true);
  };

  const selectedColors = parseColors(editingProduct?.color);

  const toggleColor = (colorName: string) => {
    if (!editingProduct) return;
    const exists = selectedColors.some((c) => c.toLowerCase() === colorName.toLowerCase());
    const updated = exists
      ? selectedColors.filter((c) => c.toLowerCase() !== colorName.toLowerCase())
      : [...selectedColors, colorName];
    setEditingProduct({ ...editingProduct, color: formatColors(updated) });
    setFormError("");
  };

  const handleAddCustomColor = () => {
    const trimmed = customColorInput.trim();
    if (!trimmed || !editingProduct) return;
    const exists = selectedColors.some((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      setEditingProduct({
        ...editingProduct,
        color: formatColors([...selectedColors, trimmed]),
      });
    }
    setCustomColorInput("");
    setFormError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.title) return;
    if (!editingProduct.color || !editingProduct.color.trim()) {
      setFormError("Please choose at least one main color.");
      return;
    }
    setFormError("");

    const collMeta = COLLECTIONS_DATA[editingProduct.collection_id || "kazzak"];
    const collName = collMeta ? collMeta.name : "Custom";

    if (editingProduct.id) {
      await tajmahalDb.updateProduct(editingProduct.id, {
        ...editingProduct,
        collection_name: collName,
      });
      setSaveSuccess(`Saved changes to "${editingProduct.title}".`);
    } else {
      await tajmahalDb.addProduct({
        title: editingProduct.title,
        collection_id: editingProduct.collection_id || "kazzak",
        collection_name: collName,
        order_code: editingProduct.order_code || `TM-${Date.now().toString().slice(-6)}`,
        color: editingProduct.color || "Multi-tone",
        size: editingProduct.size || "Custom dimensions",
        material: editingProduct.material || "100% Wool",
        weave: editingProduct.weave || "Hand-Knotted",
        finish: editingProduct.finish || "Hand-Washed",
        style: editingProduct.style || "Traditional",
        description: editingProduct.description || "",
        image_url: editingProduct.image_url || "/images/kazzak/kazzak_01.jpg",
        is_featured: Boolean(editingProduct.is_featured),
        stock_status: editingProduct.stock_status || "Available to Order",
      });
      setSaveSuccess(`Added "${editingProduct.title}" to your website.`);
    }

    setIsEditing(false);
    setEditingProduct(null);
    setTimeout(() => setSaveSuccess(""), 4000);
    await loadProducts();
  };

  const handleDelete = async (id: string, title: string) => {
    await tajmahalDb.deleteProduct(id);
    setConfirmDeleteId(null);
    setSaveSuccess(`Removed "${title}".`);
    setTimeout(() => setSaveSuccess(""), 4000);
    await loadProducts();
  };

  const handleResetCatalog = async () => {
    await tajmahalDb.resetProductsToDefault();
    setConfirmReset(false);
    await loadProducts();
    setSaveSuccess("Restored the original 55 carpets.");
    setTimeout(() => setSaveSuccess(""), 4000);
  };

  return (
    <div className="space-y-5">
      {/* Top Header & Main Action */}
      <div className="bg-white border border-black/15 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-black">
            Manage Carpets
          </h1>
          <p className="text-xs sm:text-sm text-black mt-1">
            Add new carpets, change photos or details, and choose what appears on your website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-4 py-2.5 bg-white hover:bg-black text-black hover:text-white border border-black/25 hover:border-black text-xs font-medium transition-colors flex items-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default 55</span>
            </button>
          ) : (
            <div className="flex items-center space-x-2 border border-black bg-white px-3 py-1.5 text-xs">
              <span className="font-semibold text-black">Reset all?</span>
              <button
                type="button"
                onClick={handleResetCatalog}
                className="px-2.5 py-1 bg-black text-white font-semibold"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 border border-black text-black font-medium"
              >
                No
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-black hover:bg-white text-white hover:text-black border border-black text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Carpet</span>
          </button>
        </div>
      </div>

      {/* Quick Numbers Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-black/15 p-3.5 sm:p-4">
          <div className="text-xs font-medium text-black">Total Carpets</div>
          <div className="text-xl sm:text-2xl font-semibold text-black mt-1">{products.length}</div>
        </div>
        <div className="bg-white border border-black/15 p-3.5 sm:p-4">
          <div className="text-xs font-medium text-black">Featured</div>
          <div className="text-xl sm:text-2xl font-semibold text-black mt-1">{featuredCount}</div>
        </div>
        <div className="bg-white border border-black/15 p-3.5 sm:p-4">
          <div className="text-xs font-medium text-black">Categories</div>
          <div className="text-xl sm:text-2xl font-semibold text-black mt-1">
            {Object.keys(COLLECTIONS_DATA).length}
          </div>
        </div>
      </div>

      {/* Status Notice */}
      {saveSuccess && (
        <div className="p-3.5 bg-black text-white text-xs sm:text-sm font-medium flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 flex-shrink-0" />
            <span>{saveSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveSuccess("")}
            className="p-1 text-white hover:opacity-75"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Simple Search & Category Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 border border-black/15">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-black" />
          <input
            type="text"
            placeholder="Search by carpet name, code, or color..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
          />
        </div>

        <div>
          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
          >
            <option value="all">All Categories ({products.length})</option>
            {Object.values(COLLECTIONS_DATA).map((col) => (
              <option key={col.id} value={col.id}>
                {col.name} ({products.filter((p) => p.collection_id === col.id).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product List */}
      {loading ? (
        <div className="bg-white border border-black/15 p-12 text-center text-sm text-black">
          Loading carpets...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-black/15 p-12 text-center text-sm text-black">
          No carpets match your search. Try clearing the search box or choosing &ldquo;All Categories&rdquo;.
        </div>
      ) : (
        <>
          {/* Mobile Friendly Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-black/15 p-4 space-y-3"
              >
                <div className="flex items-start space-x-3.5">
                  <div className="w-16 h-20 border border-black/15 bg-[#F5F5F5] overflow-hidden flex-shrink-0">
                    <img
                      src={p.image_url}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="font-semibold text-sm text-black leading-snug">
                      {p.title}
                    </div>
                    <div className="text-xs text-black">
                      Code: {p.order_code} · {p.collection_name}
                    </div>
                    <div className="text-xs text-black">
                      {p.color}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="px-2 py-0.5 border border-black/25 text-xs text-black">
                        {p.stock_status}
                      </span>
                      {p.is_featured && (
                        <span className="px-2 py-0.5 bg-black text-white text-xs font-semibold">
                          Featured
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {confirmDeleteId === p.id ? (
                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-black/10">
                    <span className="text-xs font-semibold text-black">Remove this carpet?</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id, p.title)}
                        className="px-3.5 py-2 bg-black text-white text-xs font-semibold"
                      >
                        Yes, Remove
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
                  <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-black/10">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(p)}
                      className="py-2.5 px-3 border border-black text-black hover:bg-black hover:text-white text-xs font-semibold transition-colors flex items-center justify-center space-x-1.5"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(p.id)}
                      className="py-2.5 px-3 border border-black/30 text-black hover:border-black hover:bg-black hover:text-white text-xs font-medium transition-colors flex items-center justify-center space-x-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Clean Desktop Table */}
          <div className="hidden md:block bg-white border border-black/15 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#111111] text-white font-semibold border-b border-black">
                  <tr>
                    <th className="py-3.5 px-4">Photo</th>
                    <th className="py-3.5 px-4">Carpet Name &amp; Code</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Colors &amp; Make</th>
                    <th className="py-3.5 px-4 hidden lg:table-cell">Sizes</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAFAFA] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="w-12 h-16 border border-black/15 bg-[#F5F5F5] overflow-hidden flex-shrink-0">
                          <img
                            src={p.image_url}
                            alt={p.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-black text-sm">{p.title}</div>
                        <div className="text-xs text-black mt-0.5">{p.order_code}</div>
                        {p.is_featured && (
                          <span className="inline-block px-2 py-0.5 bg-black text-white text-xs font-semibold mt-1">
                            Featured
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 border border-black/25 text-black font-medium text-xs">
                          {p.collection_name}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-black">
                        <div className="font-medium text-black">{p.color}</div>
                        <div className="text-xs text-black mt-0.5">{p.weave} · {p.material}</div>
                      </td>
                      <td className="py-3.5 px-4 hidden lg:table-cell text-black text-xs">
                        {p.size}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 border border-black/20 text-xs font-medium text-black">
                          {p.stock_status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {confirmDeleteId === p.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(p.id, p.title)}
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
                          <div className="inline-flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(p)}
                              className="px-3 py-1.5 border border-black text-black hover:bg-black hover:text-white text-xs font-semibold transition-colors inline-flex items-center space-x-1"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              className="p-2 border border-black/25 text-black hover:border-black hover:bg-black hover:text-white transition-colors"
                              title="Delete Carpet"
                              aria-label="Delete Carpet"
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

      {/* Fullscreen Add / Edit Carpet Modal */}
      {isMounted &&
        isEditing &&
        editingProduct &&
        createPortal(
          <div className="fixed inset-0 w-screen h-[100dvh] z-[99999] bg-white text-black flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-8 py-3.5 border-b border-black/15 bg-white flex-shrink-0">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-9 h-9 bg-black text-white flex items-center justify-center flex-shrink-0">
                  <Package className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-semibold text-black truncate">
                    {editingProduct.id ? "Edit Carpet Details" : "Add New Carpet"}
                  </h2>
                  <p className="text-xs text-black truncate">
                    {editingProduct.order_code || "New Carpet Entry"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-2 border border-black/20 hover:bg-black hover:text-white text-black transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-6 lg:p-8 bg-[#FAFAFA]">
                <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                  {/* Left: Simple Carpet Details */}
                  <div className="lg:col-span-7 bg-white border border-black/15 p-4 sm:p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Carpet Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingProduct.title || ""}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, title: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                          placeholder="e.g. Kazzak Burgundy & Ivory"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Product Code *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingProduct.order_code || ""}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, order_code: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                          placeholder="e.g. TM-KZK-03"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Category *
                        </label>
                        <select
                          value={editingProduct.collection_id || "kazzak"}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              collection_id: e.target.value,
                              collection_name:
                                COLLECTIONS_DATA[e.target.value]?.name || e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                        >
                          {Object.values(COLLECTIONS_DATA).map((col) => (
                            <option key={col.id} value={col.id}>
                              {col.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="relative" ref={colorDropdownRef}>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Main Colors *
                        </label>
                        <button
                          type="button"
                          onClick={() => setColorDropdownOpen(!colorDropdownOpen)}
                          className="w-full px-3.5 py-2.5 bg-white border border-black/25 hover:border-black text-sm text-black focus:outline-none focus:border-black flex items-center justify-between gap-2 text-left"
                        >
                          <span className="truncate">
                            {editingProduct.color || "Choose colors..."}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
                              colorDropdownOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {colorDropdownOpen && (
                          <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-black p-3 shadow-lg space-y-3">
                            {selectedColors.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pb-2.5 border-b border-black/10">
                                {selectedColors.map((col) => (
                                  <button
                                    key={col}
                                    type="button"
                                    onClick={() => toggleColor(col)}
                                    className="px-2 py-1 bg-black text-white text-xs font-medium inline-flex items-center gap-1"
                                  >
                                    <span>{col}</span>
                                    <X className="w-3 h-3" />
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-44 overflow-y-auto no-scrollbar">
                              {COLOR_PRESETS.map((preset) => {
                                const checked = selectedColors.some(
                                  (c) => c.toLowerCase() === preset.toLowerCase()
                                );
                                return (
                                  <label
                                    key={preset}
                                    className="flex items-center space-x-2 px-2 py-1.5 text-xs text-black cursor-pointer hover:bg-[#F5F5F5] select-none"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggleColor(preset)}
                                      className="w-3.5 h-3.5 accent-black border-black"
                                    />
                                    <span className="truncate">{preset}</span>
                                  </label>
                                );
                              })}
                            </div>

                            <div className="pt-2 border-t border-black/10 flex items-center gap-2">
                              <input
                                type="text"
                                value={customColorInput}
                                onChange={(e) => setCustomColorInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleAddCustomColor();
                                  }
                                }}
                                placeholder="Add custom color..."
                                className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border border-black/25 text-xs text-black focus:outline-none focus:border-black"
                              />
                              <button
                                type="button"
                                onClick={handleAddCustomColor}
                                className="px-3 py-1.5 bg-black text-white text-xs font-semibold flex-shrink-0"
                              >
                                Add
                              </button>
                              <button
                                type="button"
                                onClick={() => setColorDropdownOpen(false)}
                                className="px-3 py-1.5 border border-black text-black text-xs font-semibold flex-shrink-0"
                              >
                                Done
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {formError && (
                      <div className="p-2.5 border-2 border-black bg-white text-black text-xs font-semibold">
                        {formError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          How It&apos;s Made
                        </label>
                        <select
                          value={editingProduct.weave || WEAVE_OPTIONS[0]}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, weave: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                        >
                          {editingProduct.weave && !WEAVE_OPTIONS.includes(editingProduct.weave) && (
                            <option value={editingProduct.weave}>{editingProduct.weave}</option>
                          )}
                          {WEAVE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Material
                        </label>
                        <select
                          value={editingProduct.material || MATERIAL_OPTIONS[0]}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, material: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                        >
                          {editingProduct.material &&
                            !MATERIAL_OPTIONS.includes(editingProduct.material) && (
                              <option value={editingProduct.material}>
                                {editingProduct.material}
                              </option>
                            )}
                          {MATERIAL_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-black mb-1.5">
                          Availability
                        </label>
                        <select
                          value={editingProduct.stock_status || "Available to Order"}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, stock_status: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                        >
                          <option value="Available to Order">Available to Order</option>
                          <option value="Ready to Ship">Ready to Ship</option>
                          <option value="Custom Size Only">Custom Size Only</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-black mb-1.5">
                        Available Sizes
                      </label>
                      <select
                        value={useCustomSize ? "__custom__" : editingProduct.size || SIZE_OPTIONS[0]}
                        onChange={(e) => {
                          if (e.target.value === "__custom__") {
                            setUseCustomSize(true);
                          } else {
                            setUseCustomSize(false);
                            setEditingProduct({ ...editingProduct, size: e.target.value });
                          }
                        }}
                        className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                      >
                        {SIZE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                        <option value="__custom__">Custom Size...</option>
                      </select>
                      {useCustomSize && (
                        <input
                          type="text"
                          value={editingProduct.size || ""}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, size: e.target.value })
                          }
                          className="w-full mt-2 px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                          placeholder="Enter custom sizes (e.g. 10x14 ft & Bespoke)"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-black mb-1.5">
                        About This Carpet
                      </label>
                      <textarea
                        rows={3}
                        value={editingProduct.description || ""}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, description: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black leading-relaxed"
                        placeholder="Write a short description for buyers..."
                      />
                    </div>

                    <div className="pt-1">
                      <label className="inline-flex items-center space-x-2.5 text-sm text-black cursor-pointer font-medium select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(editingProduct.is_featured)}
                          onChange={(e) =>
                            setEditingProduct({ ...editingProduct, is_featured: e.target.checked })
                          }
                          className="w-4 h-4 accent-black border-black"
                        />
                        <span>Show in Homepage Featured Collection</span>
                      </label>
                    </div>
                  </div>

                  {/* Right: Photo Upload */}
                  <div className="lg:col-span-5 bg-white border border-black/15 p-4 sm:p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-xs font-semibold text-black">
                        Carpet Photo *
                      </label>

                      <div className="inline-flex border border-black">
                        <button
                          type="button"
                          onClick={() => setImageInputMode("upload")}
                          className={`px-3 py-1.5 text-xs font-semibold flex items-center space-x-1.5 transition-colors ${
                            imageInputMode === "upload"
                              ? "bg-black text-white"
                              : "bg-white text-black"
                          }`}
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Upload Photo</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageInputMode("url")}
                          className={`px-3 py-1.5 text-xs font-semibold flex items-center space-x-1.5 border-l border-black transition-colors ${
                            imageInputMode === "url"
                              ? "bg-black text-white"
                              : "bg-white text-black"
                          }`}
                        >
                          <LinkIcon className="w-3.5 h-3.5" />
                          <span>Paste Link</span>
                        </button>
                      </div>
                    </div>

                    {uploadError && (
                      <div className="p-3 border-2 border-black bg-white text-black text-xs font-medium">
                        {uploadError}
                      </div>
                    )}

                    <AnimatePresence mode="wait">
                      {imageInputMode === "upload" ? (
                        <motion.div
                          key="upload-section"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.15 }}
                          className="space-y-3"
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileUpload}
                          />

                          <div
                            onClick={() => fileInputRef.current?.click()}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (e.dataTransfer.files?.[0]) {
                                processUploadedFile(e.dataTransfer.files[0]);
                              }
                            }}
                            className="border-2 border-dashed border-black/30 hover:border-black p-4 text-center cursor-pointer transition-colors bg-[#FAFAFA]"
                          >
                            {isUploading ? (
                              <div className="py-8 flex flex-col items-center space-y-2">
                                <div className="w-7 h-7 border-2 border-black border-t-transparent rounded-full animate-spin" />
                                <span className="text-xs text-black font-medium">
                                  Preparing photo...
                                </span>
                              </div>
                            ) : editingProduct.image_url ? (
                              <div className="flex flex-col items-center text-center gap-3">
                                <div className="h-48 sm:h-56 w-auto aspect-[3/4] border border-black/15 overflow-hidden bg-white">
                                  <img
                                    src={editingProduct.image_url}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="flex flex-wrap justify-center gap-2">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      fileInputRef.current?.click();
                                    }}
                                    className="px-4 py-2 text-xs bg-black text-white hover:bg-white hover:text-black border border-black font-semibold transition-colors"
                                  >
                                    Change Photo
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingProduct({ ...editingProduct, image_url: "" });
                                    }}
                                    className="px-4 py-2 text-xs bg-white border border-black/30 text-black hover:border-black font-medium transition-colors"
                                  >
                                    Remove Photo
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="py-8 flex flex-col items-center space-y-3">
                                <div className="w-11 h-11 bg-black text-white flex items-center justify-center">
                                  <UploadCloud className="w-5 h-5" />
                                </div>
                                <div className="space-y-1">
                                  <p className="text-sm font-semibold text-black">
                                    Tap to pick a photo from your phone or computer
                                  </p>
                                  <p className="text-xs text-black">
                                    Supports JPG, PNG, or WEBP
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="url-section"
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.15 }}
                          className="space-y-3"
                        >
                          <input
                            type="text"
                            required
                            value={editingProduct.image_url || ""}
                            onChange={(e) =>
                              setEditingProduct({ ...editingProduct, image_url: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 bg-white border border-black/25 text-sm text-black focus:outline-none focus:border-black"
                            placeholder="/images/kazzak/kazzak_01.jpg or https://..."
                          />
                          {editingProduct.image_url && (
                            <div className="h-48 sm:h-56 w-auto aspect-[3/4] mx-auto border border-black/15 overflow-hidden bg-white">
                              <img
                                src={editingProduct.image_url}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <p className="text-xs text-black">
                            Paste an image link or folder path above.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="px-4 sm:px-8 py-3.5 border-t border-black/15 bg-white flex items-center justify-end space-x-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 border border-black/30 hover:border-black text-xs font-semibold text-black transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-black hover:bg-white text-white hover:text-black border border-black text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center space-x-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Carpet</span>
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}

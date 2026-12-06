"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  Plus,
  Search,
  Trash2,
  Edit2,
  Check,
  X,
  ExternalLink,
  Sparkles,
  RotateCcw,
  SlidersHorizontal,
  Image as ImageIcon,
  UploadCloud,
  Link as LinkIcon,
  Camera,
  CheckCircle2,
} from "lucide-react";
import { CarpetProduct, COLLECTIONS_DATA } from "@/lib/tajmahal_data";
import { tajmahalDb } from "@/lib/tajmahal_db";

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
  const [isMounted, setIsMounted] = useState(false);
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

  const loadProducts = async () => {
    const list = await tajmahalDb.getProducts();
    setProducts(list);
    setLoading(false);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.order_code.toLowerCase().includes(search.toLowerCase()) ||
        p.color.toLowerCase().includes(search.toLowerCase()) ||
        p.collection_name.toLowerCase().includes(search.toLowerCase());

      const matchesCollection =
        selectedCollection === "all" || p.collection_id === selectedCollection;

      return matchesSearch && matchesCollection;
    });
  }, [products, search, selectedCollection]);

  const processUploadedFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (JPEG, PNG, WEBP).");
      return;
    }
    setIsUploading(true);
    try {
      let processedDataUrl = "";
      try {
        const imageCompression = (await import("browser-image-compression")).default;
        const options = {
          maxSizeMB: 0.6,
          maxWidthOrHeight: 1280,
          useWebWorker: false,
        };
        const compressed = await imageCompression(file, options);
        processedDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(compressed);
        });
      } catch (e) {
        // Fallback direct read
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
      alert("Unable to process image from device.");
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
    setEditingProduct({
      id: "",
      title: "",
      collection_id: "kazzak",
      collection_name: "Kazzak",
      order_code: `TM-BESPOKE-${Date.now().toString().slice(-4)}`,
      color: "Ruby red & cream",
      size: "8x10 ft (Customizable)",
      material: "100% Hand-Spun Wool",
      weave: "Hand-Knotted",
      finish: "Hand-Washed, Natural Sheen",
      style: "Caucasian Tribal Geometric",
      description: "Handcrafted master weave made by skilled artisans in Bhadohi, India.",
      image_url: "/images/kazzak/kazzak_01.jpg",
      is_featured: false,
      stock_status: "Available to Order",
    });
    setImageInputMode("upload");
    setIsEditing(true);
  };

  const handleOpenEdit = (prod: CarpetProduct) => {
    setEditingProduct({ ...prod });
    setImageInputMode(prod.image_url?.startsWith("data:") ? "upload" : "upload");
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !editingProduct.title) return;

    const collMeta = COLLECTIONS_DATA[editingProduct.collection_id || "kazzak"];
    const collName = collMeta ? collMeta.name : "Custom";

    if (editingProduct.id) {
      // Update existing
      await tajmahalDb.updateProduct(editingProduct.id, {
        ...editingProduct,
        collection_name: collName,
      });
      setSaveSuccess(`Updated "${editingProduct.title}" successfully.`);
    } else {
      // Add new
      await tajmahalDb.addProduct({
        title: editingProduct.title,
        collection_id: editingProduct.collection_id || "kazzak",
        collection_name: collName,
        order_code: editingProduct.order_code || `TM-${Date.now().toString().slice(-6)}`,
        color: editingProduct.color || "Multi-tone",
        size: editingProduct.size || "Bespoke dimensions",
        material: editingProduct.material || "100% Wool",
        weave: editingProduct.weave || "Hand-Knotted",
        finish: editingProduct.finish || "Hand-Washed",
        style: editingProduct.style || "Traditional",
        description: editingProduct.description || "",
        image_url: editingProduct.image_url || "/images/kazzak/kazzak_01.jpg",
        is_featured: Boolean(editingProduct.is_featured),
        stock_status: editingProduct.stock_status || "Available to Order",
      });
      setSaveSuccess(`Added "${editingProduct.title}" to catalogue.`);
    }

    setIsEditing(false);
    setEditingProduct(null);
    setTimeout(() => setSaveSuccess(""), 4000);
    await loadProducts();
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to remove "${title}" from the catalogue?`)) {
      await tajmahalDb.deleteProduct(id);
      await loadProducts();
    }
  };

  const handleResetCatalog = async () => {
    if (confirm("Reset catalogue to default 55 authentic factory pieces? Any custom pieces will be replaced.")) {
      await tajmahalDb.resetProductsToDefault();
      await loadProducts();
      setSaveSuccess("Catalogue restored to factory default.");
      setTimeout(() => setSaveSuccess(""), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#C6A25E]/20 shadow-xs">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#0F1713]">
            Catalogue & Product Management
          </h1>
          <p className="text-xs text-[#6B6152] mt-1">
            Manage hand-knotted and hand-tufted carpet pieces ({products.length} total pieces in portfolio)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleResetCatalog}
            className="px-3.5 py-2 rounded-xl bg-[#F7F1E1] hover:bg-[#EFE3C9] text-xs text-[#201C15] font-medium border border-[#C6A25E]/30 transition-colors flex items-center space-x-1.5"
            title="Restore original pieces"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C6A25E]" />
            <span>Restore Defaults</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-[#1F4E3D] hover:bg-[#0C2A20] text-xs text-[#F7F1E1] font-semibold transition-colors flex items-center space-x-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4 text-[#C6A25E]" />
            <span>Add New Carpet</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs font-medium flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{saveSuccess}</span>
          </div>
          <button onClick={() => setSaveSuccess("")} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search and Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-[#C6A25E]/20">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 absolute left-3 top-3 text-[#6B6152]" />
          <input
            type="text"
            placeholder="Search by carpet title, code (TM-KZK-01), color, or collection..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#F7F1E1]/50 border border-[#C6A25E]/30 text-xs text-[#201C15] focus:outline-none focus:border-[#C6A25E]"
          />
        </div>

        <div>
          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#F7F1E1]/50 border border-[#C6A25E]/30 text-xs text-[#201C15] focus:outline-none focus:border-[#C6A25E]"
          >
            <option value="all">All Collections ({products.length})</option>
            {Object.values(COLLECTIONS_DATA).map((col) => (
              <option key={col.id} value={col.id}>
                {col.name} ({products.filter((p) => p.collection_id === col.id).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product List */}
      <div className="bg-white rounded-2xl border border-[#C6A25E]/20 overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-12 text-center text-xs text-[#6B6152]">Loading catalogue pieces...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#6B6152]">
            No carpets match the search or filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#182620] text-[#E8D39D] font-medium border-b border-[#C6A25E]/30">
                <tr>
                  <th className="py-3 px-3 sm:px-4">Preview</th>
                  <th className="py-3 px-3 sm:px-4">
                    <span className="sm:hidden">Carpet</span>
                    <span className="hidden sm:inline">Carpet Title & Code</span>
                  </th>
                  <th className="py-3 px-4 hidden md:table-cell">Collection</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Colorway & Specs</th>
                  <th className="py-3 px-4 hidden lg:table-cell">Size / Dimensions</th>
                  <th className="py-3 px-3 sm:px-4">Status</th>
                  <th className="py-3 px-3 sm:px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C6A25E]/15">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7F1E1]/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="w-12 h-16 relative rounded overflow-hidden border border-[#C6A25E]/30 bg-zinc-100 flex-shrink-0">
                        <img
                          src={p.image_url}
                          alt={p.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#0F1713] text-sm">{p.title}</div>
                      <div className="font-mono text-[12.5px] text-[#C6A25E] mt-0.5">{p.order_code}</div>
                      {p.is_featured && (
                        <span className="inline-block px-1.5 py-0.5 rounded text-[12px] font-bold bg-[#C6A25E]/15 text-[#9E7E3C] mt-1 uppercase">
                          Featured
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell">
                      <span className="px-2.5 py-1 rounded-full bg-[#1F4E3D]/10 text-[#1F4E3D] font-medium text-[12.5px]">
                        {p.collection_name}
                      </span>
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell text-[#6B6152]">
                      <div className="text-[#201C15] font-medium">{p.color}</div>
                      <div className="text-[12.5px] text-[#6B6152]">{p.weave} · {p.material}</div>
                    </td>
                    <td className="py-3 px-4 hidden lg:table-cell text-[#6B6152] text-[12.5px]">
                      {p.size}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[11.5px] font-medium bg-zinc-100 text-zinc-700">
                        {p.stock_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 rounded-lg hover:bg-[#F7F1E1] text-[#1F4E3D] border border-transparent hover:border-[#C6A25E]/30 transition-colors"
                          title="Edit Details"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.title)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                          title="Delete Carpet"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal: 100% Fullscreen Dedicated Studio View (Rendered directly into document.body) */}
      {isMounted && isEditing && editingProduct && createPortal(
        <div className="fixed inset-0 top-0 left-0 right-0 bottom-0 w-screen h-[100dvh] z-[99999] bg-white flex flex-col overflow-hidden m-0 p-0 rounded-none shadow-none animate-in fade-in duration-150">
          {/* Sticky Header */}
          <div className="flex items-center justify-between px-6 sm:px-8 py-2.5 sm:py-3 border-b border-zinc-200 bg-white flex-shrink-0">
            <div className="flex items-center space-x-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#0F2C59]/10 text-[#0F2C59] flex items-center justify-center flex-shrink-0">
                  <Package className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-lg font-semibold text-[#1C1C1C] truncate">
                    {editingProduct.id ? "Edit Carpet Piece" : "Add Handcrafted Carpet"}
                  </h2>
                  <p className="text-[11.5px] sm:text-[12.5px] text-[#767676] truncate font-mono">
                    {editingProduct.order_code || "Tajmahal Heritage Loom"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-[#1C1C1C] transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Container */}
            <form onSubmit={handleSave} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              {/* Scrollable Body with NO SCROLLBAR */}
              <div className="flex-1 overflow-y-auto no-scrollbar p-4 sm:p-5 lg:p-6">
                <div className="max-w-[1700px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                  {/* Left Column: Specifications & Metadata (7 cols) */}
                  <div className="lg:col-span-7 space-y-3 sm:space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C] mb-1">
                          Carpet Piece Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingProduct.title || ""}
                          onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
                          className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-zinc-50/80 border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all placeholder-zinc-400"
                          placeholder="e.g. Gabbeh: Denim Blue & Tan Tribal"
                        />
                      </div>

                      <div>
                        <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C] mb-1">
                          Order Code / SKU *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingProduct.order_code || ""}
                          onChange={(e) => setEditingProduct({ ...editingProduct, order_code: e.target.value })}
                          className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-zinc-50/80 border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all placeholder-zinc-400 font-mono"
                          placeholder="e.g. TM-GBH-01"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C] mb-1">
                          Collection *
                        </label>
                        <select
                          value={editingProduct.collection_id || "kazzak"}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              collection_id: e.target.value,
                              collection_name: COLLECTIONS_DATA[e.target.value]?.name || e.target.value,
                            })
                          }
                          className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-zinc-50/80 border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all"
                        >
                          {Object.values(COLLECTIONS_DATA).map((col) => (
                            <option key={col.id} value={col.id}>
                              {col.name} ({col.weave})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C] mb-1">
                          Colorway *
                        </label>
                        <input
                          type="text"
                          value={editingProduct.color || ""}
                          onChange={(e) => setEditingProduct({ ...editingProduct, color: e.target.value })}
                          className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-zinc-50/80 border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all placeholder-zinc-400"
                          placeholder="e.g. Denim Blue, Tan & Natural Ochre"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C] mb-1">
                          Weave Technique
                        </label>
                        <input
                          type="text"
                          value={editingProduct.weave || ""}
                          onChange={(e) => setEditingProduct({ ...editingProduct, weave: e.target.value })}
                          className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-zinc-50/80 border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all placeholder-zinc-400"
                          placeholder="Hand-Knotted / Hand-Woven"
                        />
                      </div>

                      <div>
                        <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C] mb-1">
                          Material
                        </label>
                        <input
                          type="text"
                          value={editingProduct.material || ""}
                          onChange={(e) => setEditingProduct({ ...editingProduct, material: e.target.value })}
                          className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-zinc-50/80 border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all placeholder-zinc-400"
                          placeholder="100% Hand-Spun Wool"
                        />
                      </div>

                      <div>
                        <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C] mb-1">
                          Standard Sizes
                        </label>
                        <input
                          type="text"
                          value={editingProduct.size || ""}
                          onChange={(e) => setEditingProduct({ ...editingProduct, size: e.target.value })}
                          className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-zinc-50/80 border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all placeholder-zinc-400"
                          placeholder="Bespoke / Standard (6x9, 8x10, 9x12 ft)"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C] mb-1">
                        Description & Craft Notes
                      </label>
                      <textarea
                        rows={2}
                        value={editingProduct.description || ""}
                        onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                        className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-zinc-50/80 border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all placeholder-zinc-400 leading-relaxed"
                        placeholder="Artisanal description, provenance, and weaving notes..."
                      />
                    </div>

                    <div className="flex items-center space-x-3 pt-0.5">
                      <label className="flex items-center space-x-2 text-xs text-[#1C1C1C] cursor-pointer font-medium select-none">
                        <input
                          type="checkbox"
                          checked={Boolean(editingProduct.is_featured)}
                          onChange={(e) => setEditingProduct({ ...editingProduct, is_featured: e.target.checked })}
                          className="w-3.5 h-3.5 rounded text-[#0F2C59] focus:ring-[#0F2C59] border-zinc-300"
                        />
                        <span>Mark as Featured in public storefront</span>
                      </label>
                    </div>
                  </div>

                  {/* Right Column: Imagery & Visual Asset Management (5 cols) */}
                  <div className="lg:col-span-5 space-y-3 bg-zinc-50/70 p-3.5 sm:p-4 rounded-xl border border-zinc-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-[12.5px] font-semibold uppercase tracking-wider text-[#1C1C1C]">
                        Carpet Imagery *
                      </label>

                      {/* Cool Animated Segmented Toggle Switch */}
                      <div className="relative inline-flex p-0.5 bg-white rounded-full border border-zinc-200 shadow-xs">
                        <button
                          type="button"
                          onClick={() => setImageInputMode("upload")}
                          className={`relative z-10 px-3 py-1 text-[12px] font-semibold rounded-full transition-colors duration-200 flex items-center space-x-1.5 ${
                            imageInputMode === "upload" ? "text-white" : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          <UploadCloud className="w-3 h-3" />
                          <span>Upload Device</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setImageInputMode("url")}
                          className={`relative z-10 px-3 py-1 text-[12px] font-semibold rounded-full transition-colors duration-200 flex items-center space-x-1.5 ${
                            imageInputMode === "url" ? "text-white" : "text-zinc-600 hover:text-zinc-900"
                          }`}
                        >
                          <LinkIcon className="w-3 h-3" />
                          <span>Image URL</span>
                        </button>

                        <motion.div
                          layoutId="imageSourcePill"
                          transition={{ type: "spring", stiffness: 450, damping: 32 }}
                          className={`absolute top-0.5 bottom-0.5 rounded-full bg-[#0F2C59] shadow-sm ${
                            imageInputMode === "upload" ? "left-0.5 right-[50%]" : "left-[50%] right-0.5"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Mode 1: Upload from Device */}
                    <AnimatePresence mode="wait">
                      {imageInputMode === "upload" ? (
                        <motion.div
                          key="upload-section"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-2.5"
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileUpload}
                          />

                          {/* Interactive Dropzone */}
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
                            className={`border-2 border-dashed rounded-xl p-3 sm:p-3.5 text-center cursor-pointer transition-all duration-200 group ${
                              editingProduct.image_url && editingProduct.image_url.startsWith("data:")
                                ? "border-emerald-400 bg-emerald-50/20"
                                : "border-zinc-300 hover:border-[#0F2C59] bg-white hover:bg-zinc-50"
                            }`}
                          >
                            {isUploading ? (
                              <div className="py-6 flex flex-col items-center space-y-2">
                                <div className="w-7 h-7 border-2 border-[#0F2C59] border-t-transparent rounded-full animate-spin" />
                                <span className="text-xs text-[#767676]">Optimizing image for device storage...</span>
                              </div>
                            ) : editingProduct.image_url ? (
                              <div className="flex flex-col items-center text-center gap-2">
                                <div className="h-44 sm:h-48 w-auto aspect-[3/4] relative rounded-lg overflow-hidden border border-zinc-200 shadow-sm bg-zinc-100 flex items-center justify-center mx-auto">
                                  <img
                                    src={editingProduct.image_url}
                                    alt="Attached Preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="space-y-1 w-full">
                                  <div className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[12.5px] font-semibold bg-emerald-100 text-emerald-800">
                                    <Check className="w-2.5 h-2.5" />
                                    <span>Image Attached & Ready</span>
                                  </div>
                                  <p className="text-[12.5px] text-[#1C1C1C] font-semibold truncate">
                                    Attached from device storage / camera
                                  </p>
                                  <div className="pt-1 flex justify-center gap-2">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        fileInputRef.current?.click();
                                      }}
                                      className="px-3 py-1 text-xs rounded-md bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100 font-medium transition-colors shadow-xs"
                                    >
                                      Change Photo
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingProduct({ ...editingProduct, image_url: "" });
                                      }}
                                      className="px-3 py-1 text-xs rounded-md bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 font-medium transition-colors"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="py-4 flex flex-col items-center space-y-2">
                                <div className="w-10 h-10 rounded-full bg-white border border-zinc-200 shadow-xs flex items-center justify-center text-[#0F2C59] group-hover:scale-110 transition-transform">
                                  <UploadCloud className="w-5 h-5 stroke-[1.5]" />
                                </div>
                                <div className="space-y-0.5">
                                  <p className="text-xs font-semibold text-[#1C1C1C]">
                                    Tap to choose photo or drag & drop image here
                                  </p>
                                  <p className="text-[11.5px] text-[#767676]">
                                    Supports camera capture, JPG, PNG & WEBP
                                  </p>
                                </div>
                                <span className="inline-block mt-1 px-3 py-1.5 rounded-md text-[12px] font-semibold bg-[#0F2C59] text-white shadow-xs">
                                  Choose from Device
                                </span>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="url-section"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-2.5"
                        >
                          <div className="space-y-2">
                            <input
                              type="text"
                              required
                              value={editingProduct.image_url || ""}
                              onChange={(e) => setEditingProduct({ ...editingProduct, image_url: e.target.value })}
                              className="w-full px-3 py-1.5 sm:py-2 rounded-lg bg-white border border-zinc-300 text-xs text-[#1C1C1C] focus:bg-white focus:outline-none focus:border-[#0F2C59] transition-all placeholder-zinc-400 font-mono"
                              placeholder="e.g. /images/kazzak/kazzak_01.jpg or https://..."
                            />
                            {editingProduct.image_url && (
                              <div className="h-44 sm:h-48 w-auto aspect-[3/4] mx-auto rounded-lg border border-zinc-200 overflow-hidden bg-white shadow-sm flex items-center justify-center">
                                <img src={editingProduct.image_url} alt="Preview" className="w-full h-full object-cover" />
                              </div>
                            )}
                          </div>
                          <p className="text-[12px] text-[#767676]">
                            Enter a relative image path (/hmc_assets/...) or an external HTTPS URL.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Sticky Footer Action Bar */}
              <div className="px-6 sm:px-8 py-2.5 sm:py-3 border-t border-zinc-200 bg-[#F8F9FA] flex items-center justify-end space-x-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg border border-zinc-300 hover:bg-white text-xs font-semibold uppercase tracking-wider text-zinc-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0F2C59] hover:bg-[#0A1C38] text-white text-xs font-semibold uppercase tracking-wider transition-all shadow-md hover:shadow-lg flex items-center space-x-2"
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

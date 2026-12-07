"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Grid3X3,
  LayoutGrid,
  List,
  ChevronDown,
  RotateCcw,
  Search,
  Filter,
  X,
} from "lucide-react";
import { CarpetProduct } from "@/lib/tajmahal_data";
import { tajmahalDb } from "@/lib/tajmahal_db";
import { CarpetCard } from "@/components/CarpetCard";

const COLLECTION_OPTIONS = [
  { label: "Gabbeh", value: "gabbeh" },
  { label: "Kazzak", value: "kazzak" },
  { label: "Tufted", value: "tufted" },
  { label: "Moroccan", value: "moroccan" },
  { label: "Mughal", value: "mughal" },
  { label: "Mughal Super", value: "mughal-super" },
];

const MATERIAL_OPTIONS = ["Wool", "Silk", "Wool-Blend"];
const COLOR_OPTIONS = ["Red", "Cream", "Navy", "Charcoal", "Gold", "Ivory"];
const WEAVE_OPTIONS = ["Hand-Knotted", "Hand-Tufted"];

function parseParamList(param: string | null): string[] {
  if (!param || param === "all") return [];
  return param
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function toggleFilterValue(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function ShopContent() {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("q") || "";

  const [products, setProducts] = useState<CarpetProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(urlQuery);
  const [selectedCollections, setSelectedCollections] = useState<string[]>(() =>
    parseParamList(searchParams.get("collection"))
  );
  const [selectedWeaves, setSelectedWeaves] = useState<string[]>(() =>
    parseParamList(searchParams.get("weave"))
  );
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>(() =>
    parseParamList(searchParams.get("material"))
  );
  const [selectedColors, setSelectedColors] = useState<string[]>(() =>
    parseParamList(searchParams.get("color"))
  );
  const [selectedSize, setSelectedSize] = useState(searchParams.get("size") || "all");
  const [selectedStyle, setSelectedStyle] = useState(searchParams.get("style") || "all");
  const [sortBy, setSortBy] = useState<"featured" | "title-asc" | "title-desc">("featured");
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Accordion open states (collapsed by default)
  const [openSpaces, setOpenSpaces] = useState(false);
  const [openMaterial, setOpenMaterial] = useState(false);
  const [openColors, setOpenColors] = useState(false);
  const [openWeave, setOpenWeave] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    setSelectedCollections(parseParamList(searchParams.get("collection")));
    setSearch(searchParams.get("q") || "");
    setSelectedWeaves(parseParamList(searchParams.get("weave")));
    setSelectedMaterials(parseParamList(searchParams.get("material")));
    setSelectedColors(parseParamList(searchParams.get("color")));
    setSelectedSize(searchParams.get("size") || "all");
    setSelectedStyle(searchParams.get("style") || "all");
  }, [searchParams]);

  const loadProducts = async () => {
    const list = await tajmahalDb.getProducts();
    setProducts(list);
    setLoading(false);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.order_code.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q) ||
        p.collection_name.toLowerCase().includes(q);

      const matchColl =
        selectedCollections.length === 0 ||
        selectedCollections.includes(p.collection_id);

      const matchWeave =
        selectedWeaves.length === 0 ||
        selectedWeaves.some((w) => p.weave.toLowerCase().includes(w.toLowerCase()));

      const matchMat =
        selectedMaterials.length === 0 ||
        selectedMaterials.some((m) => p.material.toLowerCase().includes(m.toLowerCase()));

      const matchCol =
        selectedColors.length === 0 ||
        selectedColors.some((c) => p.color.toLowerCase().includes(c.toLowerCase()));

      const matchSize =
        selectedSize === "all" || p.size.toLowerCase().includes(selectedSize.toLowerCase());

      const matchStyle =
        selectedStyle === "all" || p.style.toLowerCase().includes(selectedStyle.toLowerCase());

      return matchSearch && matchColl && matchWeave && matchMat && matchCol && matchSize && matchStyle;
    }).sort((a, b) => {
      if (sortBy === "title-asc") return a.title.localeCompare(b.title);
      if (sortBy === "title-desc") return b.title.localeCompare(a.title);
      return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
    });
  }, [products, search, selectedCollections, selectedWeaves, selectedMaterials, selectedColors, selectedSize, selectedStyle, sortBy]);

  const hasActiveFilters =
    selectedCollections.length > 0 ||
    selectedWeaves.length > 0 ||
    selectedMaterials.length > 0 ||
    selectedColors.length > 0 ||
    selectedSize !== "all" ||
    selectedStyle !== "all" ||
    Boolean(search);

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCollections([]);
    setSelectedWeaves([]);
    setSelectedMaterials([]);
    setSelectedColors([]);
    setSelectedSize("all");
    setSelectedStyle("all");
    setSortBy("featured");
  };

  return (
    <div className="space-y-0 bg-white text-[#1C1C1C]">
      {/* =========================================================================
          1. PRODUCTS HERO BANNER
         ========================================================================= */}
      <section className="relative w-full min-h-[380px] sm:min-h-[440px] flex items-center justify-center overflow-hidden bg-[#1C1C1C]">
        <img
          src="/hmc_assets/hmc-header-image.jpg"
          alt="Artisan with vibrant handcrafted rug"
          className="absolute inset-0 w-full h-full object-cover filter brightness-[0.72] contrast-105"
        />
        <div className="absolute inset-0 bg-black/30" />

        <div className="relative z-10 text-center text-white space-y-2">
          <div className="text-[11.5px] sm:text-[12.5px] uppercase tracking-[0.3em] font-medium text-[#E8D39D]">
            Authentic Hand-Knotted & Hand-Tufted Portfolio
          </div>
          <h1 className="text-4xl sm:text-6xl font-normal uppercase tracking-[0.22em] text-white">
            Products
          </h1>
        </div>
      </section>

      {/* =========================================================================
          2. THE ATELIER COMPENDIUM HEADER
         ========================================================================= */}
      <section className="py-10 sm:py-14 text-center max-w-4xl mx-auto px-4 space-y-4">
        <h2 className="text-xl sm:text-3xl font-normal uppercase tracking-[0.18em] text-[#1C1C1C]">
          The Atelier Compendium
        </h2>
        <p className="text-xs sm:text-sm text-[#1C1C1C] leading-relaxed max-w-3xl mx-auto">
          Every rug in our portfolio is a singular testament to human patience, hand-knotted by master artisans in Bhadohi. From the dense, imperial knotting of our Mughal Super heritage collection to the expressive raw abrash of our hand-spun Gabbeh and Moroccan high-pile weaves, discover living heirlooms designed to anchor discerning architectural spaces.
        </p>
      </section>

      {/* =========================================================================
          3. MAIN PRODUCTS CATALOGUE
         ========================================================================= */}
      <section className="border-t border-[#EBEBEB] pb-24">
        {/* Top Control Bar (View Switcher, Count, Sort) - Sticky on Mobile and PC */}
        <div className="sticky top-[55px] sm:top-[63px] z-30 bg-white border-b border-[#EBEBEB] py-3.5 px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 shadow-xs">
          <div className="max-w-[1920px] mx-auto flex items-center justify-between">
            {/* Left: View Toggles & Mobile Filter Button */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="btn-stroke-dark lg:hidden flex items-center space-x-1.5 px-3 py-1.5 text-xs uppercase tracking-wider font-semibold"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              <div className="hidden sm:flex items-center space-x-1 text-zinc-400">
                <button
                  onClick={() => setGridCols(3)}
                  className={`p-1.5 hover:text-[#1C1C1C] ${gridCols === 3 ? "text-[#1C1C1C]" : ""}`}
                  title="3 Columns"
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setGridCols(4)}
                  className={`p-1.5 hover:text-[#1C1C1C] ${gridCols === 4 ? "text-[#1C1C1C]" : ""}`}
                  title="4 Columns"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Center: Products Count */}
            <div className="text-xs uppercase tracking-[0.18em] text-[#1C1C1C] font-medium">
              {filteredProducts.length} Products
            </div>

            {/* Right: Sort By Dropdown */}
            <div className="flex items-center space-x-2 text-xs uppercase tracking-wider">
              <span className="hidden sm:inline text-[#1C1C1C]">Sort By</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="text-xs uppercase tracking-wider bg-transparent outline-none border-b border-zinc-300 py-1 cursor-pointer text-[#1C1C1C]"
              >
                <option value="featured">Featured</option>
                <option value="title-asc">Title: A-Z</option>
                <option value="title-desc">Title: Z-A</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Layout: Left Sidebar + Products Grid */}
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-8">
          <div className="flex flex-col lg:flex-row gap-8 xl:gap-10 items-start">
            {/* =========================================================================
                LEFT FILTER ACCORDION SIDEBAR - Moved to far left with dedicated width
               ========================================================================= */}
            <aside className="hidden lg:block w-56 xl:w-64 flex-shrink-0 space-y-6 text-xs uppercase tracking-[0.14em] sticky top-[152px] self-start max-h-[calc(100vh-172px)] overflow-y-auto no-scrollbar pr-2">
              {/* Active filters reset */}
              {hasActiveFilters && (
                <button
                  onClick={handleResetFilters}
                  className="flex items-center space-x-1.5 text-[#1C1C1C] font-semibold tracking-wider pb-2 border-b border-zinc-200 w-full hover:opacity-75 transition-opacity"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear All Filters</span>
                </button>
              )}

              {/* 1. Spaces & Styling Accordion */}
              <div className="border-b border-[#EBEBEB] pb-4">
                <button
                  onClick={() => setOpenSpaces(!openSpaces)}
                  className="w-full flex items-center justify-between font-semibold text-[#1C1C1C] py-2"
                >
                  <span>
                    Spaces &amp; Styling
                    {selectedCollections.length > 0 ? ` (${selectedCollections.length})` : ""}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openSpaces ? "rotate-180" : ""}`} />
                </button>
                {openSpaces && (
                  <div className="space-y-2 pt-2 text-[#1C1C1C] normal-case">
                    <label className="flex items-center space-x-2.5 cursor-pointer text-xs hover:text-[#1C1C1C]">
                      <input
                        type="checkbox"
                        checked={selectedCollections.length === 0}
                        onChange={() => setSelectedCollections([])}
                        className="w-3.5 h-3.5 accent-[#1C1C1C]"
                      />
                      <span>All Collections</span>
                    </label>
                    {COLLECTION_OPTIONS.map((col) => (
                      <label key={col.value} className="flex items-center space-x-2.5 cursor-pointer text-xs hover:text-[#1C1C1C]">
                        <input
                          type="checkbox"
                          checked={selectedCollections.includes(col.value)}
                          onChange={() =>
                            setSelectedCollections((prev) => toggleFilterValue(prev, col.value))
                          }
                          className="w-3.5 h-3.5 accent-[#1C1C1C]"
                        />
                        <span>{col.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Rug Material Accordion */}
              <div className="border-b border-[#EBEBEB] pb-4">
                <button
                  onClick={() => setOpenMaterial(!openMaterial)}
                  className="w-full flex items-center justify-between font-semibold text-[#1C1C1C] py-2"
                >
                  <span>
                    Rug Material
                    {selectedMaterials.length > 0 ? ` (${selectedMaterials.length})` : ""}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMaterial ? "rotate-180" : ""}`} />
                </button>
                {openMaterial && (
                  <div className="space-y-2 pt-2 text-[#1C1C1C] normal-case">
                    <label className="flex items-center space-x-2.5 cursor-pointer text-xs hover:text-[#1C1C1C]">
                      <input
                        type="checkbox"
                        checked={selectedMaterials.length === 0}
                        onChange={() => setSelectedMaterials([])}
                        className="w-3.5 h-3.5 accent-[#1C1C1C]"
                      />
                      <span>All Materials</span>
                    </label>
                    {MATERIAL_OPTIONS.map((mat) => (
                      <label key={mat} className="flex items-center space-x-2.5 cursor-pointer text-xs hover:text-[#1C1C1C]">
                        <input
                          type="checkbox"
                          checked={selectedMaterials.includes(mat)}
                          onChange={() =>
                            setSelectedMaterials((prev) => toggleFilterValue(prev, mat))
                          }
                          className="w-3.5 h-3.5 accent-[#1C1C1C]"
                        />
                        <span>{mat}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. Explore by Colors Accordion */}
              <div className="border-b border-[#EBEBEB] pb-4">
                <button
                  onClick={() => setOpenColors(!openColors)}
                  className="w-full flex items-center justify-between font-semibold text-[#1C1C1C] py-2"
                >
                  <span>
                    Explore by Colors
                    {selectedColors.length > 0 ? ` (${selectedColors.length})` : ""}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openColors ? "rotate-180" : ""}`} />
                </button>
                {openColors && (
                  <div className="space-y-2 pt-2 text-[#1C1C1C] normal-case">
                    <label className="flex items-center space-x-2.5 cursor-pointer text-xs hover:text-[#1C1C1C]">
                      <input
                        type="checkbox"
                        checked={selectedColors.length === 0}
                        onChange={() => setSelectedColors([])}
                        className="w-3.5 h-3.5 accent-[#1C1C1C]"
                      />
                      <span>All Colors</span>
                    </label>
                    {COLOR_OPTIONS.map((col) => (
                      <label key={col} className="flex items-center space-x-2.5 cursor-pointer text-xs hover:text-[#1C1C1C]">
                        <input
                          type="checkbox"
                          checked={selectedColors.includes(col)}
                          onChange={() =>
                            setSelectedColors((prev) => toggleFilterValue(prev, col))
                          }
                          className="w-3.5 h-3.5 accent-[#1C1C1C]"
                        />
                        <span>{col}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Weaving Type Accordion */}
              <div className="border-b border-[#EBEBEB] pb-4">
                <button
                  onClick={() => setOpenWeave(!openWeave)}
                  className="w-full flex items-center justify-between font-semibold text-[#1C1C1C] py-2"
                >
                  <span>
                    Weaving Type
                    {selectedWeaves.length > 0 ? ` (${selectedWeaves.length})` : ""}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openWeave ? "rotate-180" : ""}`} />
                </button>
                {openWeave && (
                  <div className="space-y-2 pt-2 text-[#1C1C1C] normal-case">
                    <label className="flex items-center space-x-2.5 cursor-pointer text-xs hover:text-[#1C1C1C]">
                      <input
                        type="checkbox"
                        checked={selectedWeaves.length === 0}
                        onChange={() => setSelectedWeaves([])}
                        className="w-3.5 h-3.5 accent-[#1C1C1C]"
                      />
                      <span>All Weaves</span>
                    </label>
                    {WEAVE_OPTIONS.map((w) => (
                      <label key={w} className="flex items-center space-x-2.5 cursor-pointer text-xs hover:text-[#1C1C1C]">
                        <input
                          type="checkbox"
                          checked={selectedWeaves.includes(w)}
                          onChange={() =>
                            setSelectedWeaves((prev) => toggleFilterValue(prev, w))
                          }
                          className="w-3.5 h-3.5 accent-[#1C1C1C]"
                        />
                        <span>{w}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </aside>

            {/* =========================================================================
                RIGHT: PRODUCTS GRID
               ========================================================================= */}
            <main className="flex-1 min-w-0">
              {loading ? (
                <div className="py-24 text-center text-xs uppercase tracking-widest text-[#1C1C1C]">
                  Loading carpet catalogue...
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="py-24 text-center space-y-3">
                  <p className="text-sm uppercase tracking-wider text-[#1C1C1C]">No carpets match the selected criteria.</p>
                  <button
                    onClick={handleResetFilters}
                    className="btn-stroke-dark px-5 py-2.5 text-xs uppercase tracking-wider font-semibold"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div
                  className={`grid gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-12 ${
                    gridCols === 3
                      ? "grid-cols-2 sm:grid-cols-2 md:grid-cols-3"
                      : "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4"
                  }`}
                >
                  {filteredProducts.map((product) => (
                    <CarpetCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              {/* Pagination Bar */}
              <div className="mt-16 pt-8 border-t border-[#EBEBEB] flex items-center justify-center space-x-4 text-xs font-medium text-[#1C1C1C]">
                <span className="w-8 h-8 flex items-center justify-center border-b-2 border-[#1C1C1C]">1</span>
                <span className="w-8 h-8 flex items-center justify-center text-[#767676] hover:text-[#1C1C1C] cursor-pointer">2</span>
                <span className="w-8 h-8 flex items-center justify-center text-[#767676] hover:text-[#1C1C1C] cursor-pointer">3</span>
                <span className="text-[#1C1C1C]">...</span>
                <span className="w-8 h-8 flex items-center justify-center text-[#767676] hover:text-[#1C1C1C] cursor-pointer">5</span>
                <span className="text-[#767676] hover:text-[#1C1C1C] cursor-pointer">›</span>
              </div>
            </main>
          </div>
        </div>
      </section>

      {/* Mobile Filters Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-start bg-black/60 lg:hidden">
          <div className="w-80 bg-white h-full p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <span className="text-xs uppercase tracking-widest font-semibold">Filters</span>
              <button onClick={() => setMobileFilterOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="flex items-center space-x-1.5 text-xs uppercase tracking-wider font-semibold text-[#1C1C1C] pb-2 border-b border-zinc-200 w-full"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All Filters</span>
              </button>
            )}

            <div className="space-y-5 text-xs">
              <div className="space-y-2 border-b border-[#EBEBEB] pb-4">
                <span className="font-semibold uppercase tracking-wider block">Collection</span>
                {COLLECTION_OPTIONS.map((col) => (
                  <label key={col.value} className="flex items-center space-x-2.5 cursor-pointer py-0.5">
                    <input
                      type="checkbox"
                      checked={selectedCollections.includes(col.value)}
                      onChange={() =>
                        setSelectedCollections((prev) => toggleFilterValue(prev, col.value))
                      }
                      className="w-3.5 h-3.5 accent-[#1C1C1C]"
                    />
                    <span>{col.label}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-2 border-b border-[#EBEBEB] pb-4">
                <span className="font-semibold uppercase tracking-wider block">Rug Material</span>
                {MATERIAL_OPTIONS.map((mat) => (
                  <label key={mat} className="flex items-center space-x-2.5 cursor-pointer py-0.5">
                    <input
                      type="checkbox"
                      checked={selectedMaterials.includes(mat)}
                      onChange={() =>
                        setSelectedMaterials((prev) => toggleFilterValue(prev, mat))
                      }
                      className="w-3.5 h-3.5 accent-[#1C1C1C]"
                    />
                    <span>{mat}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-2 border-b border-[#EBEBEB] pb-4">
                <span className="font-semibold uppercase tracking-wider block">Colors</span>
                {COLOR_OPTIONS.map((col) => (
                  <label key={col} className="flex items-center space-x-2.5 cursor-pointer py-0.5">
                    <input
                      type="checkbox"
                      checked={selectedColors.includes(col)}
                      onChange={() =>
                        setSelectedColors((prev) => toggleFilterValue(prev, col))
                      }
                      className="w-3.5 h-3.5 accent-[#1C1C1C]"
                    />
                    <span>{col}</span>
                  </label>
                ))}
              </div>

              <div className="space-y-2 pb-2">
                <span className="font-semibold uppercase tracking-wider block">Weaving Type</span>
                {WEAVE_OPTIONS.map((w) => (
                  <label key={w} className="flex items-center space-x-2.5 cursor-pointer py-0.5">
                    <input
                      type="checkbox"
                      checked={selectedWeaves.includes(w)}
                      onChange={() =>
                        setSelectedWeaves((prev) => toggleFilterValue(prev, w))
                      }
                      className="w-3.5 h-3.5 accent-[#1C1C1C]"
                    />
                    <span>{w}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-2.5 bg-[#1C1C1C] text-white text-xs uppercase tracking-wider font-semibold"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-20 text-center text-xs uppercase tracking-widest">Loading...</div>}>
      <ShopContent />
    </Suspense>
  );
}

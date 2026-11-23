"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Grid, List } from "lucide-react";
import { motion } from "framer-motion";
import type { Category } from "@/types";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { cn } from "@/lib/utils";

type FilterOption = "all" | Category;
type SortOption = "name-asc" | "name-desc";
type ViewMode = "list" | "grid";

type ExploreItem = {
    id: string;
    name: string;
    category: Category;
    slug: string;
    description?: string;
    image?: string;
};

type ExploreResponse = {
    items: ExploreItem[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
};

const categoryLabels: Record<Category, string> = {
    banten: "Banten",
    komponen: "Komponen",
    bahan: "Bahan",
};

const categoryColors: Record<Category, string> = {
    banten: "bg-[#D9F6B1]",
    komponen: "bg-[#B8E6F9]",
    bahan: "bg-[#FFE4B5]",
};

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#".split("");

export default function ExplorePage() {
    const [selectedCategories, setSelectedCategories] = useState<
        FilterOption[]
    >(["all"]);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState<SortOption>("name-asc");
    const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [items, setItems] = useState<ExploreItem[]>([]);
    const [pagination, setPagination] = useState<
        ExploreResponse["pagination"] | null
    >(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [viewMode, setViewMode] = useState<ViewMode>("list");

    const limit = 60;

    useEffect(() => {
        const controller = new AbortController();
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const params = new URLSearchParams();
                if (!selectedCategories.includes("all")) {
                    params.set("category", selectedCategories.join(","));
                }
                if (searchQuery.trim()) {
                    params.set("search", searchQuery.trim());
                }
                if (selectedLetter) {
                    params.set("letter", selectedLetter);
                }
                params.set("sort", sortBy);
                params.set("page", page.toString());
                params.set("limit", limit.toString());

                const res = await fetch(`/api/explore?${params.toString()}`, {
                    signal: controller.signal,
                });
                if (!res.ok) throw new Error("Gagal memuat data");
                const data: ExploreResponse = await res.json();
                setItems(data.items);
                setPagination(data.pagination);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") return;
                setError("Terjadi kesalahan saat memuat data.");
                setItems([]);
                setPagination(null);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        return () => controller.abort();
    }, [selectedCategories, searchQuery, sortBy, selectedLetter, page]);

    const toggleCategory = (cat: FilterOption) => {
        setPage(1);
        if (cat === "all") {
            setSelectedCategories(["all"]);
        } else {
            setSelectedCategories((prev) => {
                const filtered = prev.filter((c) => c !== "all");
                if (filtered.includes(cat)) {
                    const result = filtered.filter((c) => c !== cat);
                    return result.length === 0 ? ["all"] : result;
                }
                return [...filtered, cat];
            });
        }
    };

    // Helper untuk mengabaikan awalan "Banten" dan "Sesayut" saat pengelompokan huruf & pengurutan
    const getSortableName = (item: ExploreItem) => {
        let trimmed = item.name.trim();
        if (item.category === "banten") {
            // Hapus awalan "Banten", "Sesayut", atau kombinasi "Banten Sesayut"
            trimmed = trimmed
                .replace(/^banten\s+sesayut\s+/i, "")
                .replace(/^banten\s+/i, "")
                .replace(/^sesayut\s+/i, "");
            return trimmed || item.name.trim();
        }
        return trimmed;
    };

    const groupedItems = useMemo(() => {
        const groups: Record<string, ExploreItem[]> = {};
        for (const item of items) {
            const sortableName = getSortableName(item);
            const firstChar = sortableName.charAt(0).toUpperCase();
            const letter = /[A-Z]/.test(firstChar) ? firstChar : "#";
            if (!groups[letter]) groups[letter] = [];
            groups[letter].push(item);
        }
        return groups;
    }, [items]);

    const sortedLetters = useMemo(() => {
        const keys = Object.keys(groupedItems);
        return keys.sort((a, b) => {
            if (a === "#") return sortBy === "name-asc" ? 1 : -1;
            if (b === "#") return sortBy === "name-asc" ? -1 : 1;
            return sortBy === "name-asc"
                ? a.localeCompare(b)
                : b.localeCompare(a);
        });
    }, [groupedItems, sortBy]);

    return (
        <div className="min-h-screen bg-[#FAFAF8]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-3 py-12 md:px-4">
                {/* Header */}
                <div className="mb-12 text-center">
                    <h1 className="mb-4 font-nanum-myeongjo text-4xl font-bold text-[#2C2C2D] md:text-5xl">
                        Jelajahi Katalog
                    </h1>
                    <p className="mx-auto max-w-2xl font-outfit text-base text-[#535353]">
                        Temukan berbagai informasi tentang Banten, Komponen, dan
                        Bahan dalam satu katalog terpadu.
                    </p>
                </div>

                {/* Filters & Search */}
                <div className="mb-8 space-y-4">
                    {/* Category Filters */}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-outfit text-sm font-medium text-[#535353]">
                            Kategori:
                        </span>
                        {(
                            [
                                "all",
                                "banten",
                                "komponen",
                                "bahan",
                            ] as FilterOption[]
                        ).map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => toggleCategory(cat)}
                                className={cn(
                                    "rounded-full px-4 py-2 font-outfit text-sm font-medium transition-colors",
                                    selectedCategories.includes(cat)
                                        ? "bg-[#2C2C2D] text-white"
                                        : "bg-white text-[#535353] hover:bg-[#F3F4EF]",
                                )}
                            >
                                {cat === "all"
                                    ? "Semua"
                                    : categoryLabels[cat as Category]}
                            </button>
                        ))}
                    </div>

                    {/* Search & Sort */}
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="relative flex-1 md:max-w-md">
                            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#535353]" />
                            <input
                                type="text"
                                placeholder="Cari berdasarkan nama..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full rounded-full border border-[#EAEAE6] bg-white py-2 pl-10 pr-4 font-outfit text-sm text-[#2C2C2D] placeholder:text-[#535353]/50 focus:border-[#D9F6B1] focus:outline-none focus:ring-2 focus:ring-[#D9F6B1]/20"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="font-outfit text-sm font-medium text-[#535353]">
                                Urutkan:
                            </span>
                            <select
                                value={sortBy}
                                onChange={(e) => {
                                    setSortBy(e.target.value as SortOption);
                                    setPage(1);
                                }}
                                className="rounded-full border border-[#EAEAE6] bg-white px-4 py-2 font-outfit text-sm text-[#2C2C2D] focus:border-[#D9F6B1] focus:outline-none focus:ring-2 focus:ring-[#D9F6B1]/20"
                            >
                                <option value="name-asc">Nama A–Z</option>
                                <option value="name-desc">Nama Z–A</option>
                            </select>
                        </div>
                    </div>

                    {/* Alphabetical Filter */}
                    <div className="flex flex-wrap items-center gap-1">
                        <span className="mr-2 font-outfit text-sm font-medium text-[#535353]">
                            Huruf:
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedLetter(null);
                                setPage(1);
                            }}
                            className={cn(
                                "flex h-8 w-8 items-center justify-center rounded-md font-outfit text-sm font-medium transition-colors",
                                selectedLetter === null
                                    ? "bg-[#2C2C2D] text-white"
                                    : "bg-white text-[#535353] hover:bg-[#F3F4EF]",
                            )}
                        >
                            All
                        </button>
                        {LETTERS.map((letter) => (
                            <button
                                key={letter}
                                type="button"
                                onClick={() => {
                                    setSelectedLetter(letter);
                                    setPage(1);
                                }}
                                className={cn(
                                    "flex h-8 w-8 items-center justify-center rounded-md font-outfit text-sm font-medium transition-colors",
                                    selectedLetter === letter
                                        ? "bg-[#2C2C2D] text-white"
                                        : "bg-white text-[#535353] hover:bg-[#F3F4EF]",
                                )}
                            >
                                {letter}
                            </button>
                        ))}
                    </div>

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-2">
                        <span className="font-outfit text-sm font-medium text-[#535353]">
                            Tampilan:
                        </span>
                        <div className="flex rounded-full bg-white p-1 shadow-sm">
                            <button
                                type="button"
                                onClick={() => setViewMode("list")}
                                className={cn(
                                    "flex items-center gap-2 rounded-full px-4 py-2 font-outfit text-sm font-medium transition-all",
                                    viewMode === "list"
                                        ? "bg-[#2C2C2D] text-white shadow-md"
                                        : "text-[#535353] hover:text-[#2C2C2D]",
                                )}
                            >
                                <List className="h-4 w-4" />
                                Daftar
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("grid")}
                                className={cn(
                                    "flex items-center gap-2 rounded-full px-4 py-2 font-outfit text-sm font-medium transition-all",
                                    viewMode === "grid"
                                        ? "bg-[#2C2C2D] text-white shadow-md"
                                        : "text-[#535353] hover:text-[#2C2C2D]",
                                )}
                            >
                                <Grid className="h-4 w-4" />
                                Grid
                            </button>
                        </div>
                    </div>
                </div>

                {/* Results count */}
                <p className="mb-6 font-outfit text-sm text-[#535353]">
                    {loading
                        ? "Memuat..."
                        : `Menampilkan ${pagination?.total ?? 0} hasil`}
                </p>

                {/* Error State */}
                {error && (
                    <div className="py-20 text-center">
                        <p className="font-outfit text-base text-red-500">
                            {error}
                        </p>
                    </div>
                )}

                {/* Loading State */}
                {loading && !error && (
                    <div className="py-20 text-center">
                        <p className="font-outfit text-base text-[#535353]">
                            Memuat data...
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && items.length === 0 && (
                    <div className="py-20 text-center">
                        <p className="font-outfit text-base text-[#535353]">
                            Tidak ada hasil ditemukan.
                        </p>
                    </div>
                )}

                {/* Alphabetical Directory or Grid View */}
                {!loading &&
                    !error &&
                    items.length > 0 &&
                    viewMode === "list" && (
                        <motion.div
                            className="space-y-10"
                            initial="hidden"
                            animate="visible"
                            variants={{
                                visible: {
                                    transition: { staggerChildren: 0.05 },
                                },
                            }}
                        >
                            {sortedLetters.map((letter) => (
                                <motion.section
                                    key={letter}
                                    variants={{
                                        hidden: { opacity: 0, y: 10 },
                                        visible: { opacity: 1, y: 0 },
                                    }}
                                >
                                    <h2 className="mb-4 border-b border-[#EAEAE6] pb-2 font-nanum-myeongjo text-3xl font-bold text-[#2C2C2D]">
                                        {letter}
                                    </h2>
                                    <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                                        {groupedItems[letter].map((item) => (
                                            <li
                                                key={`${item.category}-${item.id}`}
                                                className="flex items-start gap-3"
                                            >
                                                <span
                                                    className={cn(
                                                        "mt-1 shrink-0 rounded-full px-2 py-0.5 font-outfit text-[10px] font-medium uppercase tracking-wide text-[#2C2C2D]",
                                                        categoryColors[
                                                            item.category
                                                        ],
                                                    )}
                                                >
                                                    {
                                                        categoryLabels[
                                                            item.category
                                                        ]
                                                    }
                                                </span>
                                                <Link
                                                    href={`/${item.category}/${item.slug}`}
                                                    className="font-outfit text-base text-[#2C2C2D] hover:underline hover:underline-offset-4"
                                                >
                                                    {item.name}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </motion.section>
                            ))}
                        </motion.div>
                    )}

                {!loading &&
                    !error &&
                    items.length > 0 &&
                    viewMode === "grid" && (
                        <motion.div
                            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
                            initial="hidden"
                            animate="visible"
                            variants={{
                                visible: {
                                    transition: { staggerChildren: 0.05 },
                                },
                            }}
                        >
                            {items.map((item) => (
                                <motion.div
                                    key={`${item.category}-${item.id}`}
                                    variants={{
                                        hidden: { opacity: 0, y: 10 },
                                        visible: { opacity: 1, y: 0 },
                                    }}
                                >
                                    <Link
                                        href={`/${item.category}/${item.slug}`}
                                        className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAEAE6] bg-white transition-all hover:border-[#2C2C2D]/30 hover:shadow-lg"
                                    >
                                        <div className="relative aspect-4/3 w-full overflow-hidden bg-[#F3F4EF]">
                                            {item.image ? (
                                                <Image
                                                    src={item.image}
                                                    alt={item.name}
                                                    fill
                                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center font-outfit text-sm text-[#535353]/50">
                                                    No Image
                                                </div>
                                            )}
                                            <span
                                                className={cn(
                                                    "absolute left-3 top-3 rounded-full px-3 py-1 font-outfit text-xs font-medium uppercase tracking-wide text-[#2C2C2D] shadow-sm",
                                                    categoryColors[
                                                        item.category
                                                    ],
                                                )}
                                            >
                                                {categoryLabels[item.category]}
                                            </span>
                                        </div>
                                        <div className="flex flex-1 flex-col p-5">
                                            <h3 className="mb-2 font-nanum-myeongjo text-xl font-bold text-[#2C2C2D] group-hover:text-black">
                                                {item.name}
                                            </h3>
                                            {item.description && (
                                                <p className="line-clamp-2 font-outfit text-sm text-[#535353]">
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}

                {/* Pagination */}
                {pagination &&
                    pagination.totalPages > 1 &&
                    !loading &&
                    !error && (
                        <div className="mt-12 flex items-center justify-center gap-4">
                            <button
                                type="button"
                                onClick={() =>
                                    setPage((p) => Math.max(1, p - 1))
                                }
                                disabled={!pagination.hasPrev}
                                className="rounded-full bg-white px-4 py-2 font-outfit text-sm font-medium text-[#535353] transition-colors hover:bg-[#F3F4EF] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Sebelumnya
                            </button>
                            <span className="font-outfit text-sm text-[#535353]">
                                Halaman {pagination.page} dari{" "}
                                {pagination.totalPages}
                            </span>
                            <button
                                type="button"
                                onClick={() => setPage((p) => p + 1)}
                                disabled={!pagination.hasNext}
                                className="rounded-full bg-white px-4 py-2 font-outfit text-sm font-medium text-[#535353] transition-colors hover:bg-[#F3F4EF] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Selanjutnya
                            </button>
                        </div>
                    )}
            </main>

            <Footer />
        </div>
    );
}

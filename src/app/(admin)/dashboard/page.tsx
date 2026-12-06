"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
    Calendar,
    Plus,
    Search,
    ArrowUpDown,
    Edit2,
    Trash2,
    Image as ImageIcon,
    X,
    Download,
} from "lucide-react";
import {
    buildCsvContent,
    downloadCsv,
    ENTITY_SUMMARY_CSV_HEADERS,
    ExportEntity,
    ExportRelation,
    formatEntitySummaryRows,
} from "@/lib/csvExport";

type EntityType = "bahan" | "komponen" | "banten";

interface Entity {
    id: string;
    name: string;
    normalized_name?: string | null;
    type: EntityType;
    description?: string;
    image_url?: string;
    created_at?: string;
    updated_at?: string;
}

const ITEMS_PER_PAGE = 8;

const TYPE_LABELS: Record<EntityType, string> = {
    bahan: "Bahan",
    komponen: "Komponen",
    banten: "Banten",
};

const TYPE_COLORS: Record<EntityType, string> = {
    bahan: "bg-green-100 text-green-800",
    komponen: "bg-blue-100 text-blue-800",
    banten: "bg-purple-100 text-purple-800",
};

/**
 * MainDashboard Component
 * Refactored according to Clean Code Guidelines (docs/cleancode.md)
 */
export default function MainDashboard() {
    const router = useRouter();
    const supabase = createClient();

    // --- State Management ---
    const [entities, setEntities] = useState<Entity[]>([]);
    const [loading, setLoading] = useState(true);

    // Filter & Pagination
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [sortBy, setSortBy] = useState<"created_at" | "name" | "type">(
        "created_at",
    );
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

    // Form & Modal
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editItem, setEditItem] = useState<Entity | null>(null);
    const [formData, setFormData] = useState({
        name: "",
        type: "banten" as EntityType,
        description: "",
    });
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    // --- Effects ---
    useEffect(() => {
        fetchEntities();
    }, []);

    // --- Actions ---
    const fetchEntities = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from("banten_entities")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) throw error;
            if (data) setEntities(data);
        } catch (err) {
            console.error("Error fetching entities:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("File harus berupa gambar");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            alert("Ukuran file maksimal 5MB");
            return;
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const uploadImage = async (file: File) => {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
            .from("banten-images")
            .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
            .from("banten-images")
            .getPublicUrl(fileName);
        return data.publicUrl;
    };

    const resetForm = () => {
        setFormData({ name: "", type: "banten", description: "" });
        setImageFile(null);
        setImagePreview(null);
        setEditItem(null);
    };

    const handleOpenModal = (item?: Entity) => {
        if (item) {
            setEditItem(item);
            setFormData({
                name: item.name,
                type: item.type,
                description: item.description || "",
            });
            setImagePreview(item.image_url || null);
        } else {
            resetForm();
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name.trim()) return;

        try {
            setIsSubmitting(true);
            let imageUrl = editItem?.image_url || null;

            if (imageFile) {
                imageUrl = await uploadImage(imageFile);
            }

            const payload = {
                ...formData,
                image_url: imageUrl,
            };

            const { error } = editItem
                ? await supabase
                      .from("banten_entities")
                      .update(payload)
                      .eq("id", editItem.id)
                : await supabase.from("banten_entities").insert(payload);

            if (error) throw error;

            setIsModalOpen(false);
            resetForm();
            fetchEntities();
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Hapus item ini?")) return;
        try {
            const { error } = await supabase
                .from("banten_entities")
                .delete()
                .eq("id", id);
            if (error) throw error;
            fetchEntities();
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        }
    };

    const fetchAllRelations = async (): Promise<ExportRelation[]> => {
        const pageSize = 1000;
        const allRows: ExportRelation[] = [];
        let from = 0;

        while (true) {
            const { data, error } = await supabase
                .from("banten_relations")
                .select("parent_id, child_id, notes")
                .range(from, from + pageSize - 1);

            if (error) throw error;
            if (!data || data.length === 0) break;

            allRows.push(...(data as ExportRelation[]));
            if (data.length < pageSize) break;
            from += pageSize;
        }

        return allRows;
    };

    const handleExportCsv = async () => {
        if (filteredAndSortedEntities.length === 0) {
            alert("Tidak ada data untuk di-export.");
            return;
        }

        try {
            setIsExporting(true);
            const relations = await fetchAllRelations();
            const rows = formatEntitySummaryRows(
                filteredAndSortedEntities as ExportEntity[],
                entities as ExportEntity[],
                relations,
            );
            const csv = buildCsvContent(ENTITY_SUMMARY_CSV_HEADERS, rows);
            const dateStamp = new Date().toISOString().slice(0, 10);
            downloadCsv(`bantenpedia-data-${dateStamp}.csv`, csv);
        } catch (err: any) {
            console.error("Error exporting CSV:", err);
            alert(`Gagal mengexport CSV: ${err.message}`);
        } finally {
            setIsExporting(false);
        }
    };

    // --- Computed Props ---
    const filteredAndSortedEntities = useMemo(() => {
        return entities
            .filter((item) => {
                const searchLower = searchTerm.toLowerCase();
                return (
                    item.name.toLowerCase().includes(searchLower) ||
                    item.description?.toLowerCase().includes(searchLower)
                );
            })
            .sort((a, b) => {
                let comparison = 0;
                if (sortBy === "name") {
                    comparison = a.name.localeCompare(b.name);
                } else if (sortBy === "type") {
                    comparison = a.type.localeCompare(b.type);
                } else if (sortBy === "created_at") {
                    comparison =
                        new Date(a.created_at || 0).getTime() -
                        new Date(b.created_at || 0).getTime();
                }
                return sortOrder === "asc" ? comparison : -comparison;
            });
    }, [entities, searchTerm, sortBy, sortOrder]);

    const { currentItems, totalPages } = useMemo(() => {
        const total = Math.ceil(
            filteredAndSortedEntities.length / ITEMS_PER_PAGE,
        );
        const items = filteredAndSortedEntities.slice(
            (currentPage - 1) * ITEMS_PER_PAGE,
            currentPage * ITEMS_PER_PAGE,
        );
        return { currentItems: items, totalPages: total };
    }, [filteredAndSortedEntities, currentPage]);

    const formatDate = (dateString?: string) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    // --- Rendering Helpers ---
    const renderPagination = () => {
        if (totalPages <= 1) return null;
        return (
            <div className="flex justify-center items-center gap-4 mt-12">
                <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 border border-[#EAEAE6] rounded-xl text-sm font-outfit disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#FAFAF8]"
                >
                    Prev
                </button>
                <span className="text-sm font-outfit text-[#535353]">
                    Halaman{" "}
                    <span className="font-bold text-[#2C2C2D]">
                        {currentPage}
                    </span>{" "}
                    dari {totalPages}
                </span>
                <button
                    onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 border border-[#EAEAE6] rounded-xl text-sm font-outfit disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#FAFAF8]"
                >
                    Next
                </button>
            </div>
        );
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Page Title & Add Button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-nanum-myeongjo font-bold text-[#2C2C2D]">
                        Main Item Dashboard
                    </h1>
                    <p className="font-outfit text-sm text-[#535353] mt-1">
                        Kelola data Banten, Komponen, dan Bahan dasar
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        onClick={handleExportCsv}
                        disabled={loading || isExporting || filteredAndSortedEntities.length === 0}
                        className="flex items-center gap-2 bg-white border border-[#EAEAE6] text-[#2C2C2D] px-4 py-2.5 rounded-xl text-sm font-outfit font-medium hover:bg-[#FAFAF8] transition shadow-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Download className="w-4 h-4" />
                        {isExporting ? "Mengexport..." : "Export CSV"}
                    </button>
                    <button
                        onClick={() => handleOpenModal()}
                        className="flex items-center gap-2 bg-[#2C2C2D] text-white px-5 py-2.5 rounded-xl text-sm font-outfit font-medium hover:bg-[#535353] transition shadow-sm whitespace-nowrap"
                    >
                        <Plus className="w-4 h-4" />
                        Tambah Item Baru
                    </button>
                </div>
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#535353]" />
                    <input
                        type="text"
                        placeholder="Cari item berdasarkan nama atau deskripsi..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="w-full pl-10 pr-4 py-2.5 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D]"
                    />
                </div>

                <div className="flex gap-2">
                    <select
                        value={sortBy}
                        onChange={(e) => {
                            setSortBy(e.target.value as any);
                            setCurrentPage(1);
                        }}
                        className="px-4 py-2.5 border border-[#EAEAE6] rounded-xl font-outfit text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2C2C2D]"
                    >
                        <option value="created_at">Tanggal Ditambahkan</option>
                        <option value="name">Nama (A-Z)</option>
                        <option value="type">Tipe Entitas</option>
                    </select>

                    <button
                        onClick={() => {
                            setSortOrder((p) => (p === "asc" ? "desc" : "asc"));
                            setCurrentPage(1);
                        }}
                        className="p-2.5 border border-[#EAEAE6] rounded-xl bg-white hover:bg-[#FAFAF8] transition text-[#2C2C2D]"
                        title="Ubah Urutan"
                    >
                        <ArrowUpDown className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Item Grid */}
            {loading ? (
                <div className="text-center py-20 font-outfit text-[#535353]">
                    Memuat data...
                </div>
            ) : currentItems.length > 0 ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {currentItems.map((item) => (
                            <div
                                key={item.id}
                                className="group bg-white border border-[#EAEAE6] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer flex flex-col"
                                onClick={() =>
                                    router.push(`/detail/${item.id}`)
                                }
                            >
                                {/* Card Thumbnail */}
                                <div className="relative aspect-video bg-[#FAFAF8] overflow-hidden">
                                    {item.image_url ? (
                                        <img
                                            src={item.image_url}
                                            alt={item.name}
                                            className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-xs text-[#999] font-outfit">
                                            <ImageIcon className="w-8 h-8 mb-2 opacity-20" />
                                            Tanpa Gambar
                                        </div>
                                    )}
                                    <div
                                        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${TYPE_COLORS[item.type]}`}
                                    >
                                        {TYPE_LABELS[item.type]}
                                    </div>
                                </div>

                                {/* Card Content */}
                                <div className="p-4 flex-1 flex flex-col">
                                    <div className="flex items-center gap-1.5 text-[10px] text-[#999] font-outfit mb-2">
                                        <Calendar className="w-3 h-3" />
                                        {formatDate(item.created_at)}
                                    </div>
                                    <h3 className="font-outfit font-bold text-[#2C2C2D] text-lg mb-1 group-hover:text-indigo-600 transition line-clamp-1">
                                        {item.name}
                                    </h3>
                                    <p className="text-sm text-[#535353] font-outfit mb-4 line-clamp-2 flex-1">
                                        {item.description ||
                                            "Tidak ada deskripsi."}
                                    </p>

                                    {/* Card Actions */}
                                    <div
                                        className="flex gap-2 pt-3 border-t border-[#F5F5F0]"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            onClick={() =>
                                                handleOpenModal(item)
                                            }
                                            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-outfit font-medium bg-[#FAFAF8] border border-[#EAEAE6] text-[#2C2C2D] hover:bg-[#EAEAE6] transition"
                                        >
                                            <Edit2 className="w-3 h-3" /> Edit
                                        </button>
                                        <button
                                            onClick={() =>
                                                handleDelete(item.id)
                                            }
                                            className="flex items-center justify-center p-2 rounded-lg text-red-600 bg-red-50 border border-red-100 hover:bg-red-100 transition"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {renderPagination()}
                </>
            ) : (
                <div className="text-center py-20 border-2 border-dashed border-[#EAEAE6] rounded-3xl">
                    <p className="font-outfit text-[#535353]">
                        Tidak ada item yang ditemukan.
                    </p>
                </div>
            )}

            {/* Modal Popup */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#EAEAE6] shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-nanum-myeongjo font-bold text-[#2C2C2D]">
                                {editItem ? "Edit Item" : "Tambah Item Baru"}
                            </h2>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 hover:bg-[#FAFAF8] rounded-full transition"
                            >
                                <X className="w-5 h-5 text-[#999]" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#999] mb-1.5 ml-1">
                                    Nama Item
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            name: e.target.value,
                                        })
                                    }
                                    className="w-full px-4 py-3 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D]"
                                    placeholder="Contoh: Banten Sodan, Tamas, Janur"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#999] mb-1.5 ml-1">
                                    Tipe Entitas
                                </label>
                                <select
                                    value={formData.type}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            type: e.target.value as any,
                                        })
                                    }
                                    className="w-full px-4 py-3 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] bg-white"
                                >
                                    <option value="banten">
                                        Banten (Sarana Utuh)
                                    </option>
                                    <option value="komponen">
                                        Komponen (Wadah Dasar)
                                    </option>
                                    <option value="bahan">
                                        Bahan (Material Dasar)
                                    </option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#999] mb-1.5 ml-1">
                                    Gambar
                                </label>
                                <div className="border-2 border-dashed border-[#EAEAE6] rounded-xl p-4 group hover:border-[#2C2C2D] transition cursor-pointer">
                                    {imagePreview ? (
                                        <div className="relative">
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                className="w-full h-48 object-cover rounded-lg"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setImageFile(null);
                                                    setImagePreview(null);
                                                }}
                                                className="absolute top-2 right-2 bg-white/90 text-red-500 rounded-full p-1.5 shadow-sm hover:bg-white transition"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="cursor-pointer flex flex-col items-center justify-center text-center py-4">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />
                                            <ImageIcon className="w-10 h-10 text-[#EAEAE6] mb-2 group-hover:text-[#2C2C2D] transition" />
                                            <p className="font-outfit text-sm text-[#535353]">
                                                Klik untuk pilih gambar
                                            </p>
                                            <p className="font-outfit text-[10px] text-[#999] mt-1">
                                                PNG, JPG up to 5MB
                                            </p>
                                        </label>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#999] mb-1.5 ml-1">
                                    Deskripsi
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            description: e.target.value,
                                        })
                                    }
                                    rows={3}
                                    className="w-full px-4 py-3 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] resize-none"
                                    placeholder="Penjelasan singkat mengenai item ini..."
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-6 py-3 rounded-xl font-outfit text-sm text-[#535353] hover:bg-[#FAFAF8] transition"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-8 py-3 bg-[#2C2C2D] text-white rounded-xl font-outfit text-sm font-medium hover:bg-[#535353] transition disabled:opacity-50 shadow-md"
                                >
                                    {isSubmitting
                                        ? "Menyimpan..."
                                        : "Simpan Perubahan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

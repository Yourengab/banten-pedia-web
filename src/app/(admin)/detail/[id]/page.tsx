"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Search, X, PlusCircle, ArrowUpRight, ArrowLeft } from "lucide-react";

type EntityType = "bahan" | "komponen" | "banten";

interface Entity {
    id: string;
    name: string;
    type: EntityType;
    description?: string;
    image_url?: string;
}

interface Relation {
    id: string;
    parent_id: string;
    child_id: string;
    child: Entity;
    parent?: Entity;
}

export default function DetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [item, setItem] = useState<Entity | null>(null);
    const [relations, setRelations] = useState<Relation[]>([]); // children (penyusun)
    const [usedIn, setUsedIn] = useState<Relation[]>([]); // parents (digunakan pada)
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<Entity[]>([]);
    const [showSearchResults, setShowSearchResults] = useState(false);
    const [addingRelation, setAddingRelation] = useState(false);
    const supabase = createClient();

    useEffect(() => {
        fetchDetail();
    }, [id]);

    const fetchDetail = async () => {
        const { data: entity } = await supabase
            .from("banten_entities")
            .select("*")
            .eq("id", id)
            .single();
        if (entity) {
            setItem(entity);
            fetchRelations();
            fetchUsedIn();
        }
    };

    const fetchRelations = async () => {
        if (!id) return;
        const { data: rels } = await supabase
            .from("banten_relations")
            .select(
                "id, parent_id, child_id, child:banten_entities!child_id(*)",
            )
            .eq("parent_id", id);
        setRelations((rels || []) as unknown as Relation[]);
    };

    const fetchUsedIn = async () => {
        if (!id) return;
        const { data: rels } = await supabase
            .from("banten_relations")
            .select(
                "id, parent_id, child_id, parent:banten_entities!parent_id(*)",
            )
            .eq("child_id", id);
        setUsedIn((rels || []) as unknown as Relation[]);
    };

    const searchEntities = async (query: string) => {
        if (!query.trim()) {
            setSearchResults([]);
            setShowSearchResults(false);
            return;
        }
        const { data } = await supabase
            .from("banten_entities")
            .select("*")
            .ilike("name", `%${query}%`)
            .neq("id", id as string);
        setSearchResults(data || []);
        setShowSearchResults(true);
    };

    const addRelation = async (childId: string) => {
        setAddingRelation(true);
        const { error } = await supabase.from("banten_relations").insert({
            parent_id: id as string,
            child_id: childId,
        });
        if (error) {
            alert(`Error: ${error.message}`);
        } else {
            setSearchQuery("");
            setSearchResults([]);
            setShowSearchResults(false);
            fetchRelations();
            fetchUsedIn();
        }
        setAddingRelation(false);
    };

    const removeRelation = async (relationId: string) => {
        if (!confirm("Hapus relasi ini?")) return;
        await supabase.from("banten_relations").delete().eq("id", relationId);
        fetchRelations();
        fetchUsedIn();
    };

    if (!item)
        return (
            <div className="p-8 text-center font-outfit text-[#535353]">
                Loading...
            </div>
        );

    const typeLabels: Record<EntityType, string> = {
        bahan: "Bahan",
        komponen: "Komponen",
        banten: "Banten",
    };
    const typeColors: Record<EntityType, string> = {
        bahan: "bg-green-100 text-green-800",
        komponen: "bg-blue-100 text-blue-800",
        banten: "bg-purple-100 text-purple-800",
    };

    return (
        <div className="max-w-4xl mx-auto p-8 space-y-8">
            <button
                onClick={() => router.push("/dashboard")}
                className="flex items-center gap-2 text-[#535353] hover:text-[#2C2C2D] font-outfit text-sm mb-4"
            >
                <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
            </button>

            {/* Header Item */}
            <div className="bg-white border border-[#EAEAE6] rounded-2xl p-6 flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-48 h-64 md:h-48 shrink-0 bg-[#FAFAF8] rounded-xl overflow-hidden border border-[#EAEAE6]">
                    {item.image_url ? (
                        <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[#535353] font-outfit">
                            Tanpa Gambar
                        </div>
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                        <span
                            className={`text-xs font-outfit font-medium px-3 py-1 rounded-full ${typeColors[item.type]}`}
                        >
                            {typeLabels[item.type]}
                        </span>
                    </div>
                    <h1 className="text-2xl md:text-3xl font-nanum-myeongjo font-bold text-[#2C2C2D] mb-2 wrap-break-words">
                        {item.name}
                    </h1>
                    <p className="font-outfit text-[#535353] text-base md:text-lg wrap-break-words leading-relaxed">
                        {item.description || "Tidak ada deskripsi."}
                    </p>
                </div>
            </div>

            {/* ==================== SECTION 1: TERSUSUN DARI (Children) ==================== */}
            {(item.type === "banten" || item.type === "komponen") && (
                <div className="bg-white border border-[#EAEAE6] rounded-2xl p-6">
                    <h2 className="text-xl font-nanum-myeongjo font-bold text-[#2C2C2D] mb-6 flex items-center gap-2">
                        <span className="text-xs font-outfit font-medium px-2 py-1 rounded-full bg-green-100 text-green-800">
                            Tersusun Dari
                        </span>
                        Penyusun {typeLabels[item.type]}
                    </h2>

                    {/* Search & Add Relation */}
                    <div className="mb-6">
                        <label className="block text-sm font-outfit font-medium text-[#535353] mb-2">
                            Cari entitas untuk ditambahkan sebagai penyusun
                        </label>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#535353] w-5 h-5" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    searchEntities(e.target.value);
                                }}
                                onFocus={() => searchEntities(searchQuery)}
                                className="w-full pl-12 pr-4 py-3 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D]"
                                placeholder="Ketik nama Bahan, Komponen, atau Banten..."
                            />
                        </div>

                        {showSearchResults && searchResults.length > 0 && (
                            <div className="mt-2 bg-white border border-[#EAEAE6] rounded-xl shadow-lg max-h-60 overflow-auto z-10">
                                {searchResults.map((entity) => (
                                    <button
                                        key={entity.id}
                                        onClick={() => addRelation(entity.id)}
                                        disabled={addingRelation}
                                        className="w-full text-left px-4 py-3 hover:bg-[#FAFAF8] border-b border-[#EAEAE6] last:border-0 flex items-center justify-between transition"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`text-xs font-outfit font-medium px-2 py-1 rounded-full ${typeColors[entity.type]}`}
                                            >
                                                {typeLabels[entity.type]}
                                            </span>
                                            <span className="font-outfit text-[#2C2C2D]">
                                                {entity.name}
                                            </span>
                                        </div>
                                        <PlusCircle className="w-5 h-5 text-[#2C2C2D]" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Daftar Relasi Tersimpan (Children) */}
                    <div>
                        <h3 className="font-outfit font-semibold text-[#2C2C2D] mb-4 flex items-center justify-between">
                            Daftar Penyusun ({relations.length})
                        </h3>
                        {relations.length === 0 ? (
                            <div className="text-center py-8 border border-dashed border-[#EAEAE6] rounded-xl">
                                <p className="font-outfit text-[#535353] text-sm">
                                    Belum ada penyusun.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {relations.map((rel) => (
                                    <div
                                        key={rel.id}
                                        className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-[#FAFAF8] border border-[#EAEAE6] rounded-xl gap-3"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span
                                                className={`shrink-0 text-xs font-outfit font-medium px-2 py-1 rounded-full ${typeColors[rel.child.type]}`}
                                            >
                                                {typeLabels[rel.child.type]}
                                            </span>
                                            <p className="font-outfit text-[#2C2C2D] truncate">
                                                {rel.child.name}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() =>
                                                removeRelation(rel.id)
                                            }
                                            className="text-red-500 hover:text-red-700 text-sm font-outfit font-medium px-3 py-1 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100 transition w-full sm:w-auto text-center"
                                        >
                                            Hapus
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ==================== SECTION 2: DAPAT MEMBUAT / DIGUNAKAN PADA (Parents) ==================== */}
            <div className="bg-white border border-[#EAEAE6] rounded-2xl p-6">
                <h2 className="text-xl font-nanum-myeongjo font-bold text-[#2C2C2D] mb-6 flex items-center gap-2">
                    <span className="text-xs font-outfit font-medium px-2 py-1 rounded-full bg-blue-100 text-blue-800">
                        Dapat Membuat
                    </span>
                    Digunakan Pada
                </h2>

                {usedIn.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-[#EAEAE6] rounded-xl">
                        <p className="font-outfit text-[#535353] text-sm">
                            Tidak digunakan pada entitas lain.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {usedIn.map((rel) => (
                            <div
                                key={rel.id}
                                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-[#FAFAF8] border border-[#EAEAE6] rounded-xl gap-3"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span
                                        className={`shrink-0 text-xs font-outfit font-medium px-2 py-1 rounded-full ${typeColors[rel.parent?.type || "banten"]}`}
                                    >
                                        {rel.parent
                                            ? typeLabels[rel.parent.type]
                                            : "Unknown"}
                                    </span>
                                    <p className="font-outfit text-[#2C2C2D] truncate">
                                        {rel.parent?.name || "Unknown"}
                                    </p>
                                </div>
                                <button
                                    onClick={() => removeRelation(rel.id)}
                                    className="text-red-500 hover:text-red-700 text-sm font-outfit font-medium px-3 py-1 border border-red-200 bg-red-50 rounded-lg hover:bg-red-100 transition w-full sm:w-auto text-center flex items-center justify-center gap-1"
                                >
                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                    Hapus Relasi
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

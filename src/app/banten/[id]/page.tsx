"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin, BookOpen } from "lucide-react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { RelatedItemCard } from "@/components/shared/RelatedItemCard";
import type { Banten, Komponen, Bahan } from "@/types";

type BantenDetailResponse = {
    banten: Banten;
    relasi: {
        komponen: Komponen[];
        bahan: Bahan[];
    };
};

export default function BantenDetailPage() {
    const params = useParams();
    const id = params.id as string;

    const [data, setData] = useState<BantenDetailResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`/api/banten/${id}`);
                if (!res.ok) {
                    if (res.status === 404) {
                        setError("Banten tidak ditemukan");
                    } else {
                        setError("Gagal memuat data banten");
                    }
                    return;
                }
                const json = await res.json();
                setData(json);
            } catch {
                setError("Terjadi kesalahan saat memuat data");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FAFAF8]">
                <Navbar />
                <main className="mx-auto max-w-7xl px-3 py-12 md:px-4">
                    <div className="py-20 text-center">
                        <p className="font-outfit text-base text-[#535353]">
                            Memuat data...
                        </p>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen bg-[#FAFAF8]">
                <Navbar />
                <main className="mx-auto max-w-7xl px-3 py-12 md:px-4">
                    <div className="py-20 text-center">
                        <p className="font-outfit text-base text-red-500">
                            {error || "Data tidak ditemukan"}
                        </p>
                        <Link
                            href="/explore"
                            className="mt-4 inline-block font-outfit text-sm text-[#2C2C2D] underline hover:text-black"
                        >
                            Kembali ke Ensiklopedia
                        </Link>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    const { banten, relasi } = data;

    return (
        <div className="min-h-screen bg-[#FAFAF8]">
            <Navbar />

            <main className="mx-auto max-w-7xl px-3 py-12 md:px-4">
                {/* Back Link */}
                <Link
                    href="/explore"
                    className="mb-8 inline-flex items-center gap-2 font-outfit text-sm text-[#535353] transition-colors hover:text-[#2C2C2D]"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Ensiklopedia
                </Link>

                {/* Main Content */}
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
                    {/* Image */}
                    <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-[#F3F4EF]">
                        {banten.image ? (
                            <Image
                                src={banten.image}
                                alt={banten.name}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center font-outfit text-sm text-[#535353]/50">
                                No Image
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex flex-col">
                        <span className="mb-3 inline-block w-fit rounded-full bg-[#D9F6B1] px-3 py-1 font-outfit text-xs font-medium uppercase tracking-wide text-[#2C2C2D]">
                            Banten
                        </span>
                        <h1 className="mb-4 font-nanum-myeongjo text-4xl font-bold text-[#2C2C2D] md:text-5xl">
                            {banten.name}
                        </h1>
                        <p className="mb-6 font-outfit text-base leading-relaxed text-[#535353]">
                            {banten.description}
                        </p>

                        {/* Metadata */}
                        <div className="space-y-3">
                            {banten.region && (
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-[#535353]" />
                                    <span className="font-outfit text-sm text-[#535353]">
                                        Wilayah: {banten.region}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Relations */}
                <div className="mt-16 space-y-12">
                    {/* Komponen Penyusun */}
                    {relasi.komponen.length > 0 && (
                        <section>
                            <div className="mb-6 flex items-center gap-2">
                                <BookOpen className="h-5 w-5 text-[#2C2C2D]" />
                                <h2 className="font-nanum-myeongjo text-2xl font-bold text-[#2C2C2D]">
                                    Komponen Penyusun
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {relasi.komponen.map((komponen) => (
                                    <RelatedItemCard
                                        key={komponen.id}
                                        id={komponen.id}
                                        name={komponen.name}
                                        description={komponen.description}
                                        image={komponen.image}
                                        category="komponen"
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Bahan yang Digunakan */}
                    {relasi.bahan.length > 0 && (
                        <section>
                            <div className="mb-6 flex items-center gap-2">
                                <BookOpen className="h-5 w-5 text-[#2C2C2D]" />
                                <h2 className="font-nanum-myeongjo text-2xl font-bold text-[#2C2C2D]">
                                    Bahan yang Digunakan
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {relasi.bahan.map((bahan) => (
                                    <RelatedItemCard
                                        key={bahan.id}
                                        id={bahan.id}
                                        name={bahan.name}
                                        description={bahan.description}
                                        image={bahan.image}
                                        category="bahan"
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Empty state if no relations */}
                    {relasi.komponen.length === 0 &&
                        relasi.bahan.length === 0 && (
                            <div className="rounded-xl border border-[#EAEAE6] bg-white p-8 text-center">
                                <p className="font-outfit text-sm text-[#535353]">
                                    Informasi relasi belum tersedia untuk banten
                                    ini.
                                </p>
                            </div>
                        )}
                </div>
            </main>

            <Footer />
        </div>
    );
}

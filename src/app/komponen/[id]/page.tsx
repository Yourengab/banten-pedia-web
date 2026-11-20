"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Box } from "lucide-react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { RelatedItemCard } from "@/components/shared/RelatedItemCard";
import type { Komponen, Bahan, Banten } from "@/types";

type KomponenDetailResponse = {
    komponen: Komponen;
    relasi: {
        bahan: Bahan[];
        banten: Banten[];
        komponenAnak?: Komponen[];
    };
};

export default function KomponenDetailPage() {
    const params = useParams();
    const id = params.id as string;

    const [data, setData] = useState<KomponenDetailResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetch(`/api/komponen/${id}`);
                if (!res.ok) {
                    if (res.status === 404) {
                        setError("Komponen tidak ditemukan");
                    } else {
                        setError("Gagal memuat data komponen");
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

    const { komponen, relasi } = data;

    return (
        <div className="min-h-screen bg-[#FAFAF8]">
            <Navbar>{/* Empty - Navbar is just a component */}</Navbar>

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
                        {komponen.image ? (
                            <Image
                                src={komponen.image}
                                alt={komponen.name}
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
                        <span className="mb-3 inline-block w-fit rounded-full bg-[#B8E6F9] px-3 py-1 font-outfit text-xs font-medium uppercase tracking-wide text-[#2C2C2D]">
                            Komponen
                        </span>
                        <h1 className="mb-4 font-nanum-myeongjo text-4xl font-bold text-[#2C2C2D] md:text-5xl">
                            {komponen.name}
                        </h1>
                        <p className="mb-6 font-outfit text-base leading-relaxed text-[#535353]">
                            {komponen.description}
                        </p>

                        {/* Function if available */}
                        <div className="space-y-3">
                            {komponen.usedIn.length > 0 && (
                                <div className="flex items-start gap-2">
                                    <Box className="mt-0.5 h-4 w-4 text-[#535353]" />
                                    <span className="font-outfit text-sm text-[#535353]">
                                        Digunakan dalam:{" "}
                                        {komponen.usedIn.join(", ")}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Relations */}
                <div className="mt-16 space-y-12">
                    {/* Bahan Penyusun */}
                    {relasi.bahan.length > 0 && (
                        <section>
                            <div className="mb-6 flex items-center gap-2">
                                <div className="h-5 w-5 rounded-full border border-[#2C2C2D]" />
                                <h2 className="font-nanum-myeongjo text-2xl font-bold text-[#2C2C2D]">
                                    Bahan Penyusun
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

                    {/* Banten yang Menggunakan */}
                    {relasi.banten.length > 0 && (
                        <section>
                            <div className="mb-6 flex items-center gap-2">
                                <div className="h-5 w-5 rounded-full border-2 border-[#2C2C2D]" />
                                <h2 className="font-nanum-myeongjo text-2xl font-bold text-[#2C2C2D]">
                                    Banten yang Menggunakan
                                </h2>
                            </div>
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {relasi.banten.map((banten) => (
                                    <RelatedItemCard
                                        key={banten.id}
                                        id={banten.id}
                                        name={banten.name}
                                        description={banten.description}
                                        image={banten.image}
                                        category="banten"
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Empty state if no relations */}
                    {relasi.bahan.length === 0 &&
                        relasi.banten.length === 0 && (
                            <div className="rounded-xl border border-[#EAEAE6] bg-white p-8 text-center">
                                <p className="font-outfit text-sm text-[#535353]">
                                    Informasi relasi belum tersedia untuk
                                    komponen ini.
                                </p>
                            </div>
                        )}
                </div>
            </main>

            <Footer />
        </div>
    );
}

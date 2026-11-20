"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CollectionCard } from "./CollectionCard";

const collections = [
    {
        title: "Bahan",
        category: "KOLEKSI",
        description:
            "Koleksi bahan yang digunakan dalam penyusunan berbagai Banten Bali.",
        image: "/images/home/explore-1.jpg",
        stat: "200+",
        href: "/explore",
    },
    {
        title: "Komponen",
        category: "KOLEKSI",
        description:
            "Koleksi komponen penyusun yang membentuk berbagai jenis Banten Bali.",
        image: "/images/home/explore-2.jpg",
        stat: "150+",
        href: "/explore",
    },
    {
        title: "Banten",
        category: "KOLEKSI",
        description:
            "Koleksi berbagai jenis Banten Bali beserta informasi dan wilayah asalnya.",
        image: "/images/home/explore-3.jpg",
        stat: "80+",
        href: "/explore",
    },
];

export function KnowledgeCollectionSection() {
    const [isVisible, setIsVisible] = useState(false);
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 },
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => observer.disconnect();
    }, []);

    return (
        <section
            ref={sectionRef}
            className="bg-white px-3 pt-24 pb-12 md:px-4 md:pb-16"
        >
            <motion.div
                className="mx-auto max-w-7xl"
                initial={{ opacity: 0, y: 40 }}
                animate={
                    isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }
                }
                transition={{ duration: 0.8 }}
            >
                {/* Header */}
                <div className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-8">
                    <div className="max-w-2xl">
                        <p className="mb-3 font-outfit text-[13px] font-medium uppercase tracking-[0.14em] text-[#535353]">
                            EKSPLOR
                        </p>
                        <h2 className="mb-4 font-nanum-myeongjo text-xl font-bold tracking-tight text-[#2C2C2D] md:text-3xl">
                            Koleksi Pengetahuan
                        </h2>
                        <p className="font-outfit text-base max-w-120 text-[#535353] leading-relaxed">
                            Dataset digital Banten Bali yang berisi informasi
                            banten, wilayah asal, komponen penyusun, proses
                            pembuatan komponen penyusun.
                        </p>
                    </div>
                    <div>
                        <Link
                            href="/banten"
                            className="inline-flex items-center justify-center rounded-full bg-[#D9F6B1] px-7 py-3 font-outfit text-sm font-medium text-[#2C2C2D] transition-colors hover:brightness-95"
                        >
                            Selengkapnya
                        </Link>
                    </div>
                </div>

                {/* Cards Grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {collections.map((item, index) => (
                        <motion.div
                            key={item.title}
                            initial={{ opacity: 0, y: 40 }}
                            animate={
                                isVisible
                                    ? { opacity: 1, y: 0 }
                                    : { opacity: 0, y: 40 }
                            }
                            transition={{
                                duration: 0.6,
                                delay: index * 0.15,
                            }}
                        >
                            <CollectionCard {...item} />
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </section>
    );
}

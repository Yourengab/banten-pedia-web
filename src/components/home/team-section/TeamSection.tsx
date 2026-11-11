"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const teamMembers = [
    { name: "Nama Anggota 1", role: "Peran dalam Proyek" },
    { name: "Nama Anggota 2", role: "Peran dalam Proyek" },
    { name: "Nama Anggota 3", role: "Peran dalam Proyek" },
    { name: "Nama Anggota 4", role: "Peran dalam Proyek" },
    { name: "Nama Anggota 5", role: "Peran dalam Proyek" },
];

export function TeamSection() {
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

    const [featured, ...rest] = teamMembers;

    return (
        <section ref={sectionRef} className="bg-[#FAFAF8] px-3 py-24 md:px-4">
            <div className="mx-auto max-w-7xl">
                <motion.div
                    className="mb-16 max-w-2xl"
                    initial={{ opacity: 0, y: 30 }}
                    animate={
                        isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }
                    }
                    transition={{ duration: 0.6 }}
                >
                    <p className="mb-3 font-outfit text-[13px] font-medium uppercase tracking-[0.14em] text-[#535353]">
                        Tim Pengembang
                    </p>
                    <h2 className="mb-4 font-nanum-myeongjo text-3xl font-bold text-[#2C2C2D] md:text-4xl">
                        Di Balik Layar
                    </h2>
                    <p className="font-outfit text-base leading-relaxed text-[#535353]">
                        Dikembangkan oleh 5 mahasiswa Teknik Informatika
                        Universitas Udayana yang berkolaborasi dalam
                        mendokumentasikan dan menghadirkan pengetahuan Banten
                        Bali secara digital.
                    </p>
                </motion.div>

                <div className="space-y-8">
                    {/* Featured Member - Full Width */}
                    <motion.article
                        className="group relative flex flex-col overflow-hidden rounded-4xl border border-[#EAEAE6] bg-white"
                        initial={{ opacity: 0, y: 30 }}
                        animate={
                            isVisible
                                ? { opacity: 1, y: 0 }
                                : { opacity: 0, y: 30 }
                        }
                        transition={{ duration: 0.6 }}
                    >
                        <div className="relative w-full aspect-video lg:aspect-21/8 overflow-hidden bg-[#F3F4EF]">
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#D9F6B1]/60 font-nanum-myeongjo text-3xl font-bold text-[#2C2C2D]">
                                    1
                                </div>
                            </div>
                            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/30 to-transparent opacity-70" />
                            <div className="absolute inset-x-0 bottom-0 p-8 md:p-10">
                                <div className="mb-3 inline-flex rounded-full bg-[#D9F6B1] px-4 py-1.5 font-outfit text-[12px] font-medium uppercase tracking-[0.08em] text-[#2C2C2D]">
                                    {featured.role}
                                </div>
                                <h3 className="font-nanum-myeongjo text-3xl md:text-4xl font-bold text-white">
                                    {featured.name}
                                </h3>
                            </div>
                        </div>
                    </motion.article>

                    {/* Remaining 4 Members - 2x2 Grid */}
                    <motion.div
                        className="grid grid-cols-1 gap-6 sm:grid-cols-2"
                        initial={{ opacity: 0, y: 30 }}
                        animate={
                            isVisible
                                ? { opacity: 1, y: 0 }
                                : { opacity: 0, y: 30 }
                        }
                        transition={{ duration: 0.6, delay: 0.15 }}
                    >
                        {rest.map((member, index) => (
                            <motion.article
                                key={member.name}
                                className="group relative flex flex-col overflow-hidden rounded-4xl border border-[#EAEAE6] bg-white"
                                initial={{ opacity: 0, y: 30 }}
                                animate={
                                    isVisible
                                        ? { opacity: 1, y: 0 }
                                        : { opacity: 0, y: 30 }
                                }
                                transition={{
                                    duration: 0.5,
                                    delay: index * 0.08,
                                }}
                            >
                                <div className="relative w-full aspect-4/3 overflow-hidden bg-[#F3F4EF]">
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#D9F6B1]/60 font-nanum-myeongjo text-2xl font-bold text-[#2C2C2D]">
                                            {index + 2}
                                        </div>
                                    </div>
                                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black/30 to-transparent opacity-70" />
                                    <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
                                        <div className="mb-2 inline-flex rounded-full bg-[#D9F6B1] px-3 py-1 font-outfit text-[11px] font-medium uppercase tracking-[0.08em] text-[#2C2C2D]">
                                            {member.role}
                                        </div>
                                        <h3 className="font-nanum-myeongjo text-2xl font-bold text-white">
                                            {member.name}
                                        </h3>
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    );
}

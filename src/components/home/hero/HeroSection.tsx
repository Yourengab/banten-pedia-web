"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function HeroSection() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.15,
                delayChildren: 0.2,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.6 },
        },
    };

    const highlightVariants = {
        hidden: { width: 0 },
        visible: {
            width: "100%",
            transition: { duration: 0.8, delay: 0.5 },
        },
    };

    return (
        <section className="flex flex-col items-center justify-center bg-white px-3 pt-24 pb-24 md:px-4 md:pb-16 overflow-hidden">
            <motion.div
                className="flex w-full max-w-190 flex-col items-center text-center"
                variants={containerVariants}
                initial="hidden"
                animate={isVisible ? "visible" : "hidden"}
            >
                {/* Flower Image */}
                <motion.div
                    className="mb-6 flex justify-center"
                    variants={itemVariants}
                >
                    <motion.div
                        animate={{ y: [0, -8, 0] }}
                        transition={{ duration: 3, repeat: Infinity }}
                    >
                        <Image
                            src="/images/home/flower.png"
                            alt="Bunga"
                            width={80}
                            height={80}
                            className="h-auto w-auto md:w-40 md:h-25"
                            priority
                        />
                    </motion.div>
                </motion.div>

                {/* Eyebrow */}
                <motion.p
                    className="mb-3 font-outfit text-[14px] font-medium tracking-[0.12em] text-[#535353] uppercase"
                    variants={itemVariants}
                >
                    ENSIKLOPEDIA BANTEN BALI
                </motion.p>

                {/* Main Heading */}
                <motion.h1
                    className="mb-4 font-nanum-myeongjo text-[32px] font-bold leading-tight tracking-[-0.02em] text-[#2C2C2D] md:text-[38px]"
                    variants={itemVariants}
                >
                    Mengenal Banten Bali{" "}
                    <span className="relative inline-block">
                        <span className="relative z-10">Lebih Dekat.</span>
                        <motion.span
                            className="absolute bottom-1 left-0 h-[40%] bg-[#D9F6B1] z-0"
                            variants={highlightVariants}
                        />
                    </span>
                </motion.h1>

                {/* Supporting Description */}
                <motion.p
                    className="mb-7 max-w-125 font-outfit text-[14px] leading-normal tracking-[-0.02em] text-[#535353]"
                    variants={itemVariants}
                >
                    Dataset digital Banten Bali yang berisi informasi banten,
                    wilayah asal, komponen penyusun, proses pembuatan komponen
                    penyusun.
                </motion.p>

                {/* Primary CTA */}
                <motion.div variants={itemVariants}>
                    <motion.button
                        className="rounded-full bg-[#D9F6B1] px-6 py-3 font-outfit text-[13px] font-medium text-[#2C2C2D] transition-all shadow-sm"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        Saya Ingin Tahu
                    </motion.button>
                </motion.div>
            </motion.div>
        </section>
    );
}

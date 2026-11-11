"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export function AboutSection() {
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
            className="bg-white px-3 pt-12 pb-24 md:px-4 md:pt-16"
        >
            {/* Header */}
            <motion.div
                className="mb-16 text-center"
                initial={{ opacity: 0, y: 30 }}
                animate={
                    isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }
                }
                transition={{ duration: 0.6 }}
            >
                <p className="mb-3 font-outfit text-[13px] font-medium uppercase tracking-[0.14em] text-[#535353]">
                    TENTANG
                </p>
                <h2 className="mb-4 font-nanum-myeongjo text-3xl font-bold text-[#2C2C2D] md:text-4xl">
                    Siapa & Kenapa
                </h2>
                <p className="mx-auto max-w-md font-outfit text-base text-[#535353]">
                    Memahami lebih dalam tentang BantenPedia dan tujuan kami
                    dalam melestarikan warisan budaya Bali.
                </p>
            </motion.div>

            {/* Three Column Layout */}
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-3 md:gap-12">
                {/* Left Column - Siapa */}
                <motion.div
                    className="flex flex-col justify-between"
                    initial={{ opacity: 0, x: -30 }}
                    animate={
                        isVisible
                            ? { opacity: 1, x: 0 }
                            : { opacity: 0, x: -30 }
                    }
                    transition={{ duration: 0.6, delay: 0.2 }}
                >
                    <div className="mb-8">
                        <h3 className="mb-4 font-nanum-myeongjo text-2xl font-bold text-[#2C2C2D]">
                            Siapa
                        </h3>
                        <p className="font-outfit text-base leading-relaxed text-[#535353]">
                            BantenPedia adalah platform digital yang
                            dikembangkan untuk mendokumentasikan dan
                            melestarikan pengetahuan tentang Banten Bali sebagai
                            warisan budaya yang tak ternilai.
                        </p>
                    </div>
                    <div className="relative aspect-4/3 overflow-hidden rounded-[36px]">
                        <Image
                            src="/images/home/about-2.jpg"
                            alt="Siapa - BantenPedia"
                            fill
                            className="object-cover"
                        />
                    </div>
                </motion.div>

                {/* Center Column - Main Image */}
                <motion.div
                    className="relative order-first h-100 overflow-hidden rounded-[40px] md:order-0 md:h-auto md:aspect-3/4"
                    initial={{ opacity: 0, y: 40 }}
                    animate={
                        isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }
                    }
                    transition={{ duration: 0.6, delay: 0.3 }}
                >
                    <Image
                        src="/images/home/about-1.jpg"
                        alt="Banten Bali"
                        fill
                        className="object-cover"
                        priority
                    />
                </motion.div>

                {/* Right Column - Kenapa */}
                <motion.div
                    className="flex flex-col justify-between"
                    initial={{ opacity: 0, x: 30 }}
                    animate={
                        isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }
                    }
                    transition={{ duration: 0.6, delay: 0.4 }}
                >
                    <div className="relative mb-8 aspect-4/3 overflow-hidden rounded-[36px]">
                        <Image
                            src="/images/home/about-3.jpg"
                            alt="Kenapa - BantenPedia"
                            fill
                            className="object-cover"
                        />
                    </div>
                    <div>
                        <h3 className="mb-4 font-nanum-myeongjo text-2xl font-bold text-[#2C2C2D]">
                            Kenapa
                        </h3>
                        <p className="font-outfit text-base leading-relaxed text-[#535353]">
                            Kami percaya bahwa melestarikan pengetahuan tentang
                            Banten Bali berarti menjaga identitas,
                            spiritualitas, dan kearifan lokal yang telah
                            diwariskan turun-temurun oleh leluhur Bali.
                        </p>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

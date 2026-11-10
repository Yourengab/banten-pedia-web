"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

interface CollectionCardProps {
    title: string;
    category: string;
    description: string;
    image: string;
    stat: string;
    href: string;
}

export function CollectionCard({
    title,
    category,
    description,
    image,
    stat,
    href,
}: CollectionCardProps) {
    const [isHovered, setIsHovered] = useState(false);
    const [count, setCount] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const [showCursor, setShowCursor] = useState(false);
    const cardRef = useRef<HTMLAnchorElement>(null);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const smoothX = useSpring(mouseX, { stiffness: 300, damping: 30 });
    const smoothY = useSpring(mouseY, { stiffness: 300, damping: 30 });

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
            { threshold: 0.1 }
        );

        if (cardRef.current) {
            observer.observe(cardRef.current);
        }

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible || !isHovered) return;

        const target = parseInt(stat.replace(/\D/g, ""), 10) || 0;
        const duration = 1000;
        const steps = 60;
        const increment = target / steps;
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                setCount(target);
                clearInterval(timer);
            } else {
                setCount(Math.floor(current));
            }
        }, duration / steps);

        return () => clearInterval(timer);
    }, [isVisible, isHovered, stat]);

    const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
        if (!showCursor) setShowCursor(true);
    };

    const handleMouseEnter = () => {
        setIsHovered(true);
        setShowCursor(true);
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        setShowCursor(false);
    };

    const cursorStyle = {
        x: useTransform(smoothX, (x) => `${x - 25}px`),
        y: useTransform(smoothY, (y) => `${y - 25}px`),
        opacity: showCursor && isHovered ? 1 : 0,
        scale: showCursor && isHovered ? 1 : 0.5,
    };

    return (
        <Link
            ref={cardRef}
            href={href}
            className="group relative block aspect-3/4 w-full overflow-hidden rounded-[44px] md:cursor-none"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
        >
            <Image
                src={image}
                alt={title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <motion.div
                className="absolute inset-0 bg-black/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: isHovered ? 1 : 0 }}
                transition={{ duration: 0.3 }}
            />

            {/* Custom Cursor */}
            <motion.div
                style={{
                    width: 50,
                    height: 50,
                    left: cursorStyle.x,
                    top: cursorStyle.y,
                    opacity: cursorStyle.opacity,
                    scale: cursorStyle.scale,
                }}
                className="pointer-events-none absolute z-50 hidden items-center justify-center rounded-full bg-[#D9F6B1] md:flex transition-[opacity,transform] duration-200"
            >
                <ArrowUpRight className="h-5 w-5 text-[#2C2C2D]" />
            </motion.div>

            {/* Info Content */}
            <motion.div
                className="absolute bottom-0 left-0 w-full p-8 text-white"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 20 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
            >
                <p className="mb-2 font-outfit text-sm font-medium uppercase tracking-[0.12em]">
                    {category}
                </p>
                <h3 className="mb-2 font-nanum-myeongjo text-3xl font-bold">
                    {title}
                </h3>
                <p className="mb-4 font-outfit text-sm opacity-90">
                    {description}
                </p>
                <div className="text-4xl font-bold text-[#D9F6B1]">
                    {count}+
                </div>
            </motion.div>
        </Link>
    );
}
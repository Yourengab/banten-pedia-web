"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const navLinks = [
    { href: "/", label: "Beranda" },
    { href: "/explore", label: "Ensiklopedia" },
    { href: "/tentang", label: "Tentang" },
];

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 border-b border-[#EAEAE6] bg-[#FAFAF8]/90 backdrop-blur-md">
            <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-3 md:px-4">
                <Link
                    href="/"
                    className="flex items-center gap-2.5 font-nanum-myeongjo text-xl font-bold text-[#2C2C2D] hover:opacity-90 transition-opacity"
                >
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl">
                        <Image
                            src="/images/home/logo.png"
                            alt="BantenPedia Logo"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                    <span>BantenPedia</span>
                </Link>

                <div className="hidden items-center gap-4 md:flex">
                    <ul className="flex items-center gap-8">
                        {navLinks.map((link) => (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    className="font-outfit text-sm text-[#535353] transition-colors hover:text-[#2C2C2D]"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <Link
                        href="/login"
                        className="font-outfit text-sm border border-[#2C2C2D] text-[#2C2C2D] px-4 py-1.5 rounded-full hover:bg-[#2C2C2D] hover:text-white transition"
                    >
                        Login Admin
                    </Link>
                </div>

                <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-md p-2 text-[#2C2C2D] md:hidden"
                    onClick={() => setIsOpen((open) => !open)}
                    aria-expanded={isOpen}
                    aria-controls="mobile-menu"
                    aria-label={isOpen ? "Tutup menu" : "Buka menu"}
                >
                    {isOpen ? (
                        <X className="h-5 w-5" />
                    ) : (
                        <Menu className="h-5 w-5" />
                    )}
                </button>
            </nav>

            {isOpen && (
                <div
                    id="mobile-menu"
                    className="border-t border-[#EAEAE6] bg-[#FAFAF8] md:hidden"
                >
                    <ul className="space-y-1 px-3 py-4">
                        {navLinks.map((link) => (
                            <li key={link.href}>
                                <Link
                                    href={link.href}
                                    className="block rounded-md px-3 py-2 font-outfit text-sm text-[#535353] transition-colors hover:bg-[#F3F4EF] hover:text-[#2C2C2D]"
                                    onClick={() => setIsOpen(false)}
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                        <li className="pt-2 border-t border-[#EAEAE6]">
                            <Link
                                href="/login"
                                className="block rounded-md px-3 py-2 font-outfit text-sm text-[#2C2C2D] font-medium transition-colors hover:bg-[#F3F4EF]"
                                onClick={() => setIsOpen(false)}
                            >
                                Login Admin
                            </Link>
                        </li>
                    </ul>
                </div>
            )}
        </header>
    );
}

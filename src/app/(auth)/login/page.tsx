"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft } from "lucide-react";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const supabase = createClient();
        const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (signInError) {
            setError(signInError.message);
            setLoading(false);
            return;
        }

        router.push("/dashboard");
        router.refresh();
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAFAF8] py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full flex flex-col">
                <button
                    onClick={() => router.back()}
                    className="flex justify-center items-center gap-2 text-[#535353] hover:text-[#2C2C2D] font-outfit text-sm mb-6 group transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />{" "}
                    Kembali
                </button>
                <div className="text-center mb-8">
                    <Link
                        href="/"
                        className="font-nanum-myeongjo text-3xl font-bold text-[#2C2C2D]"
                    >
                        BantenPedia
                    </Link>
                    <h2 className="mt-6 text-3xl font-nanum-myeongjo font-bold text-[#2C2C2D]">
                        Masuk ke Admin
                    </h2>
                    <p className="mt-2 text-sm font-outfit text-[#535353]">
                        Atau{" "}
                        <Link
                            href="/register"
                            className="font-outfit font-medium text-[#2C2C2D] hover:underline"
                        >
                            daftar akun baru
                        </Link>
                    </p>
                </div>
                <div className="bg-white border border-[#EAEAE6] rounded-2xl shadow-sm p-8">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <div
                                className="text-red-600 text-sm text-center"
                                role="alert"
                            >
                                {error}
                            </div>
                        )}
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="email" className="sr-only">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                                    placeholder="Email"
                                />
                            </div>
                            <div>
                                <label htmlFor="password" className="sr-only">
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    className="w-full px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                                    placeholder="Password"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-[#2C2C2D] hover:bg-[#535353] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2C2C2D] disabled:opacity-50 transition font-outfit"
                            >
                                {loading ? "Memproses..." : "Masuk"}
                            </button>
                            <Link
                                href="/register"
                                className="w-full py-3 px-4 border border-[#EAEAE6] text-sm font-medium rounded-lg text-[#2C2C2D] bg-white hover:bg-[#FAFAF8] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2C2C2D] transition font-outfit text-center"
                            >
                                Belum punya akun? Daftar
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

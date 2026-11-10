import Image from "next/image";

export default function HeroSection() {
    return (
        <section className="flex flex-col items-center justify-center bg-white px-6 pt-24 pb-24 md:pb-32">
            <div className="flex w-full max-w-190 flex-col items-center text-center">
                {/* Flower Image */}
                <div className="mb-6 flex justify-center">
                    <Image
                        src="/images/home/flower.png"
                        alt="Bunga"
                        width={80}
                        height={80}
                        className="h-auto w-auto md:w-40 md:h-25"
                        priority
                    />
                </div>

                {/* Eyebrow */}
                <p className="mb-3 font-outfit text-[14px] font-medium tracking-[0.12em] text-[#535353] uppercase">
                    ENSIKLOPEDIA BANTEN BALI
                </p>

                {/* Main Heading */}
                <h1 className="mb-4 font-nanum-myeongjo text-[32px] font-bold leading-tight tracking-[-0.02em] text-[#2C2C2D] md:text-[38px]">
                    Mengenal Banten Bali{" "}
                    <span className="relative inline-block">
                        <span className="relative z-10">Lebih Dekat.</span>
                        <span className="absolute bottom-1 left-0 h-[40%] w-full bg-[#D9F6B1] z-0" />
                    </span>
                </h1>

                {/* Supporting Description */}
                <p className="mb-7 max-w-125 font-outfit text-[14px] leading-normal tracking-[-0.02em] text-[#535353]">
                    Dataset digital Banten Bali yang berisi informasi banten,
                    wilayah asal, komponen penyusun, proses pembuatan komponen
                    penyusun.
                </p>

                {/* Primary CTA */}
                <button className="rounded-full bg-[#D9F6B1] px-6 py-3 font-outfit text-[13px] font-medium text-[#2C2C2D] transition-colors hover:brightness-95 active:scale-[0.98]">
                    Saya Ingin Tahu
                </button>
            </div>
        </section>
    );
}

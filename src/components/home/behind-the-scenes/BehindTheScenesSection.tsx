"use client";

import { CoverflowCarousel, type CoverflowSlide } from "@/components/ui/coverflow-carousel";
import { teamMembers } from "./team-data";

const teamSlides: CoverflowSlide[] = teamMembers.map((member) => ({
  src: member.image,
  alt: member.name,
  title: member.name,
  subtitle: member.role,
}));

export function BehindTheScenesSection() {
  return (
    <section className="bg-[#FAFAF8] px-3 py-24 md:px-4">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          <p className="mb-3 font-outfit text-[13px] font-medium uppercase tracking-[0.14em] text-[#535353]">
            Tim Pengembang
          </p>
          <h2 className="mb-4 font-nanum-myeongjo text-3xl font-bold text-[#2C2C2D] md:text-4xl">
            Orang-Orang di Balik BantenPedia
          </h2>
          <p className="mx-auto max-w-2xl font-outfit text-base leading-relaxed text-[#535353]">
            BantenPedia dikembangkan oleh mahasiswa Teknik Informatika
            Universitas Udayana yang berkomitmen untuk mendokumentasikan dan
            melestarikan warisan budaya Banten Bali secara digital.
          </p>
        </div>
        <CoverflowCarousel
          slides={teamSlides}
          cardWidth="clamp(180px, 24vw, 300px)"
          showCaption
          showPagination
          label="Tim pengembang BantenPedia"
        />
      </div>
    </section>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { bantenData } from "@/data/catalog";
import { komponenData } from "@/data/catalog";
import { bahanData } from "@/data/catalog";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  // Find banten
  const banten = bantenData.find((b) => b.id === id);
  if (!banten) {
    return NextResponse.json(
      { error: "Banten tidak ditemukan" },
      { status: 404 }
    );
  }

  // Find komponen penyusun (by usedIn array)
  const komponenPenyusun = komponenData.filter((komponen) =>
    komponen.usedIn.includes(banten.name)
  );

  // Find bahan used in banten (direct and indirect)
  const bahanLangsung = bahanData.filter((bahan) => {
    const bahanNameLower = bahan.name.toLowerCase();
    const bantenDescLower = banten.description.toLowerCase();
    return bantenDescLower.includes(bahanNameLower);
  });

  // Find bahan from komponen penyusun
  const bahanDariKomponen: typeof bahanData = [];
  komponenPenyusun.forEach((komponen) => {
    bahanData.forEach((bahan) => {
      const bahanNameLower = bahan.name.toLowerCase();
      const komponenDescLower = komponen.description.toLowerCase();
      if (komponenDescLower.includes(bahanNameLower)) {
        if (!bahanDariKomponen.find((b) => b.id === bahan.id)) {
          bahanDariKomponen.push(bahan);
        }
      }
    });
  });

  // Combine and deduplicate bahan
  const semuaBahan = [...bahanLangsung, ...bahanDariKomponen];
  const bahanUnik = Array.from(
    new Map(semuaBahan.map((b) => [b.id, b])).values()
  );

  return NextResponse.json({
    banten,
    relasi: {
      komponen: komponenPenyusun,
      bahan: bahanUnik,
    },
  });
}
import { NextRequest, NextResponse } from "next/server";
import { komponenData } from "@/data/catalog";
import { bahanData } from "@/data/catalog";
import { bantenData } from "@/data/catalog";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  // Find komponen
  const komponen = komponenData.find((k) => k.id === id);
  if (!komponen) {
    return NextResponse.json(
      { error: "Komponen tidak ditemukan" },
      { status: 404 }
    );
  }

  // Find bahan that compose this komponen (by name match)
  const bahanPenyusun = bahanData.filter((bahan) => {
    const bahanNameLower = bahan.name.toLowerCase();
    const komponenDescLower = komponen.description.toLowerCase();
    return komponenDescLower.includes(bahanNameLower);
  });

  // Find banten that use this komponen
  const bantenMenggunakanKomponen = bantenData.filter((banten) =>
    komponen.usedIn.includes(banten.name)
  );

  // Find komponen child (sub-komponen) - simplified relation
  // In real app would have proper hierarchical structure
  const komponenAnak = komponenData.filter((k) => {
    if (k.id === komponen.id) return false;
    const parentNameLower = komponen.name.toLowerCase();
    const childDescLower = k.description.toLowerCase();
    return childDescLower.includes(parentNameLower);
  });

  return NextResponse.json({
    komponen,
    relasi: {
      bahan: bahanPenyusun,
      banten: bantenMenggunakanKomponen,
      komponenAnak,
    },
  });
}
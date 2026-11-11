import { NextRequest, NextResponse } from "next/server";
import { bahanData } from "@/data/catalog";
import { komponenData } from "@/data/catalog";
import { bantenData } from "@/data/catalog";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  // Find bahan
  const bahan = bahanData.find((b) => b.id === id);
  if (!bahan) {
    return NextResponse.json(
      { error: "Bahan tidak ditemukan" },
      { status: 404 }
    );
  }

  // Find komponen that use this bahan (by name match)
  const komponenMenggunakanBahan = komponenData.filter((komponen) => {
    // Simple name-based matching - in real app would have actual relation
    const bahanNameLower = bahan.name.toLowerCase();
    const komponenDescLower = komponen.description.toLowerCase();
    return komponenDescLower.includes(bahanNameLower);
  });

  // Find banten that use this bahan directly or through komponen
  const bantenMenggunakanBahan = bantenData.filter((banten) => {
    // Direct: check banten description for bahan name
    const bahanNameLower = bahan.name.toLowerCase();
    const bantenDescLower = banten.description.toLowerCase();
    if (bantenDescLower.includes(bahanNameLower)) return true;

    // Indirect: check if any komponen using this bahan is used in this banten
    const komponenPengguna = komponenMenggunakanBahan.filter((komponen) =>
      komponen.usedIn.includes(banten.name)
    );
    return komponenPengguna.length > 0;
  });

  // Remove duplicate banten
  const bantenUnique = Array.from(
    new Map(bantenMenggunakanBahan.map((b) => [b.id, b])).values()
  );

  return NextResponse.json({
    bahan,
    relasi: {
      komponen: komponenMenggunakanBahan,
      banten: bantenUnique,
    },
  });
}
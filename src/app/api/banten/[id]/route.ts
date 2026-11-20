import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { id } = await params;

    // Find banten
    const { data: banten, error: bantenError } = await supabase
      .from("banten_entities")
      .select("*")
      .eq("id", id)
      .eq("type", "banten")
      .single();

    if (bantenError || !banten) {
      return NextResponse.json(
        { error: "Banten tidak ditemukan" },
        { status: 404 }
      );
    }

    // Find direct relations (children of this banten)
    const { data: relations } = await supabase
      .from("banten_relations")
      .select("child:banten_entities!child_id(*)")
      .eq("parent_id", id);

    const children = relations?.map((r: any) => r.child).filter(Boolean) || [];

    const komponenPenyusun = children.filter((c: any) => c.type === "komponen").map((c: any) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      image: c.image_url,
      category: "komponen",
      usedIn: [banten.name],
      createdAt: c.created_at,
    }));

    const bahanLangsung = children.filter((c: any) => c.type === "bahan").map((c: any) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      image: c.image_url,
      category: "bahan",
      source: "",
      createdAt: c.created_at,
    }));

    return NextResponse.json({
      banten: {
        id: banten.id,
        name: banten.name,
        description: banten.description,
        image: banten.image_url,
        region: "Seluruh Bali", // Default fallback if not in DB
        category: "banten",
        createdAt: banten.created_at,
      },
      relasi: {
        komponen: komponenPenyusun,
        bahan: bahanLangsung,
      },
    });
  } catch (error) {
    console.error("Banten API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

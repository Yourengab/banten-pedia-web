import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { id } = await params;

    // Find bahan
    const { data: bahan, error: bahanError } = await supabase
      .from("banten_entities")
      .select("*")
      .eq("id", id)
      .eq("type", "bahan")
      .single();

    if (bahanError || !bahan) {
      return NextResponse.json(
        { error: "Bahan tidak ditemukan" },
        { status: 404 }
      );
    }

    // Find "Digunakan Pada" (Parents: komponen or banten)
    const { data: parentRels } = await supabase
      .from("banten_relations")
      .select("parent:banten_entities!parent_id(*)")
      .eq("child_id", id);

    const parents = parentRels?.map((r: any) => r.parent).filter(Boolean) || [];
    
    const komponenMenggunakan = parents.filter((p: any) => p.type === "komponen").map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      image: p.image_url,
      category: "komponen",
      usedIn: [],
      createdAt: p.created_at,
    }));

    const bantenMenggunakan = parents.filter((p: any) => p.type === "banten").map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      image: p.image_url,
      category: "banten",
      region: "Seluruh Bali",
      createdAt: p.created_at,
    }));

    return NextResponse.json({
      bahan: {
        id: bahan.id,
        name: bahan.name,
        description: bahan.description,
        image: bahan.image_url,
        source: "",
        category: "bahan",
        createdAt: bahan.created_at,
      },
      relasi: {
        komponen: komponenMenggunakan,
        banten: bantenMenggunakan,
      },
    });
  } catch (error) {
    console.error("Bahan API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
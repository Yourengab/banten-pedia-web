import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { id } = await params;

    // Find komponen
    const { data: komponen, error: komponenError } = await supabase
      .from("banten_entities")
      .select("*")
      .eq("id", id)
      .eq("type", "komponen")
      .single();

    if (komponenError || !komponen) {
      return NextResponse.json(
        { error: "Komponen tidak ditemukan" },
        { status: 404 }
      );
    }

    // Find "Terbuat Dari" (Children: bahan or sub-komponen)
    const { data: childrenRels } = await supabase
      .from("banten_relations")
      .select("child:banten_entities!child_id(*)")
      .eq("parent_id", id);

    const children = childrenRels?.map((r: any) => r.child).filter(Boolean) || [];
    const bahanPenyusun = children.filter((c: any) => c.type === "bahan").map((c: any) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      image: c.image_url,
      category: "bahan",
      source: "",
      createdAt: c.created_at,
    }));
    const komponenAnak = children.filter((c: any) => c.type === "komponen").map((c: any) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      image: c.image_url,
      category: "komponen",
      usedIn: [komponen.name],
      createdAt: c.created_at,
    }));

    // Find "Digunakan Pada" (Parents: banten or other komponen)
    const { data: parentRels } = await supabase
      .from("banten_relations")
      .select("parent:banten_entities!parent_id(*)")
      .eq("child_id", id);

    const parents = parentRels?.map((r: any) => r.parent).filter(Boolean) || [];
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
      komponen: {
        id: komponen.id,
        name: komponen.name,
        description: komponen.description,
        image: komponen.image_url,
        usedIn: parents.map((p: any) => p.name),
        category: "komponen",
        createdAt: komponen.created_at,
      },
      relasi: {
        bahan: bahanPenyusun,
        banten: bantenMenggunakan,
        komponenAnak,
      },
    });
  } catch (error) {
    console.error("Komponen API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

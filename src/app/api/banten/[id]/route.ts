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

    // Find direct relations (children of this banten): komponen, bahan, AND sub-banten
    const { data: childRelations } = await supabase
      .from("banten_relations")
      .select("child:banten_entities!child_id(*)")
      .eq("parent_id", id);

    const children = childRelations?.map((r: any) => r.child).filter(Boolean) || [];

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

    // Sub-banten: banten lain yang menyusun banten ini (child of type banten)
    const subBanten = children.filter((c: any) => c.type === "banten").map((c: any) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      image: c.image_url,
      category: "banten",
      region: "",
      createdAt: c.created_at,
    }));

    // Banten induk: banten lain yang menggunakan banten ini sebagai bagiannya (parent of type banten)
    const { data: parentRelations } = await supabase
      .from("banten_relations")
      .select("parent:banten_entities!parent_id(*)")
      .eq("child_id", id);

    const bantenInduk = (parentRelations || [])
      .map((r: any) => r.parent)
      .filter((p: any) => p && p.type === "banten")
      .map((p: any) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        image: p.image_url,
        category: "banten",
        region: "",
        createdAt: p.created_at,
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
        subBanten,
        bantenInduk,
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

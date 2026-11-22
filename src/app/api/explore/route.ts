import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types";

export type ExploreItem = {
  id: string;
  name: string;
  category: Category;
  slug: string;
  description?: string;
  image?: string;
};

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    
    const categoryParam = searchParams.get("category");
    const searchParam = searchParams.get("search");
    const letterParam = searchParams.get("letter");
    const sortParam = searchParams.get("sort");
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    const page = pageParam ? Math.max(1, parseInt(pageParam)) : 1;
    const limit = limitParam ? Math.max(1, parseInt(limitParam)) : 60;
    const offset = (page - 1) * limit;

    let query = supabase
      .from("banten_entities")
      .select("*", { count: "exact" });

    // Filter by category
    if (categoryParam && categoryParam.trim() !== "") {
      const categories = categoryParam
        .split(",")
        .map((c) => c.trim())
        .filter((c) => c === "banten" || c === "komponen" || c === "bahan");
      
      if (categories.length > 0) {
        query = query.in("type", categories);
      }
    }

    // Filter by search (name)
    if (searchParam && searchParam.trim() !== "") {
      query = query.ilike("name", `%${searchParam.trim()}%`);
    }

    // Filter by letter A-Z
    if (letterParam && letterParam.trim() !== "") {
      const letter = letterParam.trim().toUpperCase();
      if (letter === "#") {
        // Items not starting with A-Z, considering prefix 'Banten '
        query = query
          .not("name", "ilike", "A%")
          .not("name", "ilike", "B%")
          .not("name", "ilike", "C%")
          .not("name", "ilike", "D%")
          .not("name", "ilike", "E%")
          .not("name", "ilike", "F%")
          .not("name", "ilike", "G%")
          .not("name", "ilike", "H%")
          .not("name", "ilike", "I%")
          .not("name", "ilike", "J%")
          .not("name", "ilike", "K%")
          .not("name", "ilike", "L%")
          .not("name", "ilike", "M%")
          .not("name", "ilike", "N%")
          .not("name", "ilike", "O%")
          .not("name", "ilike", "P%")
          .not("name", "ilike", "Q%")
          .not("name", "ilike", "R%")
          .not("name", "ilike", "S%")
          .not("name", "ilike", "T%")
          .not("name", "ilike", "U%")
          .not("name", "ilike", "V%")
          .not("name", "ilike", "W%")
          .not("name", "ilike", "X%")
          .not("name", "ilike", "Y%")
          .not("name", "ilike", "Z%");
      } else {
        // Match both normal starting letter AND names prefixed with "Banten [Letter]"
        query = query.or(`name.ilike.${letter}%,and(type.eq.banten,name.ilike.Banten ${letter}%)`);
      }
    }

    // Sort
    if (sortParam === "name-desc") {
      query = query.order("name", { ascending: false });
    } else if (sortParam === "name-asc") {
      query = query.order("name", { ascending: true });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    // Pagination
    query = query.range(offset, offset + limit - 1);

    const { data, count, error } = await query;

    if (error) throw error;

    const normalizedItems: ExploreItem[] = (data || []).map((item) => ({
      id: item.id,
      name: item.name,
      category: item.type as Category,
      slug: item.id,
      description: item.description,
      image: item.image_url,
    }));

    const total = count || 0;
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      items: normalizedItems,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error("Explore API Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch explore data" },
      { status: 500 }
    );
  }
}

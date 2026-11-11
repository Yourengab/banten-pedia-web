import { NextRequest, NextResponse } from "next/server";
import { bantenData, komponenData, bahanData } from "@/data/catalog";
import type { CatalogItem, Category } from "@/types";

export type ExploreItem = {
  id: string;
  name: string;
  category: Category;
  slug: string;
  description?: string;
  image?: string;
};

const allItems: CatalogItem[] = [...bantenData, ...komponenData, ...bahanData];

function getFirstLetter(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "#";
  const firstChar = trimmed.charAt(0).toUpperCase();
  if (/[A-Z]/.test(firstChar)) {
    return firstChar;
  }
  return "#";
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const categoryParam = searchParams.get("category");
    const searchParam = searchParams.get("search");
    const letterParam = searchParams.get("letter");
    const sortParam = searchParams.get("sort");
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    let result: CatalogItem[] = [...allItems];

    // Filter by category (support multiple categories)
    if (categoryParam && categoryParam.trim() !== "") {
      const categories = categoryParam
        .split(",")
        .map((c) => c.trim())
        .filter((c): c is Category => c === "banten" || c === "komponen" || c === "bahan");
      
      if (categories.length > 0) {
        result = result.filter((item) => categories.includes(item.category));
      }
    }

    // Filter by search (name)
    if (searchParam && searchParam.trim() !== "") {
      const query = searchParam.toLowerCase().trim();
      result = result.filter((item) =>
        item.name.toLowerCase().includes(query)
      );
    }

    // Filter by letter A-Z
    if (letterParam && letterParam.trim() !== "") {
      const letter = letterParam.trim().toUpperCase();
      result = result.filter((item) => {
        const firstLetter = getFirstLetter(item.name);
        if (letter === "#") {
          return firstLetter === "#";
        }
        return firstLetter === letter;
      });
    }

    // Sort
    if (sortParam === "desc" || sortParam === "name-desc") {
      result = [...result].sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortParam === "asc" || sortParam === "name-asc") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // Default sort by createdAt desc (newest)
      result = [...result].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    const page = pageParam ? Math.max(1, parseInt(pageParam)) : 1;
    const limit = limitParam ? Math.max(1, parseInt(limitParam)) : result.length;
    
    const total = result.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedResult = result.slice(startIndex, endIndex);

    const normalizedItems: ExploreItem[] = paginatedResult.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      slug: item.id,
      description: item.description,
      image: item.image,
    }));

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
    return NextResponse.json(
      { error: "Failed to fetch explore data" },
      { status: 500 }
    );
  }
}

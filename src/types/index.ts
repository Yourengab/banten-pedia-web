export type Category = "banten" | "komponen" | "bahan";

export interface Banten {
  id: string;
  name: string;
  description: string;
  image: string;
  region: string;
  category: "banten";
  createdAt: string;
}

export interface Komponen {
  id: string;
  name: string;
  description: string;
  image: string;
  usedIn: string[];
  category: "komponen";
  createdAt: string;
}

export interface Bahan {
  id: string;
  name: string;
  description: string;
  image: string;
  source: string;
  category: "bahan";
  createdAt: string;
}

export type CatalogItem = Banten | Komponen | Bahan;

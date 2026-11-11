import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

interface RelatedItemCardProps {
  id: string;
  name: string;
  description?: string;
  image?: string;
  category: Category;
  className?: string;
}

const categoryColors: Record<Category, string> = {
  banten: "bg-[#D9F6B1]",
  komponen: "bg-[#B8E6F9]",
  bahan: "bg-[#FFE4B5]",
};

const categoryLabels: Record<Category, string> = {
  banten: "Banten",
  komponen: "Komponen",
  bahan: "Bahan",
};

export function RelatedItemCard({
  id,
  name,
  description,
  image,
  category,
  className,
}: RelatedItemCardProps) {
  const slug = id;
  
  return (
    <Link
      href={`/${category}/${slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border border-[#EAEAE6] bg-white transition-all hover:border-[#2C2C2D]/30 hover:shadow-lg",
        className
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3F4EF]">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-outfit text-sm text-[#535353]/50">
            No Image
          </div>
        )}
        <span
          className={cn(
            "absolute left-3 top-3 rounded-full px-3 py-1 font-outfit text-xs font-medium uppercase tracking-wide text-[#2C2C2D] shadow-sm",
            categoryColors[category]
          )}
        >
          {categoryLabels[category]}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="mb-1 font-nanum-myeongjo text-lg font-bold text-[#2C2C2D] group-hover:text-black">
          {name}
        </h3>
        {description && (
          <p className="line-clamp-2 font-outfit text-sm text-[#535353]">
            {description}
          </p>
        )}
      </div>
    </Link>
  );
}

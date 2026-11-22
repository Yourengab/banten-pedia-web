"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Layers, Box, Leaf } from "lucide-react";
import { Relation } from "@/utils/entityParser";
import { getEntityRoute } from "@/utils/router";

interface RelationViewerProps {
  relations?: Relation[];
  onItemClick?: (item: { name: string; type: string; id: string }) => void;
}

export function RelationViewer({ relations, onItemClick }: RelationViewerProps) {
  if (!relations || relations.length === 0) return null;

  // Level 1: Komponen utama (atau entitas level 1)
  const level1Items = relations.filter((r) => r.level === 1);
  // Level 2: Bahan atau sub-komponen (level 2)
  const level2Items = relations.filter((r) => r.level >= 2);

  // Jika tidak ada pembagian level yang tegas, kelompokkan berdasarkan type
  const komponenList = relations.filter((r) => r.type === "komponen");
  const bahanList = relations.filter((r) => r.type === "bahan");

  const hasLevels = level1Items.length > 0 && level2Items.length > 0;

  return (
    <div className="mt-3.5 pt-3 border-t border-[#EAEAE6] w-full">
      <div className="flex items-center gap-1.5 mb-2.5">
        <Layers className="h-4 w-4 text-[#2C2C2D]" />
        <h4 className="text-xs font-bold text-[#2C2C2D] uppercase tracking-wider font-outfit">
          Bahan & Komponen Terkait
        </h4>
      </div>

      {hasLevels ? (
        <div className="space-y-3">
          {/* Level 1: Komponen Utama */}
          <div className="space-y-2">
            {level1Items.map((comp) => {
              const compRoute = getEntityRoute(comp.type, comp.id);
              // Cari anak-anak bahan yang parent_name-nya cocok
              const children = level2Items.filter(
                (child) => child.parent_name && child.parent_name.toLowerCase() === comp.name.toLowerCase()
              );

              return (
                <div
                  key={comp.id}
                  className="rounded-xl border border-[#EAEAE6] bg-[#FAFAF8] p-2.5 transition-all shadow-xs"
                >
                  {/* Komponen Header Chip */}
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onItemClick?.({ name: comp.name, type: comp.type, id: comp.id })}
                      className="flex items-center gap-1.5 text-left font-semibold text-xs text-[#2C2C2D] hover:text-[#535353] cursor-pointer"
                    >
                      <Box className="h-3.5 w-3.5 text-[#535353]" />
                      <span>{comp.name}</span>
                    </button>
                    <Link
                      href={compRoute}
                      className="p-1 rounded text-[#535353] hover:text-[#2C2C2D] hover:bg-[#D9F6B1]/40 transition-colors"
                      title={`Buka detail ${comp.name}`}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>

                  {comp.notes && (
                    <p className="text-[11px] text-[#535353] mt-1 pl-5">
                      {comp.notes}
                    </p>
                  )}

                  {/* Children / Bahan Level 2 */}
                  {children.length > 0 && (
                    <div className="mt-2 pl-4 border-l-2 border-[#D9F6B1] ml-2 space-y-1">
                      <span className="text-[10px] font-semibold text-[#535353]/70 uppercase">
                        Bahan Penyusun:
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {children.map((child) => {
                          const childRoute = getEntityRoute(child.type, child.id);
                          return (
                            <div
                              key={child.id}
                              className="inline-flex items-center rounded-md border border-[#EAEAE6] bg-white px-2 py-0.5 text-[11px] text-[#2C2C2D] hover:border-[#D9F6B1] shadow-2xs"
                            >
                              <button
                                type="button"
                                onClick={() => onItemClick?.({ name: child.name, type: child.type, id: child.id })}
                                className="hover:underline cursor-pointer flex items-center gap-1"
                              >
                                <Leaf className="h-2.5 w-2.5 text-amber-700" />
                                <span>{child.name}</span>
                              </button>
                              <Link
                                href={childRoute}
                                className="ml-1 text-[#535353]/60 hover:text-[#2C2C2D]"
                                title={`Lihat detail ${child.name}`}
                              >
                                <ExternalLink className="h-2.5 w-2.5" />
                              </Link>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Any remaining level 2 items without matched parent */}
          {(() => {
            const unmatchedLevel2 = level2Items.filter(
              (child) => !level1Items.some((comp) => comp.name.toLowerCase() === (child.parent_name || "").toLowerCase())
            );
            if (unmatchedLevel2.length === 0) return null;

            return (
              <div className="pt-1">
                <span className="text-[10px] font-semibold text-[#535353]/70 uppercase block mb-1">
                  Bahan Lainnya:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {unmatchedLevel2.map((item) => (
                    <div
                      key={item.id}
                      className="inline-flex items-center rounded-lg border border-[#EAEAE6] bg-[#FAFAF8] px-2 py-1 text-xs text-[#2C2C2D]"
                    >
                      <button
                        type="button"
                        onClick={() => onItemClick?.({ name: item.name, type: item.type, id: item.id })}
                        className="hover:underline cursor-pointer flex items-center gap-1 mr-1"
                      >
                        <Leaf className="h-3 w-3 text-amber-700" />
                        <span>{item.name}</span>
                      </button>
                      <Link
                        href={getEntityRoute(item.type, item.id)}
                        className="text-[#535353]/60 hover:text-[#2C2C2D]"
                        title={`Lihat detail ${item.name}`}
                      >
                        <ExternalLink className="h-2.5 w-2.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        /* Fallback: Jika relasi tidak memiliki hirarki level bertingkat */
        <div className="space-y-2.5">
          {komponenList.length > 0 && (
            <div>
              <span className="text-[10px] font-bold text-[#535353]/70 uppercase block mb-1">
                Komponen:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {komponenList.map((item) => (
                  <div
                    key={item.id}
                    className="inline-flex items-center rounded-lg border border-[#EAEAE6] bg-[#FAFAF8] px-2.5 py-1 text-xs font-medium text-[#2C2C2D] hover:border-[#D9F6B1] shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => onItemClick?.({ name: item.name, type: item.type, id: item.id })}
                      className="hover:underline cursor-pointer flex items-center gap-1 mr-1"
                    >
                      <Box className="h-3 w-3 text-[#535353]" />
                      <span>{item.name}</span>
                    </button>
                    <Link
                      href={getEntityRoute(item.type, item.id)}
                      className="text-[#535353]/60 hover:text-[#2C2C2D]"
                      title={`Lihat detail ${item.name}`}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {bahanList.length > 0 && (
            <div>
              <span className="text-[10px] font-bold text-[#535353]/70 uppercase block mb-1">
                Bahan:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {bahanList.map((item) => (
                  <div
                    key={item.id}
                    className="inline-flex items-center rounded-lg border border-[#EAEAE6] bg-white px-2 py-1 text-xs text-[#2C2C2D] hover:border-[#D9F6B1] shadow-2xs"
                  >
                    <button
                      type="button"
                      onClick={() => onItemClick?.({ name: item.name, type: item.type, id: item.id })}
                      className="hover:underline cursor-pointer flex items-center gap-1 mr-1"
                    >
                      <Leaf className="h-3 w-3 text-amber-700" />
                      <span>{item.name}</span>
                    </button>
                    <Link
                      href={getEntityRoute(item.type, item.id)}
                      className="text-[#535353]/60 hover:text-[#2C2C2D]"
                      title={`Lihat detail ${item.name}`}
                    >
                      <ExternalLink className="h-2.5 w-2.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

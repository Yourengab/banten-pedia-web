'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ChevronDown, ChevronRight, Layers, Box, Flower2 } from 'lucide-react';

type EntityType = 'all' | 'banten' | 'komponen' | 'bahan';

interface Entity {
  id: string;
  name: string;
  type: 'banten' | 'komponen' | 'bahan';
  description?: string;
  image_url?: string;
}

interface RelationDetail {
  madeOf: Entity[]; // Terbuat Dari (Children)
  usedIn: Entity[]; // Digunakan Pada (Parents)
}

export default function ExplorerPage() {
  const [filterType, setFilterType] = useState<EntityType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [entities, setEntities] = useState<Entity[]>([]);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [itemRelations, setItemRelations] = useState<Record<string, RelationDetail>>({});
  const [loadingRelations, setLoadingRelations] = useState<Record<string, boolean>>({});

  const supabase = createClient();

  useEffect(() => {
    fetchEntities();
  }, [filterType]);

  const fetchEntities = async () => {
    let query = supabase.from('banten_entities').select('*').order('name', { ascending: true });
    if (filterType !== 'all') {
      query = query.eq('type', filterType);
    }
    const { data } = await query;
    setEntities(data || []);
  };

  const toggleExpand = async (id: string) => {
    const isExpanding = !expandedItems[id];
    setExpandedItems((prev) => ({ ...prev, [id]: isExpanding }));

    if (isExpanding && !itemRelations[id]) {
      setLoadingRelations((prev) => ({ ...prev, [id]: true }));
      
      // Fetch "Terbuat Dari" (Children)
      const { data: madeOfData } = await supabase
        .from('banten_relations')
        .select('child:banten_entities!child_id(*)')
        .eq('parent_id', id);

      // Fetch "Digunakan Pada" (Parents)
      const { data: usedInData } = await supabase
        .from('banten_relations')
        .select('parent:banten_entities!parent_id(*)')
        .eq('child_id', id);

      const madeOf = (madeOfData?.map((r: any) => r.child).filter(Boolean) || []) as Entity[];
      const usedIn = (usedInData?.map((r: any) => r.parent).filter(Boolean) || []) as Entity[];

      setItemRelations((prev) => ({
        ...prev,
        [id]: { madeOf, usedIn },
      }));
      setLoadingRelations((prev) => ({ ...prev, [id]: false }));
    }
  };

  const filteredEntities = entities.filter((e) =>
    e.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const typeLabels: Record<string, string> = { bahan: 'Bahan', komponen: 'Komponen', banten: 'Banten' };
  const typeColors: Record<string, string> = {
    bahan: 'bg-green-100 text-green-800 border-green-200',
    komponen: 'bg-blue-100 text-blue-800 border-blue-200',
    banten: 'bg-purple-100 text-purple-800 border-purple-200',
  };

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-nanum-myeongjo font-bold text-[#2C2C2D]">Eksplorasi Hierarki Banten</h1>
        <p className="font-outfit text-sm text-[#535353] mt-1">
          Lihat relasi keterkaitan penyusun dan penggunaan entitas secara hierarkis
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white border border-[#EAEAE6] rounded-2xl p-4 shadow-sm">
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
          {(['all', 'banten', 'komponen', 'bahan'] as EntityType[]).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-4 py-2 rounded-xl text-sm font-outfit font-medium transition capitalize ${
                filterType === t
                  ? 'bg-[#2C2C2D] text-white'
                  : 'bg-[#FAFAF8] text-[#535353] hover:bg-[#EAEAE6]'
              }`}
            >
              {t === 'all' ? 'Semua Item' : t}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari entitas..."
          className="w-full md:w-64 px-4 py-2 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D]"
        />
      </div>

      {/* List Items */}
      <div className="space-y-4">
        {filteredEntities.map((item) => {
          const isExpanded = !!expandedItems[item.id];
          const relations = itemRelations[item.id];
          const isLoading = !!loadingRelations[item.id];

          return (
            <div key={item.id} className="bg-white border border-[#EAEAE6] rounded-2xl overflow-hidden shadow-sm transition">
              {/* Header Bar */}
              <div
                onClick={() => toggleExpand(item.id)}
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-[#FAFAF8] transition"
              >
                <div className="flex items-center gap-4">
                  <button className="text-[#535353]">
                    {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </button>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-12 h-12 rounded-xl object-cover border border-[#EAEAE6]" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#FAFAF8] border border-[#EAEAE6] flex items-center justify-center text-xs text-[#535353]">
                      No Img
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-outfit font-bold text-[#2C2C2D] text-lg">{item.name}</h3>
                      <span className={`text-xs font-outfit font-medium px-2.5 py-0.5 rounded-full border ${typeColors[item.type]}`}>
                        {typeLabels[item.type]}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-sm font-outfit text-[#535353] line-clamp-1">{item.description}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Expand Content */}
              {isExpanded && (
                <div className="border-t border-[#EAEAE6] p-6 bg-[#FAFAF8] space-y-6">
                  {isLoading ? (
                    <div className="text-center font-outfit text-sm text-[#535353] py-4">Memuat relasi...</div>
                  ) : (
                    <>
                      {/* Section 1: Terbuat Dari (Only for Banten & Komponen) */}
                      {item.type !== 'bahan' && (
                        <div>
                          <h4 className="text-xs font-outfit font-bold uppercase tracking-wider text-[#535353] mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500"></span>
                            Terbuat Dari ({relations?.madeOf.length || 0})
                          </h4>
                          {!relations?.madeOf.length ? (
                            <p className="text-xs font-outfit text-[#999] italic pl-4">Belum ada penyusun terdaftar.</p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4">
                              {relations.madeOf.map((child) => (
                                <div key={child.id} className="flex items-center gap-3 p-3 bg-white border border-[#EAEAE6] rounded-xl">
                                  {child.image_url && (
                                    <img src={child.image_url} alt={child.name} className="w-8 h-8 rounded-lg object-cover" />
                                  )}
                                  <div>
                                    <p className="font-outfit text-sm font-medium text-[#2C2C2D]">{child.name}</p>
                                    <span className={`text-[10px] font-outfit px-2 py-0.5 rounded-full ${typeColors[child.type]}`}>
                                      {typeLabels[child.type]}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Section 2: Digunakan Pada (For ALL types) */}
                      <div>
                        <h4 className="text-xs font-outfit font-bold uppercase tracking-wider text-[#535353] mb-3 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                          Digunakan Pada ({relations?.usedIn.length || 0})
                        </h4>
                        {!relations?.usedIn.length ? (
                          <p className="text-xs font-outfit text-[#999] italic pl-4">Tidak digunakan pada entitas manapun.</p>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4">
                            {relations.usedIn.map((parent) => (
                              <div key={parent.id} className="flex items-center gap-3 p-3 bg-white border border-[#EAEAE6] rounded-xl">
                                {parent.image_url && (
                                  <img src={parent.image_url} alt={parent.name} className="w-8 h-8 rounded-lg object-cover" />
                                )}
                                <div>
                                  <p className="font-outfit text-sm font-medium text-[#2C2C2D]">{parent.name}</p>
                                  <span className={`text-[10px] font-outfit px-2 py-0.5 rounded-full ${typeColors[parent.type]}`}>
                                    {typeLabels[parent.type]}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {filteredEntities.length === 0 && (
          <div className="text-center py-12 bg-white border border-[#EAEAE6] rounded-2xl font-outfit text-[#535353]">
            Tidak ada entitas yang sesuai dengan filter atau pencarian.
          </div>
        )}
      </div>
    </div>
  );
}
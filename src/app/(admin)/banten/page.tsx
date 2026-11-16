'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

type EntityType = 'bahan' | 'komponen' | 'banten';
interface Entity {
  id: string;
  name: string;
  type: EntityType;
  description?: string;
}

const typeLabels: Record<EntityType, string> = { bahan: 'Bahan', komponen: 'Komponen', banten: 'Banten' };
const typeColors: Record<EntityType, string> = {
  bahan: 'bg-green-100 text-green-800',
  komponen: 'bg-blue-100 text-blue-800',
  banten: 'bg-purple-100 text-purple-800',
};

export default function BantenManagementPage() {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<EntityType>('banten');
  const [searchResults, setSearchResults] = useState<Entity[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newEntityName, setNewEntityName] = useState('');
  const [newEntityDesc, setNewEntityDesc] = useState('');
  const [newEntityType, setNewEntityType] = useState<EntityType>('banten');
  const [childSearch, setChildSearch] = useState('');
  const [childType, setChildType] = useState<EntityType>('bahan');
  const [childResults, setChildResults] = useState<Entity[]>([]);
  const [showChildResults, setShowChildResults] = useState(false);
  const [relations, setRelations] = useState<{parent: Entity, children: Entity[]}[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const supabase = createClient();

  useEffect(() => {
    fetchEntities();
  }, []);

  const fetchEntities = async () => {
    const { data } = await supabase.from('banten_entities').select('*');
    if (data) setEntities(data);
  };

  const searchEntities = async (query: string, type?: EntityType) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      setChildResults([]);
      setShowChildResults(false);
      return;
    }
    let q = supabase.from('banten_entities').select('*').ilike('name', `%${query}%`);
    if (type) q = q.eq('type', type);
    const { data } = await q;
    setSearchResults(data || []);
    setShowSearchResults(true);
  };

  const searchChildEntities = async (query: string, type?: EntityType) => {
    if (!query.trim()) {
      setChildResults([]);
      setShowChildResults(false);
      return;
    }
    let q = supabase.from('banten_entities').select('*').ilike('name', `%${query}%`);
    if (type) q = q.eq('type', type);
    const { data } = await q;
    setChildResults(data || []);
    setShowChildResults(true);
  };

  const handleEntitySelect = (entity: Entity) => {
    setSelectedEntity(entity);
    setSearchQuery(entity.name);
    setSearchType(entity.type);
    setShowSearchResults(false);
  };

  const createEntity = async () => {
    if (!newEntityName.trim()) return;
    setLoading(true);
    const { data, error } = await supabase.from('banten_entities').insert({
      name: newEntityName,
      type: newEntityType,
      description: newEntityDesc,
    }).select().single();
    if (error) setMessage(`Error: ${error.message}`);
    else {
      setSelectedEntity(data);
      setEntities(prev => [...prev, data]);
      setMessage(`Entitas "${data.name}" dibuat.`);
      setIsCreating(false);
      setNewEntityName('');
      setNewEntityDesc('');
    }
    setLoading(false);
  };

  const addChild = async (child: Entity) => {
    if (!selectedEntity) return;
    if (selectedEntity.type === 'bahan' && (child.type === 'komponen' || child.type === 'banten')) {
      setMessage('Bahan tidak bisa disusun oleh Komponen/Banten');
      return;
    }
    const { error } = await supabase.from('banten_relations').insert({
      parent_id: selectedEntity.id,
      child_id: child.id,
    });
    if (error) setMessage(`Error: ${error.message}`);
    else {
      fetchRelations();
      setChildSearch('');
      setChildResults([]);
      setShowChildResults(false);
      setMessage(`Relasi ditambahkan: ${selectedEntity.name} → ${child.name}`);
    }
  };

  const fetchRelations = async () => {
    if (!selectedEntity) return;
    const { data: rels } = await supabase
      .from('banten_relations')
      .select('id, parent_id, child_id, child:banten_entities!child_id(*)')
      .eq('parent_id', selectedEntity.id);
    setRelations([{ parent: selectedEntity, children: (rels?.map(r => r.child) as unknown as Entity[]) || [] }]);
  };

  const removeRelation = async (childId: string) => {
    if (!selectedEntity) return;
    const { error } = await supabase
      .from('banten_relations')
      .delete()
      .eq('parent_id', selectedEntity.id)
      .eq('child_id', childId);
    if (error) setMessage(`Error: ${error.message}`);
    else {
      fetchRelations();
      setMessage('Relasi dihapus');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-nanum-myeongjo font-bold text-[#2C2C2D] mb-8">Manajemen Hierarki & Relasi Banten</h1>

        {/* Entitas Utama Builder */}
        <div className="bg-white border border-[#EAEAE6] rounded-2xl shadow-sm p-6 mb-8">
          <h2 className="text-xl font-nanum-myeongjo font-semibold text-[#2C2C2D] mb-4">Pilih / Buat Entitas Utama</h2>

          <div className="mb-4">
            <label className="block text-sm font-outfit font-medium text-[#535353] mb-2">Cari Entitas</label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchEntities(e.target.value, searchType);
                }}
                onFocus={() => searchEntities(searchQuery, searchType)}
                className="w-full pl-4 pr-32 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                placeholder="Ketik nama Banten/Komponen/Bahan..."
              />
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value as EntityType)}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white border-none focus:ring-2 focus:ring-[#2C2C2D] text-sm font-outfit"
              >
                <option value="banten">Banten</option>
                <option value="komponen">Komponen</option>
                <option value="bahan">Bahan</option>
              </select>
            </div>

            {showSearchResults && searchResults.length > 0 && (
              <div className="mt-2 absolute z-10 w-full bg-white border border-[#EAEAE6] rounded-lg shadow-lg max-h-60 overflow-auto">
                {searchResults.map(e => (
                  <button
                    key={e.id}
                    onClick={() => handleEntitySelect(e)}
                    className="w-full text-left px-4 py-3 hover:bg-[#FAFAF8] flex justify-between items-center border-b border-[#EAEAE6] last:border-0"
                  >
                    <span className="font-outfit">{e.name}</span>
                    <span className={`text-xs font-outfit font-medium px-2 py-0.5 rounded-full ${typeColors[e.type]}`}>{typeLabels[e.type]}</span>
                  </button>
                ))}
              </div>
            )}

            {selectedEntity && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="font-outfit font-medium text-[#2C2C2D]">{selectedEntity.name}</p>
                <p className="text-sm font-outfit text-[#535353]">
                  <span className={`text-xs font-outfit font-medium px-2 py-0.5 rounded-full ${typeColors[selectedEntity.type]}`}>{typeLabels[selectedEntity.type]}</span>
                  {isCreating ? ' (baru dibuat)' : ' (sudah ada)'}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-[#EAEAE6]">
            <label className="block text-sm font-outfit font-medium text-[#535353] mb-2">Atau buat entitas baru</label>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                value={newEntityName}
                onChange={(e) => setNewEntityName(e.target.value)}
                placeholder="Nama entitas baru"
                className="px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
              />
              <select
                value={newEntityType}
                onChange={(e) => setNewEntityType(e.target.value as EntityType)}
                className="px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
              >
                <option value="banten">Banten</option>
                <option value="komponen">Komponen</option>
                <option value="bahan">Bahan</option>
              </select>
              <button
                onClick={() => setIsCreating(true)}
                className="px-4 py-3 bg-[#2C2C2D] text-white rounded-lg hover:bg-[#535353] transition font-outfit text-sm font-medium"
              >
                Buat Baru
              </button>
            </div>
            {isCreating && (
              <div className="mt-4 space-y-4 border-t border-[#EAEAE6] pt-4">
                <textarea
                  value={newEntityDesc}
                  onChange={(e) => setNewEntityDesc(e.target.value)}
                  placeholder="Deskripsi (opsional)"
                  className="w-full px-4 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                  rows={2}
                />
                <div className="flex gap-3">
                  <button onClick={createEntity} disabled={loading} className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-outfit text-sm font-medium disabled:opacity-50">
                    Simpan Entitas Baru
                  </button>
                  <button onClick={() => setIsCreating(false)} className="px-6 py-3 border border-[#EAEAE6] text-[#2C2C2D] rounded-lg hover:bg-[#FAFAF8] transition font-outfit text-sm font-medium">
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tambah Penyusun */}
        {selectedEntity && (
          <div className="bg-white border border-[#EAEAE6] rounded-2xl shadow-sm p-6 mb-8">
            <h2 className="text-xl font-nanum-myeongjo font-semibold text-[#2C2C2D] mb-4">
              Tambah Penyusun untuk <span className="text-[#2C2C2D] font-outfit">{selectedEntity.name}</span>
            </h2>
            <div className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  value={childSearch}
                  onChange={(e) => {
                    setChildSearch(e.target.value);
                    searchChildEntities(e.target.value, childType);
                  }}
                  onFocus={() => searchChildEntities(childSearch, childType)}
                  className="w-full pl-4 pr-32 py-3 border border-[#EAEAE6] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] focus:border-[#2C2C2D] font-outfit text-sm"
                  placeholder="Cari bahan/komponen/banten penyusun..."
                />
                <select
                  value={childType}
                  onChange={(e) => setChildType(e.target.value as EntityType)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white border-none focus:ring-2 focus:ring-[#2C2C2D] text-sm font-outfit"
                >
                  <option value="bahan">Bahan</option>
                  <option value="komponen">Komponen</option>
                  <option value="banten">Banten</option>
                </select>
              </div>
              {showChildResults && childResults.length > 0 && (
                <div className="mt-2 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {childResults.map(e => (
                    <button
                      key={e.id}
                      onClick={() => addChild(e)}
                      className="px-4 py-3 border border-[#EAEAE6] rounded-lg hover:bg-[#FAFAF8] text-left flex justify-between items-center text-sm font-outfit transition"
                    >
                      <span>{e.name}</span>
                      <span className={`text-xs font-outfit font-medium px-2 py-0.5 rounded-full ${typeColors[e.type]}`}>{typeLabels[e.type]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Inspeksi Dua Arah & Pohon Hierarki */}
        {selectedEntity && relations.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Tersusun Dari */}
            <div className="bg-white border border-[#EAEAE6] rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-nanum-myeongjo font-semibold text-[#2C2C2D] mb-4 flex items-center gap-2">
                <span className="text-xs font-outfit font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-800">Tersusun Dari</span>
                <span className="font-outfit text-sm text-[#535353]">({relations[0].children.length} item)</span>
              </h2>
              <ul className="space-y-2">
                {relations[0].children.map((child: Entity) => (
                  <li key={child.id} className="flex items-center justify-between p-3 bg-[#FAFAF8] rounded-lg border border-[#EAEAE6]">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-outfit font-medium px-2 py-0.5 rounded-full ${typeColors[child.type]}`}>{typeLabels[child.type]}</span>
                      <span className="font-outfit text-[#2C2C2D]">{child.name}</span>
                    </div>
                    <button
                      onClick={() => removeRelation(child.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-outfit font-medium"
                    >
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dapat Membuat */}
            <div className="bg-white border border-[#EAEAE6] rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-nanum-myeongjo font-semibold text-[#2C2C2D] mb-4 flex items-center gap-2">
                <span className="text-xs font-outfit font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">Dapat Membuat</span>
              </h2>
              <p className="font-outfit text-[#535353] text-sm">Fitur ini menampilkan entitas lain yang menggunakan entitas ini sebagai penyusun.</p>
              <div className="mt-4 p-4 bg-[#FAFAF8] border border-[#EAEAE6] rounded-lg">
                <p className="font-outfit text-sm text-[#535353] text-center">Coming Soon</p>
              </div>
            </div>
          </div>
        )}

        {message && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800 font-outfit text-sm">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
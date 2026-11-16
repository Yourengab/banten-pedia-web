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
      return;
    }
    let q = supabase.from('banten_entities').select('*').ilike('name', `%${query}%`);
    if (type) q = q.eq('type', type);
    const { data } = await q;
    setSearchResults(data || []);
    setShowSearchResults(true);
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
    if (selectedEntity.type === 'bahan' && child.type !== 'bahan') {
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
    else fetchRelations();
  };

  const typeLabels: Record<EntityType, string> = { bahan: 'Bahan', komponen: 'Komponen', banten: 'Banten' };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Manajemen Hierarki & Relasi Banten</h1>

        {/* Entitas Utama Builder */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Pilih / Buat Entitas Utama</h2>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Cari Entitas</label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchEntities(e.target.value, searchType);
                }}
                onFocus={() => searchEntities(searchQuery, searchType)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Ketik nama Banten/Komponen/Bahan..."
              />
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value as EntityType)}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white border-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="banten">Banten</option>
                <option value="komponen">Komponen</option>
                <option value="bahan">Bahan</option>
              </select>
            </div>

            {showSearchResults && searchResults.length > 0 && (
              <div className="mt-2 absolute z-10 bg-white border border-gray-300 rounded-md w-full max-h-60 overflow-auto">
                {searchResults.map(e => (
                  <button
                    key={e.id}
                    onClick={() => handleEntitySelect(e)}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 flex justify-between"
                  >
                    <span>{e.name}</span>
                    <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded">{typeLabels[e.type]}</span>
                  </button>
                ))}
              </div>
            )}

            {selectedEntity && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
                <p className="font-medium">{selectedEntity.name}</p>
                <p className="text-sm text-gray-600">
                  {typeLabels[selectedEntity.type]} {isCreating ? '(baru dibuat)' : '(sudah ada)'}
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t">
            <label className="block text-sm font-medium text-gray-700 mb-1">Atau buat entitas baru</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                value={newEntityName}
                onChange={(e) => setNewEntityName(e.target.value)}
                placeholder="Nama entitas baru"
                className="px-4 py-2 border border-gray-300 rounded-md"
              />
              <select
                value={newEntityType}
                onChange={(e) => setNewEntityType(e.target.value as EntityType)}
                className="px-4 py-2 border border-gray-300 rounded-md"
              >
                <option value="banten">Banten</option>
                <option value="komponen">Komponen</option>
                <option value="bahan">Bahan</option>
              </select>
              <button
                onClick={() => setIsCreating(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Buat Baru
              </button>
            </div>
            {isCreating && (
              <div className="mt-4 space-y-4">
                <textarea
                  value={newEntityDesc}
                  onChange={(e) => setNewEntityDesc(e.target.value)}
                  placeholder="Deskripsi (opsional)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                  rows={2}
                />
                <div className="flex gap-2">
                  <button onClick={createEntity} disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50">
                    Simpan Entitas Baru
                  </button>
                  <button onClick={() => setIsCreating(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tambah Penyusun */}
        {selectedEntity && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Tambah Penyusun untuk <span className="text-indigo-600">{selectedEntity.name}</span></h2>
            <div className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  value={childSearch}
                  onChange={(e) => {
                    setChildSearch(e.target.value);
                    searchEntities(e.target.value, childType);
                    setChildResults(searchResults);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="Cari bahan/komponen/banten penyusun..."
                />
                <select
                  value={childType}
                  onChange={(e) => setChildType(e.target.value as EntityType)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white border-none focus:ring-2 focus:ring-indigo-500 text-sm"
                >
                  <option value="bahan">Bahan</option>
                  <option value="komponen">Komponen</option>
                  <option value="banten">Banten</option>
                </select>
              </div>
              {childResults.length > 0 && (
                <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">
                  {childResults.map(e => (
                    <button
                      key={e.id}
                      onClick={() => addChild(e)}
                      className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md hover:bg-gray-100 text-left flex justify-between text-sm"
                    >
                      <span>{e.name}</span>
                      <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded">{typeLabels[e.type]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Inspeksi Dua Arah & Pohon Hierarki */}
        {selectedEntity && relations.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Tersusun Dari */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-sm">Tersusun Dari</span>
                {relations[0].children.length} item
              </h2>
              <ul className="space-y-2">
                {relations[0].children.map((child: Entity) => (
                  <li key={child.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded">{typeLabels[child.type]}</span>
                      <span>{child.name}</span>
                    </div>
                    <button
                      onClick={() => removeRelation(child.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Hapus
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Dapat Membuat */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-sm">Dapat Membuat</span>
              </h2>
              <p className="text-gray-500 text-sm">Fitur ini menampilkan entitas lain yang menggunakan entitas ini sebagai penyusun.</p>
            </div>
          </div>
        )}

        {message && (
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md text-yellow-800">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
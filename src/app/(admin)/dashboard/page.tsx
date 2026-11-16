'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

type EntityType = 'bahan' | 'komponen' | 'banten';

interface Entity {
  id: string;
  name: string;
  type: EntityType;
  description?: string;
  image_url?: string;
}

export default function MainDashboard() {
  const router = useRouter();
  const [entities, setEntities] = useState<Entity[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<EntityType>('banten');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    fetchEntities();
  }, []);

  const fetchEntities = async () => {
    const { data } = await supabase.from('banten_entities').select('*').order('created_at', { ascending: false });
    if (data) setEntities(data);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('File harus berupa gambar');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran file maksimal 5MB');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('banten-images')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return null;
    }

    const { data } = supabase.storage.from('banten-images').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const [editItem, setEditItem] = useState<Entity | null>(null);

  const openEditModal = (item: Entity) => {
    setEditItem(item);
    setName(item.name);
    setType(item.type);
    setDescription(item.description || '');
    setImagePreview(item.image_url || null);
    setIsModalOpen(true);
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    let imageUrl = editItem ? editItem.image_url : null;

    if (imageFile) {
      setUploading(true);
      imageUrl = await uploadImage(imageFile);
      setUploading(false);
      if (!imageUrl) {
        alert('Gagal mengupload gambar');
        setLoading(false);
        return;
      }
    }

    if (editItem) {
      const { error } = await supabase.from('banten_entities')
        .update({ name, type, description, image_url: imageUrl })
        .eq('id', editItem.id);
      if (error) alert(`Error: ${error.message}`);
    } else {
      const { error } = await supabase.from('banten_entities').insert({
        name, type, description, image_url: imageUrl
      });
      if (error) alert(`Error: ${error.message}`);
    }

    setIsModalOpen(false);
    resetForm();
    fetchEntities();
    setLoading(false);
  };

  const resetForm = () => {
    setName(''); setDescription(''); setImageFile(null); setImagePreview(null); setEditItem(null); setType('banten');
  };


  const deleteEntity = async (id: string) => {
    if (!confirm('Hapus item ini?')) return;
    await supabase.from('banten_entities').delete().eq('id', id);
    fetchEntities();
  };

  const typeLabels: Record<EntityType, string> = { bahan: 'Bahan', komponen: 'Komponen', banten: 'Banten' };
  const typeColors: Record<EntityType, string> = {
    bahan: 'bg-green-100 text-green-800',
    komponen: 'bg-blue-100 text-blue-800',
    banten: 'bg-purple-100 text-purple-800',
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-nanum-myeongjo font-bold text-[#2C2C2D]">Main Item Dashboard</h1>
          <p className="font-outfit text-sm text-[#535353] mt-1">Kelola data Banten, Komponen, dan Bahan dasar</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="bg-[#2C2C2D] text-white px-4 py-2.5 rounded-xl text-sm font-outfit font-medium hover:bg-[#535353] transition shadow-sm whitespace-nowrap"
        >
          + Tambah Item Baru
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
        {entities.map(item => (
          <div key={item.id} className="border border-[#EAEAE6] rounded-2xl p-4 bg-white shadow-sm hover:shadow-md transition flex flex-col justify-between cursor-pointer group" onClick={() => router.push(`/detail/${item.id}`)}>
            <div>
              <div className="relative w-full h-40 bg-[#FAFAF8] rounded-xl mb-4 overflow-hidden border border-[#EAEAE6]">
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-[#535353] font-outfit">Tanpa Gambar</div>
                )}
                <span className={`absolute top-2 right-2 text-xs font-outfit font-medium px-2.5 py-1 rounded-full ${typeColors[item.type]}`}>
                  {typeLabels[item.type]}
                </span>
              </div>
              <h3 className="font-outfit font-bold text-[#2C2C2D] text-lg mb-1 group-hover:text-indigo-600 transition line-clamp-1">{item.name}</h3>
              <p className="text-sm text-[#535353] font-outfit mb-4 line-clamp-2">{item.description || 'Tidak ada deskripsi.'}</p>
            </div>
            <div className="flex gap-2 border-t border-[#EAEAE6] pt-3 mt-auto" onClick={(e) => e.stopPropagation()}>
              <button 
                onClick={() => openEditModal(item)}
                className="flex-1 text-center text-xs font-outfit font-medium bg-[#FAFAF8] border border-[#EAEAE6] text-[#2C2C2D] py-2 rounded-lg hover:bg-[#EAEAE6] transition"
              >
                Edit
              </button>
              <button onClick={() => deleteEntity(item.id)} className="text-xs font-outfit font-medium text-red-600 px-3 py-2 border border-red-100 bg-red-50 rounded-lg hover:bg-red-100 transition">
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Popup Form Tambah Item */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#EAEAE6] shadow-xl">
            <h2 className="text-2xl font-nanum-myeongjo font-bold text-[#2C2C2D] mb-4">
              {editItem ? 'Edit Item' : 'Tambah Item Baru'}
            </h2>
            <form onSubmit={handleCreateOrUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-outfit font-medium text-[#535353] mb-1">Nama Item</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D]"
                  placeholder="Contoh: Banten Sodan, Tamas, Janur"
                />
              </div>

              <div>
                <label className="block text-sm font-outfit font-medium text-[#535353] mb-1">Tipe Entitas</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as EntityType)}
                  className="w-full px-4 py-2.5 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D] bg-white"
                >
                  <option value="banten">Banten (Sarana Utuh)</option>
                  <option value="komponen">Komponen (Wadah/Bentuk Dasar)</option>
                  <option value="bahan">Bahan (Material Dasar)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-outfit font-medium text-[#535353] mb-1">Gambar</label>
                <div className="border-2 border-dashed border-[#EAEAE6] rounded-xl p-4">
                  {imagePreview ? (
                    <div className="relative">
                      <img src={imagePreview} alt="Preview" className="w-full h-40 object-cover rounded-lg mb-2" />
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview(null);
                        }}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center justify-center text-center">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                        id="image-upload"
                      />
                      <svg className="w-10 h-10 text-[#535353] mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="font-outfit text-sm text-[#535353]">Klik atau drag gambar di sini</p>
                      <p className="font-outfit text-xs text-[#999]">PNG, JPG maksimal 5MB</p>
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-outfit font-medium text-[#535353] mb-1">Deskripsi</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-[#EAEAE6] rounded-xl font-outfit text-sm focus:outline-none focus:ring-2 focus:ring-[#2C2C2D]"
                  placeholder="Penjelasan singkat mengenai item ini..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#EAEAE6]">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetForm();
                  }}
                  className="px-4 py-2.5 border border-[#EAEAE6] rounded-xl font-outfit text-sm text-[#535353] hover:bg-[#FAFAF8] transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading || uploading}
                  className="px-5 py-2.5 bg-[#2C2C2D] text-white rounded-xl font-outfit text-sm font-medium hover:bg-[#535353] transition disabled:opacity-50"
                >
                  {uploading ? 'Mengupload...' : loading ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
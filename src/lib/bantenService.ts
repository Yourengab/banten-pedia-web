import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

export async function searchEntities(query: string, type?: string) {
  let q = supabase.from('banten_entities').select('*').ilike('name', `%${query}%`);
  if (type) q = q.eq('type', type);
  return await q;
}

export async function upsertEntity(name: string, type: string, description?: string) {
  return await supabase.from('banten_entities').upsert({ name, type, description }).select().single();
}

export async function addCompositionRelation(parent_id: string, child_id: string, notes?: string) {
  return await supabase.from('banten_relations').insert({ parent_id, child_id, notes });
}

export async function getEntityBidirectionalDetail(entityId: string) {
  const { data: entity } = await supabase.from('banten_entities').select('*').eq('id', entityId).single();
  const { data: madeOf } = await supabase.from('banten_relations').select('child_id, child:banten_entities!child_id(name, type)').eq('parent_id', entityId);
  const { data: usedIn } = await supabase.from('banten_relations').select('parent_id, parent:banten_entities!parent_id(name, type)').eq('child_id', entityId);
  const { data: hierarchy } = await supabase.rpc('get_banten_hierarchy', { root_id: entityId });
  
  return { entity, madeOf, usedIn, hierarchy };
}

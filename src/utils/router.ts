/**
 * Dynamic entity routing mapping for BantenPedia entities.
 */
export const ENTITY_ROUTES: Record<string, string> = {
  banten: '/banten',
  komponen: '/komponen',
  bahan: '/bahan',
};

/**
 * Returns the URL path for an entity type and ID.
 * Defaults to `/banten/${id}` if type is unknown.
 */
export function getEntityRoute(type: string, id: string): string {
  const normalizedType = (type || '').toLowerCase().trim();
  const basePath = ENTITY_ROUTES[normalizedType] || `/${normalizedType || 'banten'}`;
  return `${basePath}/${id}`;
}

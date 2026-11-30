import { environment } from '../../../environments/environment';

export function resolveImageUrl(url?: string | null): string {
  const placeholder = 'https://placehold.co/200x200?text=Producto';

  if (!url?.trim()) return placeholder;

  const backendOrigin = new URL(environment.apiUrl).origin;

  // Corregir URLs antiguas que apuntan a localhost
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/|$)/i.test(url)) {
    return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/|$)/i, backendOrigin);
  }

  // Mantener URLs externas válidas
  if (/^https?:\/\//i.test(url)) return url;

  // Resolver rutas relativas del backend
  return `${backendOrigin}/${url.replace(/^\/+/, '')}`;
}

/**
 * Resolves a file inside `public/` cleanly across:
 * - dev root & preview links (`/?side=bhavya`, `/Bhavya/`, `/Rajvi/`)
 * - GitHub Pages project subpaths (`/wedding-invite/Bhavya/`, `/wedding-invite/Rajvi/`)
 */
export function resolvePublicAssetUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  if (typeof window === 'undefined') {
    return `./${clean}`;
  }
  const path = window.location.pathname;
  const sideMatch = path.match(/^(.*)\/(bhavya|rajvi)(\/|$)/i);
  const base = sideMatch
    ? `${sideMatch[1]}/`
    : path.endsWith('/')
      ? path
      : path.replace(/[^/]*$/, '');
  return `${base}${clean}`;
}

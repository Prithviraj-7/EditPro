import type { RouteMeta } from '../config/routes';

function upsertMeta(selector: string, attrName: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeoMeta(meta: RouteMeta): void {
  document.title = meta.title;
  const canonicalUrl = `${window.location.origin}${meta.canonicalPath}`;

  upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  const jsonLd = document.getElementById('editpro-jsonld');
  if (jsonLd) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': meta.schemaType || 'WebPage',
      name: meta.title,
      description: meta.description,
      url: canonicalUrl,
      publisher: {
        '@type': 'Person',
        name: 'EditPro',
      },
    };
    jsonLd.textContent = JSON.stringify(schema);
  }
}

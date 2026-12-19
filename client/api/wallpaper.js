// Vercel Serverless Function: /api/wallpaper
// Keeps Unsplash & Pexels API keys strictly off the client.
// Supports:
//   GET  /api/wallpaper?provider=unsplash|pexels&category=mixed|nature|space|ocean|architecture&dayIndex=123&w=1920
//   POST /api/wallpaper?action=download&target=<unsplash_download_location>
//
// Required env vars on Vercel:
//   UNSPLASH_ACCESS_KEY   (free: https://unsplash.com/developers)
//   PEXELS_API_KEY        (optional alternative: https://www.pexels.com/api/)

const CATEGORY_QUERIES = {
  mixed: 'calm minimal landscape mountains ocean space architecture',
  nature: 'minimal mountains forest lake landscape calm',
  space: 'night sky milky way aurora nebula stars',
  ocean: 'calm ocean waves coastal horizon dusk',
  architecture: 'minimalist modern architecture concrete glass daylight',
};

const cache = new Map();
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');

  // Unsplash download-location tracking (required by Unsplash API guidelines)
  if (req.method === 'POST' && req.query.action === 'download') {
    const target = req.query.target;
    const key = process.env.UNSPLASH_ACCESS_KEY;
    if (!target || !key || !String(target).startsWith('https://api.unsplash.com/')) {
      return res.status(204).end();
    }
    try {
      await fetch(target, { headers: { Authorization: `Client-ID ${key}` } });
    } catch {
      // Best-effort tracking
    }
    return res.status(204).end();
  }

  const provider = String(req.query.provider || 'unsplash').toLowerCase();
  const category = String(req.query.category || 'mixed').toLowerCase();
  const dayIndex = Math.max(0, Number(req.query.dayIndex) || 0);
  const width = Math.min(2560, Math.max(640, Number(req.query.w) || 1920));
  const query = CATEGORY_QUERIES[category] || CATEGORY_QUERIES.mixed;
  const cacheKey = `${provider}:${category}`;

  try {
    let items = null;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
      items = cached.items;
    }

    if (!items) {
      if (provider === 'pexels') {
        const key = process.env.PEXELS_API_KEY;
        if (!key) return res.status(503).json({ error: 'PEXELS_API_KEY not configured' });
        const apiRes = await fetch(
          `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&orientation=landscape&per_page=30`,
          { headers: { Authorization: key } }
        );
        if (!apiRes.ok) return res.status(apiRes.status).json({ error: 'Pexels API error' });
        const json = await apiRes.json();
        items = (json.photos || []).map((p) => ({
          id: `pexels-${p.id}`,
          title: p.alt || 'Daily Wallpaper',
          category,
          baseUrl: p.src?.large2x || p.src?.original,
          thumbUrl: p.src?.medium || p.src?.small,
          avgColor: p.avg_color || '#1b2845',
          photographer: p.photographer || '',
          photographerUrl: p.photographer_url || '',
          photoUrl: p.url || '',
          provider: 'pexels',
        }));
      } else {
        const key = process.env.UNSPLASH_ACCESS_KEY;
        if (!key) return res.status(503).json({ error: 'UNSPLASH_ACCESS_KEY not configured' });
        const apiRes = await fetch(
          `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&orientation=landscape&content_filter=high&per_page=30`,
          { headers: { Authorization: `Client-ID ${key}` } }
        );
        if (!apiRes.ok) return res.status(apiRes.status).json({ error: 'Unsplash API error' });
        const json = await apiRes.json();
        items = (json.results || []).map((p) => ({
          id: `unsplash-${p.id}`,
          title: p.alt_description || p.description || 'Daily Wallpaper',
          category,
          baseUrl: p.urls?.raw,
          thumbUrl: p.urls?.thumb,
          avgColor: p.color || '#1b2845',
          photographer: p.user?.name || '',
          photographerUrl: p.user?.links?.html
            ? `${p.user.links.html}?utm_source=httptechnex&utm_medium=referral`
            : '',
          photoUrl: p.links?.html
            ? `${p.links.html}?utm_source=httptechnex&utm_medium=referral`
            : '',
          downloadLocation: p.links?.download_location || '',
          provider: 'unsplash',
        }));
      }

      if (!items.length) return res.status(404).json({ error: 'No wallpapers found' });
      cache.set(cacheKey, { items, at: Date.now() });
    }

    const picked = items[dayIndex % items.length];
    const url =
      picked.provider === 'unsplash' && picked.baseUrl
        ? `${picked.baseUrl}&auto=format&fit=crop&w=${width}&q=80`
        : picked.baseUrl;

    return res.status(200).json({ ...picked, url });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Wallpaper proxy error' });
  }
}

// YouTube URL parser, privacy-friendly nocookie embed helpers, oEmbed metadata fetcher,
// and optional YouTube Data API v3 playlist importer.

/**
 * Extracts a YouTube video ID from watch, youtu.be, shorts, or embed URLs.
 */
export function extractYouTubeVideoId(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;

  try {
    const u = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = u.hostname.replace(/^www\./, '').replace(/^m\./, '');

    if (host === 'youtu.be') {
      const id = u.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') {
        const v = u.searchParams.get('v');
        return v && /^[a-zA-Z0-9_-]{11}$/.test(v) ? v : null;
      }
      const match = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([a-zA-Z0-9_-]{11})/);
      if (match) return match[1];
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Extracts a YouTube playlist ID from a URL or raw ID.
 */
export function extractYouTubePlaylistId(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (/^(PL|UU|FL|RD|OL)[a-zA-Z0-9_-]{10,}$/.test(trimmed)) return trimmed;

  try {
    const u = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const list = u.searchParams.get('list');
    if (list && /^[a-zA-Z0-9_-]{10,}$/.test(list)) return list;
  } catch {
    return null;
  }
  return null;
}

export function getYouTubeThumbnail(videoId, quality = 'hqdefault') {
  if (!videoId) return null;
  return `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;
}

/**
 * Fetches video title & author from YouTube's free oEmbed endpoint (no API key needed).
 */
export async function fetchVideoMetadata(videoIdOrUrl) {
  const id = extractYouTubeVideoId(videoIdOrUrl);
  if (!id) return null;
  const watchUrl = `https://www.youtube.com/watch?v=${id}`;
  try {
    const res = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`);
    if (!res.ok) return null;
    const data = await res.json();
    return {
      videoId: id,
      title: data.title || '',
      author: data.author_name || '',
      thumbnail: data.thumbnail_url || getYouTubeThumbnail(id),
    };
  } catch {
    return {
      videoId: id,
      title: '',
      author: '',
      thumbnail: getYouTubeThumbnail(id),
    };
  }
}

/**
 * Optional YouTube Data API v3 playlist importer (uses VITE_YOUTUBE_API_KEY if configured).
 * Returns null if no key is configured so the caller can gracefully degrade to embedded playlist.
 */
export async function importPlaylistVideos(playlistId, maxResults = 50) {
  const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!apiKey) return { configured: false, items: [] };

  const items = [];
  let pageToken = '';

  try {
    do {
      const url = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
      url.searchParams.set('part', 'snippet');
      url.searchParams.set('maxResults', String(Math.min(50, maxResults)));
      url.searchParams.set('playlistId', playlistId);
      url.searchParams.set('key', apiKey);
      if (pageToken) url.searchParams.set('pageToken', pageToken);

      const res = await fetch(url.toString());
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || `YouTube API error (${res.status})`);
      }
      const data = await res.json();
      for (const item of data.items || []) {
        const videoId = item.snippet?.resourceId?.videoId;
        const title = item.snippet?.title;
        if (videoId && title && title !== 'Private video' && title !== 'Deleted video') {
          items.push({
            videoId,
            title,
            position: item.snippet?.position ?? items.length,
            thumbnail:
              item.snippet?.thumbnails?.medium?.url || getYouTubeThumbnail(videoId),
          });
        }
      }
      pageToken = data.nextPageToken || '';
    } while (pageToken && items.length < maxResults);

    return { configured: true, items };
  } catch (error) {
    return { configured: true, error: error.message, items: [] };
  }
}

/**
 * Loads the YouTube IFrame API script once and resolves with window.YT.
 */
let ytPromise = null;
export function loadYouTubeIframeAPI() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytPromise) return ytPromise;

  ytPromise = new Promise((resolve, reject) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) prevReady();
      resolve(window.YT);
    };

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytPromise = null;
        reject(new Error('Failed to load YouTube IFrame API'));
      };
      document.head.appendChild(script);
    }
  });

  return ytPromise;
}

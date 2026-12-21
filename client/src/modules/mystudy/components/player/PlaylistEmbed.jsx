export function PlaylistEmbed({ playlistId, title = 'YouTube Playlist' }) {
  if (!playlistId) return null;
  const src = `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}&rel=0&modestbranding=1`;

  return (
    <div
      className="w-full aspect-video rounded-[24px] overflow-hidden bg-black"
      style={{ boxShadow: 'var(--shadow-lg)' }}
    >
      <iframe
        src={src}
        title={title}
        className="w-full h-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}

export default PlaylistEmbed;

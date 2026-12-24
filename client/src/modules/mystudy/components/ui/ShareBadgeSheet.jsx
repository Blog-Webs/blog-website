import { useEffect, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Image as ImageIcon, Share2 } from 'lucide-react';
import Sheet from './Sheet';
import Button from './Button';
import SegmentedControl from './SegmentedControl';
import { canvasToBlob, renderBadgeShareCanvas, triggerPngDownload } from '../../data/shareImage';

/**
 * Share sheet for badges & achievements.
 * Generates 1080x1080 (Instagram/WhatsApp) and 1200x630 (LinkedIn/X) PNGs in the browser.
 */
export function ShareBadgeSheet({
  isOpen,
  onClose,
  badge,
  ownerName = '',
  shareUrl = '',
}) {
  const [format, setFormat] = useState('square'); // 'square' | 'landscape'
  const [styleTheme, setStyleTheme] = useState('dark'); // 'dark' | 'light'
  const [previewUrl, setPreviewUrl] = useState('');
  const [canvasRef, setCanvasRef] = useState(null);
  const [copied, setCopied] = useState('');

  const resolvedUrl = shareUrl || (typeof window !== 'undefined' ? window.location.href : 'https://httptechnex.online/mystudy');
  const shareText = badge
    ? `I just earned the "${badge.title}" badge on MyStudy! 🚀`
    : `Check out my study profile on MyStudy!`;

  useEffect(() => {
    if (!isOpen || !badge) return undefined;
    let active = true;
    renderBadgeShareCanvas({
      title: badge.title,
      subtitle: badge.desc || 'MyStudy Milestone',
      tier: badge.tier || 'gold',
      dateLabel: badge.dateLabel || '',
      ownerName,
      shareUrl: resolvedUrl,
      format,
      theme: styleTheme,
      isMonthly: Boolean(badge.isMonthly),
      monthShort: badge.monthShort || '',
      yearLabel: badge.year || '',
    }).then((canvas) => {
      if (!active) return;
      setCanvasRef(canvas);
      setPreviewUrl(canvas.toDataURL('image/png'));
    });
    return () => {
      active = false;
    };
  }, [isOpen, badge, ownerName, resolvedUrl, format, styleTheme]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(resolvedUrl);
      setCopied('link');
      setTimeout(() => setCopied(''), 2000);
    } catch {
      // ignore
    }
  };

  const handleCopyImage = async () => {
    if (!canvasRef) return;
    try {
      const blob = await canvasToBlob(canvasRef);
      if (blob && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopied('image');
        setTimeout(() => setCopied(''), 2000);
      }
    } catch {
      if (canvasRef) triggerPngDownload(canvasRef, `mystudy-${badge?.id || 'badge'}.png`);
    }
  };

  const handleNativeShare = async () => {
    if (!canvasRef) return;
    try {
      const blob = await canvasToBlob(canvasRef);
      const file = blob ? new File([blob], `mystudy-${badge?.id || 'badge'}.png`, { type: 'image/png' }) : null;
      if (navigator.share) {
        if (file && navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: badge?.title, text: shareText, url: resolvedUrl, files: [file] });
        } else {
          await navigator.share({ title: badge?.title, text: shareText, url: resolvedUrl });
        }
      } else {
        await handleCopyLink();
      }
    } catch {
      // user cancelled
    }
  };

  const encodedUrl = encodeURIComponent(resolvedUrl);
  const encodedText = encodeURIComponent(shareText);
  const socials = [
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
    { label: 'X', href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}` },
    { label: 'WhatsApp', href: `https://wa.me/?text=${encodedText}%20${encodedUrl}` },
    { label: 'Telegram', href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
  ];

  return (
    <Sheet
      isOpen={isOpen}
      onClose={onClose}
      title={badge ? `Share "${badge.title}"` : 'Share Achievement'}
      subtitle="Generate a share card PNG for LinkedIn, X, Instagram, or WhatsApp."
    >
      <div className="space-y-4">
        {/* Format & theme controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedControl
            layoutId="ms-share-format"
            size="sm"
            value={format}
            onChange={setFormat}
            options={[
              { value: 'square', label: '1080×1080' },
              { value: 'landscape', label: '1200×630' },
            ]}
          />
          <SegmentedControl
            layoutId="ms-share-theme"
            size="sm"
            value={styleTheme}
            onChange={setStyleTheme}
            options={[
              { value: 'dark', label: 'Dark' },
              { value: 'light', label: 'Light' },
            ]}
          />
        </div>

        {/* Live canvas preview */}
        <div
          className="rounded-[18px] overflow-hidden flex items-center justify-center p-2"
          style={{ background: 'var(--fill)', minHeight: 200 }}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Share card preview"
              className="max-h-[280px] w-auto rounded-[12px] shadow-md"
            />
          ) : (
            <div className="h-[220px] w-full rounded-[12px] ms-skeleton" />
          )}
        </div>

        {/* Primary actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <Button size="sm" onClick={handleNativeShare}>
            <Share2 size={14} /> Share
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => canvasRef && triggerPngDownload(canvasRef, `mystudy-${badge?.id || 'badge'}.png`)}
          >
            <Download size={14} /> PNG
          </Button>
          <Button size="sm" variant="secondary" onClick={handleCopyImage}>
            {copied === 'image' ? <Check size={14} /> : <ImageIcon size={14} />}
            {copied === 'image' ? 'Copied' : 'Copy Img'}
          </Button>
          <Button size="sm" variant="secondary" onClick={handleCopyLink}>
            {copied === 'link' ? <Check size={14} /> : <Copy size={14} />}
            {copied === 'link' ? 'Copied' : 'Copy Link'}
          </Button>
        </div>

        {/* Direct social links */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-opacity hover:opacity-80"
                style={{ background: 'var(--fill)', color: 'var(--text)' }}
              >
                {s.label} <ExternalLink size={11} />
              </a>
            ))}
          </div>
          <p className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
            Tip: On desktop, download or copy the PNG above and attach it manually when posting to LinkedIn, X, or Instagram.
          </p>
        </div>
      </div>
    </Sheet>
  );
}

export default ShareBadgeSheet;

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Download, Heart, RefreshCw } from 'lucide-react';
import { downloadQuoteImage } from '../../data/quotes';

/**
 * Calm, elegant Momentum-style daily motivation quote with hover actions:
 * copy, favourite, "show another" (temporary offset), and share as PNG.
 */
export function DailyQuote({
  quote,
  wallpaper,
  isFavourite = false,
  onToggleFavourite,
  onShowAnother,
  overWallpaper = false,
}) {
  const [copied, setCopied] = useState(false);

  if (!quote?.text) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`"${quote.text}" — ${quote.author || 'Unknown'}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDownload = () => {
    downloadQuoteImage({ quote, wallpaper, filename: `mystudy-quote-${quote.id || 'daily'}.png` });
  };

  return (
    <motion.figure
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="group max-w-2xl mx-auto text-center px-4 pt-6 pb-4 space-y-2.5"
    >
      <blockquote
        className="text-[19px] sm:text-[23px] font-light italic leading-relaxed"
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          color: overWallpaper ? 'rgba(255,255,255,0.96)' : 'var(--text)',
          textShadow: overWallpaper ? '0 2px 14px rgba(0,0,0,0.45)' : 'none',
        }}
      >
        “{quote.text}”
      </blockquote>

      <figcaption
        className="text-[12px] font-semibold tracking-[0.14em] uppercase"
        style={{
          color: overWallpaper ? 'rgba(255,255,255,0.78)' : 'var(--text-secondary)',
          textShadow: overWallpaper ? '0 1px 10px rgba(0,0,0,0.45)' : 'none',
        }}
      >
        — {quote.author || 'Unknown'}
      </figcaption>

      {/* Hover / Focus Actions */}
      <div className="flex items-center justify-center gap-1.5 pt-1 opacity-75 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy quote"
          title="Copy quote"
          className="ms-glass inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] cursor-pointer"
          style={{ color: overWallpaper ? '#fff' : 'var(--text)' }}
        >
          {copied ? <Check size={13} /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>

        {onToggleFavourite && (
          <button
            type="button"
            onClick={() => onToggleFavourite(quote)}
            aria-label={isFavourite ? 'Remove quote from favourites' : 'Favourite this quote'}
            title={isFavourite ? 'Unfavourite quote' : 'Favourite quote'}
            className="ms-glass w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: isFavourite ? '#ff375f' : overWallpaper ? '#fff' : 'var(--text)' }}
          >
            <Heart size={13} fill={isFavourite ? 'currentColor' : 'none'} />
          </button>
        )}

        {onShowAnother && (
          <button
            type="button"
            onClick={onShowAnother}
            aria-label="Show another quote"
            title="Show another quote"
            className="ms-glass w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ color: overWallpaper ? '#fff' : 'var(--text)' }}
          >
            <RefreshCw size={13} />
          </button>
        )}

        <button
          type="button"
          onClick={handleDownload}
          aria-label="Share quote as PNG image"
          title="Download quote as PNG"
          className="ms-glass w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
          style={{ color: overWallpaper ? '#fff' : 'var(--text)' }}
        >
          <Download size={13} />
        </button>
      </div>
    </motion.figure>
  );
}

export default DailyQuote;

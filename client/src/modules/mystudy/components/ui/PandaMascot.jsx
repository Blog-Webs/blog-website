import React, { useEffect, useRef, useState } from 'react';
import pandaWavingSvg from '../../assets/panda-waving.svg';

const PANDA_CONFIG = {
  delayMs: 1000, // Pop up 1 second after page load
  autoHideMs: 0, // Stay until user closes it (0 = stay visible)
};

/**
 * Small animated waving panda that pops up directly from the user's name
 * 1 second after /mystudy loads.
 *
 * Asset path: client/src/modules/mystudy/assets/panda-waving.svg
 * Replace that file to swap the panda artwork.
 */
export function PandaMascot({ firstName = 'Scholar' }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const showTimerRef = useRef(null);
  const unmountTimerRef = useRef(null);

  useEffect(() => {
    const clearAll = () => {
      if (showTimerRef.current) window.clearTimeout(showTimerRef.current);
      if (unmountTimerRef.current) window.clearTimeout(unmountTimerRef.current);
    };

    showTimerRef.current = window.setTimeout(() => {
      setMounted(true);
      // Wait for initial hidden transform to paint before triggering spring pop
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setOpen(true);
        });
      });
    }, PANDA_CONFIG.delayMs);

    return clearAll;
  }, []);

  const handleClose = (e) => {
    e.stopPropagation();
    setOpen(false);
    unmountTimerRef.current = window.setTimeout(() => {
      setMounted(false);
    }, 450);
  };

  if (!mounted) return null;

  return (
    <span className={`ms-panda-pop ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="ms-panda-close"
        onClick={handleClose}
        aria-label="Close panda"
      >
        &times;
      </button>
      <img
        src={pandaWavingSvg}
        alt={`A friendly panda waving to ${firstName}`}
        draggable={false}
      />
    </span>
  );
}

export default PandaMascot;

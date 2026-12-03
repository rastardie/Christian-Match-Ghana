import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface PhotoViewerProps {
  /** Every photo the member has, in profile order. Navigation moves through this list. */
  photos: string[];
  /** The photo the user tapped. Must be one of `photos`; otherwise the first photo is shown. */
  initialUrl: string;
  onClose: () => void;
  /** Accessible name for the dialog, for example "Jane's photos". */
  label?: string;
}

/**
 * Full-size photo viewer. Shows the whole image (object-contain, no cropping) on a dark
 * backdrop, with previous/next controls, keyboard support, and tap-outside-to-close.
 */
const PhotoViewer: React.FC<PhotoViewerProps> = ({ photos, initialUrl, onClose, label = 'Photo viewer' }) => {
  const list = useMemo(() => photos.filter((p) => typeof p === 'string' && p.trim() !== ''), [photos]);
  const [index, setIndex] = useState(() => {
    const found = list.indexOf(initialUrl);
    return found >= 0 ? found : 0;
  });
  const [broken, setBroken] = useState(false);
  const count = list.length;
  const current = list[index];

  const next = () => setIndex((i) => (count ? (i + 1) % count : 0));
  const prev = () => setIndex((i) => (count ? (i - 1 + count) % count : 0));

  useEffect(() => {
    setBroken(false);
  }, [index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight' && count > 1) next();
      if (event.key === 'ArrowLeft' && count > 1) prev();
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
    // next/prev are stable enough for this listener; count is the only dependency that matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, onClose]);

  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={(event) => { event.stopPropagation(); onClose(); }}
        aria-label="Close photo"
        className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
      >
        <X size={22} />
      </button>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); prev(); }}
            aria-label="Previous photo"
            className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <ChevronLeft size={26} />
          </button>
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); next(); }}
            aria-label="Next photo"
            className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <ChevronRight size={26} />
          </button>
        </>
      )}

      <figure className="flex max-h-full max-w-full flex-col items-center gap-3" onClick={(event) => event.stopPropagation()}>
        {broken ? (
          <p className="rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white">This photo could not be loaded.</p>
        ) : (
          <img
            src={current}
            alt={`${label} ${index + 1} of ${count}`}
            onError={() => setBroken(true)}
            className="max-h-[85vh] max-w-full object-contain"
          />
        )}
        {count > 1 && (
          <figcaption className="text-xs font-bold text-white/80" aria-live="polite">
            {index + 1} / {count}
          </figcaption>
        )}
      </figure>
    </div>
  );
};

export default PhotoViewer;

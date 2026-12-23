import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { SOURCE_META, SOURCE_TYPES } from '../integrations/productNormalizer';

export default function ImageLightboxModal({ imageData, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (imageData?.src) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [imageData]);

  // Safari fallback for closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onDown = (e) => { pressedOutside = outside(e); };
    const onUp = (e) => { if (pressedOutside && outside(e)) dialog.close(); };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const meta = imageData
    ? SOURCE_META[imageData.source] || SOURCE_META[SOURCE_TYPES.DEMO]
    : null;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="lightbox-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      style={{ maxWidth: 'min(94vw, 56rem)' }}
    >
      {imageData && (
        <div className="overflow-hidden rounded-3xl border border-gold-400/35 bg-navy-950 shadow-[0_32px_90px_rgba(0,0,0,0.8)]">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
            <div className="flex min-w-0 items-center gap-2.5">
              {meta && (
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${meta.className}`}>
                  {meta.label}
                </span>
              )}
              <h1
                id="lightbox-title"
                className="truncate font-display text-base font-semibold text-ivory sm:text-lg"
              >
                {imageData.alt}
              </h1>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="Close enlarged image"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-ivory"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex max-h-[75vh] items-center justify-center bg-navy-950 p-4 sm:p-6">
            <img
              src={imageData.src}
              alt={imageData.alt}
              className="max-h-[68vh] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </dialog>
  );
}

import { useEffect, useState } from 'react';

interface PropertyImageGalleryProps {
  name: string;
  images: string[];
}

export default function PropertyImageGallery({ name, images }: PropertyImageGalleryProps) {
  const [selected, setSelected] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);

  useEffect(() => {
    if (!viewerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setViewerOpen(false);
      if (event.key === 'ArrowRight') setSelected((index) => (index + 1) % images.length);
      if (event.key === 'ArrowLeft') setSelected((index) => (index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [images.length, viewerOpen]);

  if (!images.length) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-app-surface-muted text-sm text-app-text-muted">
        Photos coming soon
      </div>
    );
  }

  return (
    <>
      <div>
        <button
          type="button"
          className="mx-auto block w-1/2 overflow-hidden rounded-xl bg-app-surface-muted"
          onClick={() => setViewerOpen(true)}
          aria-label={`Open ${name} photo gallery`}
        >
          <img src={images[selected]} alt={`${name}, photo ${selected + 1}`} className="aspect-[4/3] w-full object-cover" />
        </button>
        {images.length > 1 && (
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setSelected(index)}
                className={`overflow-hidden rounded-lg border-2 ${selected === index ? 'border-app-accent' : 'border-transparent'}`}
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={selected === index}
              >
                <img src={image} alt="" className="aspect-[4/3] w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {viewerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${name} photo gallery`}
          onClick={() => setViewerOpen(false)}
        >
          <button type="button" className="absolute right-4 top-4 rounded-full bg-white/15 px-4 py-2 text-white" onClick={() => setViewerOpen(false)}>
            Close
          </button>
          {images.length > 1 && (
            <button type="button" className="absolute left-3 rounded-full bg-white/15 px-4 py-3 text-2xl text-white sm:left-8" aria-label="Previous photo" onClick={(event) => { event.stopPropagation(); setSelected((selected - 1 + images.length) % images.length); }}>
              ‹
            </button>
          )}
          <img src={images[selected]} alt={`${name}, photo ${selected + 1}`} className="max-h-[42vh] max-w-[45vw] object-contain" onClick={(event) => event.stopPropagation()} />
          {images.length > 1 && (
            <button type="button" className="absolute right-3 rounded-full bg-white/15 px-4 py-3 text-2xl text-white sm:right-8" aria-label="Next photo" onClick={(event) => { event.stopPropagation(); setSelected((selected + 1) % images.length); }}>
              ›
            </button>
          )}
          <span className="absolute bottom-4 text-sm text-white">{selected + 1} / {images.length}</span>
        </div>
      )}
    </>
  );
}

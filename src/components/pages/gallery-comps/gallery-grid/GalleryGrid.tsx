import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import styles from "./GalleryGrid.module.css";
import { arrange, type LayoutName } from "./galleryLayout";
import type { GalleryImage } from "../../../../types";

interface Props {
  images: GalleryImage[];
  layout: LayoutName;
}

const ratio = (image: GalleryImage) => image.width / image.height;

/** Photos in a row share one height because each takes width in proportion to its shape. */
const shape = (value: number) => ({ "--ratio": value }) as CSSProperties;

function Tile({ image, onOpen, className = "" }: { image: GalleryImage; onOpen: () => void; className?: string }) {
  return (
    <button
      type="button"
      className={`${styles.tile} ${ratio(image) > 1 ? styles.wide : ""} ${className}`}
      style={shape(ratio(image))}
      data-reveal
      onClick={onOpen}
      aria-label={`View photo: ${image.caption}`}
    >
      <span className={styles.frame}>
        <img src={image.src} alt="" width={image.width} height={image.height} loading="lazy" />
      </span>
      <span className={styles.caption}>{image.caption}</span>
    </button>
  );
}

const GalleryGrid = ({ images: selection, layout }: Props) => {
  const blocks = useMemo(() => arrange(selection, layout), [selection, layout]);
  // The full-screen view moves through the photos in the order they appear on the page.
  const images = useMemo(() => blocks.flatMap((block) => block.photos), [blocks]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const close = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((i) => (i === null ? null : (i - 1 + images.length) % images.length));
  }, [images.length]);

  const showNext = useCallback(() => {
    setActiveIndex((i) => (i === null ? null : (i + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [activeIndex, close, showPrev, showNext]);

  if (images.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No photos in this category yet.</p>
      </div>
    );
  }

  const active = activeIndex !== null ? images[activeIndex] : null;

  return (
    <>
      <div className={styles.wall}>
        {blocks.map(({ kind, photos }) => {
          const tile = (image: GalleryImage, className?: string) => (
            <Tile key={image.id} image={image} className={className} onOpen={() => setActiveIndex(images.indexOf(image))} />
          );
          const key = photos[0].id;

          if (kind === "feature") {
            const [main, ...side] = photos;
            return (
              <div key={key} className={styles.feature}>
                {tile(main)}
                <div className={styles.side} style={shape(1 / side.reduce((sum, image) => sum + 1 / ratio(image), 0))}>
                  {side.map((image) => tile(image))}
                </div>
              </div>
            );
          }

          if (kind === "story") {
            const [main, ...rest] = photos;
            return (
              <div key={key} className={styles.story}>
                {tile(main)}
                <div className={styles.panel} data-reveal>
                  <h3>{main.caption}</h3>
                  <p>{main.category}{main.date && `, ${main.date}`}</p>
                </div>
                {rest.map((image) => tile(image))}
              </div>
            );
          }

          const total = photos.reduce((sum, image) => sum + ratio(image), 0);
          return (
            <div key={key} className={`${styles.row} ${styles[kind]}`} style={{ maxWidth: `${Math.round(total * 560)}px` }}>
              {photos.map((image) => tile(image))}
            </div>
          );
        })}
      </div>

      {active && (
        <div
          className={styles.lightbox}
          role="dialog"
          aria-modal="true"
          onClick={close}
        >
          <button
            type="button"
            className={styles.closeBtn}
            onClick={close}
            aria-label="Close"
          >
            <X size={26} />
          </button>

          <button
            type="button"
            className={`${styles.navBtn} ${styles.navPrev}`}
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
            }}
            aria-label="Previous photo"
          >
            <ChevronLeft size={30} />
          </button>

          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <img src={active.src} alt={active.caption} />
            <div className={styles.lightboxCaption}>
              <p>{active.caption}</p>
              <span>
                {active.category}
                {active.date && ` · ${active.date}`}
              </span>
            </div>
          </div>

          <button
            type="button"
            className={`${styles.navBtn} ${styles.navNext}`}
            onClick={(e) => {
              e.stopPropagation();
              showNext();
            }}
            aria-label="Next photo"
          >
            <ChevronRight size={30} />
          </button>
        </div>
      )}
    </>
  );
};

export default GalleryGrid;

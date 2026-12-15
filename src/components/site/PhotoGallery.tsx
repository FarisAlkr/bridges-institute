import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Reveal } from "./Reveal";
import { THUMB_WIDTH, type ClassroomPhoto } from "@/lib/classroom-photos";

export type GalleryPhoto = ClassroomPhoto & { alt: string };

// A horizontal drag shorter than this is a tap, not a swipe.
const SWIPE_MIN_PX = 50;

// What the grid's `sizes` describes: two columns on phones, three from md up, and a
// fixed column width once container-editorial reaches its 80rem cap.
const THUMB_SIZES = "(min-width: 1280px) 392px, (min-width: 768px) 30vw, 46vw";

// Classroom photo gallery: a masonry grid that reads top to bottom as you scroll, and a
// full-screen viewer for looking through the photos one at a time.
//
// The viewer is a native modal <dialog>, which brings focus containment, Esc and the
// mobile back gesture, an inert page behind it, and focus returning to the photo that
// opened it — none of which is rebuilt by hand here.
//
// No visible captions, in the grid or the viewer: the client asked for the photos to run
// uncaptioned until final captions are approved. The alt text is for screen readers only.
export function PhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
  const { t, i18n } = useTranslation("common");
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  // Set when a swipe just ended, so the click that follows it does not close the viewer.
  const justSwiped = useRef(false);

  const count = photos.length;
  const photo = index === null ? null : photos[index];
  const counter = index === null ? "" : t("gallery.counter", { current: index + 1, total: count });

  function open(i: number) {
    setIndex(i);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    }
  }

  function close() {
    dialogRef.current?.close();
  }

  // Wraps around at both ends, so there is never a dead end while browsing.
  function step(delta: number) {
    setIndex((i) => (i === null ? i : (i + delta + count) % count));
  }

  // "Next" sits on the side the reader is heading towards: the right in English, the
  // left in Hebrew and Arabic. Keys and swipes follow the page direction.
  const rtl = () => i18n.dir() === "rtl";

  function onKeyDown(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const forward = e.key === "ArrowRight" ? !rtl() : rtl();
      step(forward ? 1 : -1);
    }
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    swipeStart.current = { x: e.clientX, y: e.clientY };
    justSwiped.current = false;
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy)) return;
    justSwiped.current = true;
    // Dragging the photo away towards the start edge brings in the next one.
    const towardsStart = rtl() ? dx > 0 : dx < 0;
    step(towardsStart ? 1 : -1);
  }

  // Clicking the dark space around the photo closes the viewer, like clicking a backdrop.
  // The dialog fills the screen, so that space belongs to the dialog itself and the
  // browser's own light-dismiss would never see it; areas that count are marked
  // data-dismiss.
  function onDismissClick(e: MouseEvent<HTMLDivElement>) {
    if (justSwiped.current) {
      justSwiped.current = false;
      return;
    }
    if (e.target instanceof HTMLElement && e.target.hasAttribute("data-dismiss")) close();
  }

  // Fetch the neighbours in the background so previous/next shows instantly.
  useEffect(() => {
    if (index === null) return;
    for (const n of [index + 1, index - 1]) {
      const img = new Image();
      img.src = photos[(n + count) % count].src;
    }
  }, [index, photos, count]);

  const navButton =
    "absolute top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-ink/60 text-ivory backdrop-blur-sm transition hover:bg-ink/85 focus-visible:outline-brass sm:h-12 sm:w-12";

  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 md:gap-5">
        {photos.map((p, i) => (
          <li key={p.id} className="mb-3 break-inside-avoid md:mb-5">
            <Reveal delay={(i % 3) * 80}>
              <button
                type="button"
                onClick={() => open(i)}
                aria-haspopup="dialog"
                className="group block w-full cursor-zoom-in overflow-hidden rounded-xl bg-cream"
              >
                <img
                  src={p.thumb}
                  srcSet={`${p.thumb} ${THUMB_WIDTH}w, ${p.src} ${p.width}w`}
                  sizes={THUMB_SIZES}
                  width={p.width}
                  height={p.height}
                  alt={p.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full transition duration-700 ease-out group-hover:scale-[1.03] group-hover:brightness-105"
                />
              </button>
            </Reveal>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={t("gallery.dialogLabel")}
        onClose={() => setIndex(null)}
        onKeyDown={onKeyDown}
        className="lightbox"
      >
        <div data-dismiss className="flex h-full flex-col" onClick={onDismissClick}>
          <div data-dismiss className="flex items-center justify-between px-4 py-3 sm:px-6">
            <p aria-hidden className="text-sm tabular-nums tracking-[0.2em] text-ivory/80">
              {counter}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label={t("gallery.close")}
              className="grid h-11 w-11 place-items-center rounded-full text-ivory transition hover:bg-ivory/10 focus-visible:outline-brass"
            >
              <X size={24} aria-hidden />
            </button>
          </div>

          {/* touch-action: only pinch-zoom is left to the browser, so a one-finger drag
              arrives here as a swipe instead of panning the page. */}
          <div
            data-dismiss
            className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-6 sm:px-20"
            style={{ touchAction: "pinch-zoom" }}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              swipeStart.current = null;
            }}
          >
            {photo && (
              <img
                key={photo.id}
                src={photo.src}
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
                draggable={false}
                className="h-auto max-h-[calc(100dvh-6.5rem)] w-auto max-w-full select-none rounded-lg object-contain animate-in fade-in-0 duration-300"
              />
            )}
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={t("gallery.previous")}
              className={`${navButton} start-2 sm:start-5`}
            >
              <ChevronLeft size={26} aria-hidden className="rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={t("gallery.next")}
              className={`${navButton} end-2 sm:end-5`}
            >
              <ChevronRight size={26} aria-hidden className="rtl:-scale-x-100" />
            </button>
          </div>

          {/* The visible counter is aria-hidden; this announces each new photo instead,
              because focus stays on the arrow button and the image itself is never read. */}
          <p className="sr-only" aria-live="polite">
            {photo ? `${counter}. ${photo.alt}` : ""}
          </p>
        </div>
      </dialog>
    </>
  );
}

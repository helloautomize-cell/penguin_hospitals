"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { DOC_META, fmtDate, srcLabel, type Review } from "@/lib/reviews/shared";
import { Paras, Stars } from "./ui";

type Ctx = {
  byId: Record<string, Review>;
  tags: Record<string, Record<string, string>>;
  open: (id: string) => void;
};
const ReviewsCtx = createContext<Ctx | null>(null);
export function useReviews() {
  const c = useContext(ReviewsCtx);
  if (!c) throw new Error("useReviews outside ReviewsRoot");
  return c;
}

/** Holds the reviews once for the page and owns the full-review sheet. */
export function ReviewsRoot({
  reviews,
  tags,
  children,
}: {
  reviews: Review[];
  tags: Record<string, Record<string, string>>;
  children: ReactNode;
}) {
  const byId = useMemo(() => Object.fromEntries(reviews.map((r) => [r.id, r])), [reviews]);
  const [cur, setCur] = useState<Review | null>(null);
  const open = useCallback((id: string) => setCur(byId[id] ?? null), [byId]);
  const ctx = useMemo(() => ({ byId, tags, open }), [byId, tags, open]);
  return (
    <ReviewsCtx.Provider value={ctx}>
      {children}
      <ReviewSheet r={cur} tags={tags} onClose={() => setCur(null)} />
    </ReviewsCtx.Provider>
  );
}

function ReviewSheet({
  r,
  tags,
  onClose,
}: {
  r: Review | null;
  tags: Record<string, Record<string, string>>;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [en, setEn] = useState(false);
  const back = useRef<Element | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (r && !d.open) {
      back.current = document.activeElement;
      setEn(false);
      d.showModal();
    } else if (!r && d.open) d.close();
  }, [r]);

  if (!r) return <dialog ref={ref} className="rvw-sheet" onClose={onClose} />;
  const t = tags[DOC_META[r.d].key] ?? {};
  const lang = r.lang === "mr" ? "मराठी" : r.lang === "hi" ? "हिंदी" : "";
  return (
    <dialog
      ref={ref}
      className="rvw-sheet"
      aria-labelledby="rw-sh-name"
      onClose={() => {
        onClose();
        (back.current as HTMLElement | null)?.focus?.();
      }}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div className="rw-sh">
        <div className="rw-sh-top">
          <div className="rw-who">
            <b id="rw-sh-name">{r.n}</b>
            <span>
              <Stars n={r.s} /> · {fmtDate(r.dt)} · {srcLabel(r)}
            </span>
          </div>
          <button className="rw-xbtn" aria-label="Close" onClick={() => ref.current?.close()}>
            <X className="rw-ico" aria-hidden="true" />
          </button>
        </div>
        <div className="rw-sh-body">
          {r.tags.length > 0 && (
            <div className="rw-tg">
              {r.tags.map((k) => (
                <span className="rw-tag" key={k}>
                  {t[k]}
                </span>
              ))}
            </div>
          )}
          {r.en && (
            <div className="rw-langt" role="group" aria-label="Language">
              <button aria-pressed={!en} onClick={() => setEn(false)}>
                {lang}
              </button>
              <button aria-pressed={en} onClick={() => setEn(true)}>
                English
              </button>
            </div>
          )}
          <div>
            <Paras text={en && r.en ? r.en : r.t} />
          </div>
          {r.rep && (
            <div className="rw-reply">
              <b>Penguin Hospital replied</b>
              {r.rep}
            </div>
          )}
          <p className="rw-fn">
            Shown as written on Google. Names of other hospitals and of patients&rsquo; family members
            are removed.{r.en ? " The English version is a translation." : ""}
          </p>
        </div>
      </div>
    </dialog>
  );
}

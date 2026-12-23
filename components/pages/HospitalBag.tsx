"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Accordion } from "@/components/Accordion";
import { Tag } from "@/components/Tag";
import { WhatsAppIcon } from "@/components/icons";
import {
  hospitalBagDoctorNote,
  hospitalBagExtras,
  hospitalBagFaqs,
  hospitalBagGroups,
  hospitalBagReviewed,
  hospitalBagReviewedText,
  hospitalBagTotal,
  type HospitalBagGroup,
} from "@/lib/hospital-bag";
import { opdHoursLabel, site, SITE_ORIGIN } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";

const PAGE_URL = `${SITE_ORIGIN}/hospital-bag-checklist/`;
const TICKS_KEY = "ph-hospital-bag";
const DUE_KEY = "ph-hospital-bag-due";
const RING_LENGTH = 113.1;
const DAY_MS = 86_400_000;

const ICONS: Record<HospitalBagGroup["icon"], ReactNode> = {
  doc: (
    <>
      <path d="M7 3h7l5 5v13H7Z" />
      <path d="M14 3v5h5M10 13h6M10 17h6" />
    </>
  ),
  labour: <path d="M3 12h4l2-5 4 10 2-5h6" />,
  mom: (
    <>
      <circle cx="12" cy="7" r="3" />
      <path d="M6 21c0-4 2.5-7 6-7s6 3 6 7" />
      <path d="M12 14v3" />
    </>
  ),
  baby: (
    <>
      <path d="M8 4h8l3 4-3 2v10H8V10L5 8Z" />
      <path d="M10 4a2 2 0 0 0 4 0" />
    </>
  ),
  fam: (
    <>
      <circle cx="8" cy="8" r="2.5" />
      <circle cx="16" cy="8" r="2.5" />
      <path d="M3 20c0-3 2-5.5 5-5.5s5 2.5 5 5.5M11 20c0-3 2-5.5 5-5.5s5 2.5 5 5.5" />
    </>
  ),
};

function HBIcon({ name }: { name: HospitalBagGroup["icon"] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

function readTicks(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(TICKS_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function countTicks(ticks: Record<string, boolean>) {
  return hospitalBagGroups.reduce((sum, group) => sum + countGroup(group, ticks), 0);
}

function countGroup(group: HospitalBagGroup, ticks: Record<string, boolean>) {
  return group.items.filter((_, index) => ticks[`${group.id}-${index}`]).length;
}

function parseLocalDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDay(date: Date) {
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function dueDetails(value: string) {
  const due = parseLocalDate(value);
  if (!due) return null;
  const start = new Date(due);
  start.setDate(start.getDate() - 42);
  const end = new Date(due);
  end.setDate(end.getDate() - 28);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weeks = Math.floor((280 - Math.round((due.getTime() - today.getTime()) / DAY_MS)) / 7);
  return {
    start,
    end,
    weeks,
    packNow: today >= end && today <= due,
  };
}

function PrintSheet() {
  const address = `${site.address.line1}, ${site.address.line2}, ${site.address.locality}, ${site.address.city} ${site.address.postalCode}`;
  return (
    <div className="hb-sheet">
      <div className="hb-sheet-head">
        <div>
          <h1>Hospital bag checklist</h1>
          <div>Pack between 34 and 36 weeks. Keep the bag near the door, papers in a waterproof folder.</div>
        </div>
        <Image
          src="/images/brand/logo-penguin-hospital.png"
          alt="Penguin Hospital"
          width={2048}
          height={1286}
        />
      </div>
      <div className="hb-sheet-cols">
        {hospitalBagGroups.map((group) => (
          <section key={group.id}>
            <h2>{group.title}</h2>
            <ul>
              {group.items.map((item) => (
                <li key={item.title}>
                  <span>
                    {item.title}
                    {item.sub ? <span className="hb-sheet-sub"> ({item.sub})</span> : null}
                    {item.chip ? <span className="hb-sheet-sub"> ({item.chip.toLowerCase()})</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="hb-sheet-foot">
        <span>
          Dr Lakshmi Kalbande, Penguin Hospital, {address} · {site.phone.display}
        </span>
        <span>
          Reviewed {hospitalBagReviewedText} · penguinhospital.in/hospital-bag-checklist
        </span>
      </div>
    </div>
  );
}

export function HospitalBag({ doctorImage, showDraft }: { doctorImage: string; showDraft: boolean }) {
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const [showLeft, setShowLeft] = useState(false);
  const [dueDate, setDueDate] = useState("");
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const [confirmClear, setConfirmClear] = useState(false);
  const [printPreview, setPrintPreview] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [bounce, setBounce] = useState(0);
  const bagRef = useRef<SVGSVGElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasDone = useRef<boolean | null>(null);
  const confirmClearRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setTicks(readTicks());
      try {
        setDueDate(localStorage.getItem(DUE_KEY) ?? "");
      } catch {
        /* private mode */
      }
      setHydrated(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(TICKS_KEY, JSON.stringify(ticks));
    } catch {
      /* private mode */
    }
  }, [ticks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (dueDate) localStorage.setItem(DUE_KEY, dueDate);
      else localStorage.removeItem(DUE_KEY);
    } catch {
      /* private mode */
    }
  }, [dueDate, hydrated]);

  useEffect(() => {
    const svg = bagRef.current;
    if (!svg || bounce === 0) return;
    svg.classList.remove("hb-bounce");
    void svg.getBoundingClientRect();
    svg.classList.add("hb-bounce");
  }, [bounce]);

  useEffect(() => {
    document.body.classList.toggle("hb-print-previewing", printPreview);
    if (printPreview) window.scrollTo(0, 0);
    return () => document.body.classList.remove("hb-print-previewing");
  }, [printPreview]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
      if (clearTimer.current) clearTimeout(clearTimer.current);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const totalPacked = countTicks(ticks);
  const fillHeight = (130 * totalPacked) / hospitalBagTotal;
  const due = dueDetails(dueDate);
  const whatsappText = `Dr Lakshmi's hospital bag checklist from Penguin Hospital. Tick it off as you pack: ${PAGE_URL}`;

  const showDoneToast = useCallback(() => {
    setToastVisible(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastVisible(false), 5000);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const done = totalPacked === hospitalBagTotal;
    if (wasDone.current !== null && done && !wasDone.current) showDoneToast();
    wasDone.current = done;
  }, [hydrated, totalPacked, showDoneToast]);

  const toggleItem = (id: string, checked: boolean) => {
    setTicks((current) => {
      const next = { ...current };
      if (checked) next[id] = true;
      else delete next[id];
      return next;
    });
    setBounce((value) => value + 1);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(PAGE_URL);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied("idle"), 2500);
  };

  const clearTicks = () => {
    if (!confirmClearRef.current) {
      confirmClearRef.current = true;
      setConfirmClear(true);
      if (clearTimer.current) clearTimeout(clearTimer.current);
      clearTimer.current = setTimeout(() => {
        confirmClearRef.current = false;
        setConfirmClear(false);
      }, 3000);
      return;
    }
    if (clearTimer.current) clearTimeout(clearTimer.current);
    confirmClearRef.current = false;
    setTicks({});
    setToastVisible(false);
    setConfirmClear(false);
  };

  return (
    <div className={`hb-page${printPreview ? " hb-print-preview" : ""}`}>
      <div className="hb-screen">
        <section className="hb-hero">
          <div className="hb-wrap">
            <div>
              <Breadcrumbs
                items={[
                  { label: "Plan your visit", href: "/plan-your-visit/" },
                  { label: "Hospital bag checklist", href: "/hospital-bag-checklist/" },
                ]}
                dark
              />
              <p className="hb-small">For mothers-to-be at Penguin Hospital, Chinchwad</p>
              <h1>Your hospital bag, the way Dr Lakshmi packs it.</h1>
              <p className="hb-lead">
                Dr Lakshmi&apos;s list for you, your baby and the person staying with you. Tick items as you pack.
                Your ticks are saved on this phone, so you can come back to the list any time.
              </p>
              <div className="hb-due">
                <label htmlFor="hb-due-date">When is your baby due?</label>
                <input
                  type="date"
                  id="hb-due-date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                />
                <div className="hb-due-out" aria-live="polite">
                  {due ? (
                    <>
                      Pack between <b>{formatDay(due.start)}</b> and <b>{formatDay(due.end)}</b> (34 to 36 weeks).
                      {due.weeks >= 0 && due.weeks <= 42 ? (
                        <>
                          {" "}You are about <b>{due.weeks} weeks</b> today.
                        </>
                      ) : null}
                      {due.packNow ? " That is now, so pack today." : ""}
                    </>
                  ) : (
                    <>
                      Pack between <b>34 and 36 weeks</b>, and keep the bag near the door.
                    </>
                  )}
                </div>
              </div>
            </div>

            <article className="hb-slip" aria-label="A note from Dr Lakshmi">
              <div className="hb-slip-head">
                <Image src={doctorImage} alt="Dr Lakshmi Kalbande" width={58} height={58} sizes="58px" />
                <div>
                  <b>Dr Lakshmi Kalbande</b>
                  <span>Obstetrician and gynaecologist, Penguin Hospital</span>
                </div>
              </div>
              <div className="hb-slip-body">
                <div>
                  <p className="hb-note">{hospitalBagDoctorNote}</p>
                  <div className="hb-sign">
                    Dr Lakshmi
                    <small>
                      Checklist reviewed by Dr Lakshmi Kalbande on{" "}
                      <time dateTime={hospitalBagReviewed}>{hospitalBagReviewedText}</time>{" "}
                      {showDraft ? <span className="hb-draft">Draft wording, for her approval</span> : null}
                    </small>
                  </div>
                </div>
                <div className="hb-bag" aria-live="polite">
                  <svg viewBox="0 0 200 200" aria-hidden="true" ref={bagRef}>
                    <defs>
                      <clipPath id="hbBagClip">
                        <path d="M30 70Q30 60 40 60H160Q170 60 170 70L162 180Q161 190 150 190H50Q39 190 38 180Z" />
                      </clipPath>
                      <linearGradient id="hbBagGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#F4978E" />
                        <stop offset="1" stopColor="#2A5BA8" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M70 62V44Q70 26 100 26Q130 26 130 44V62"
                      fill="none"
                      stroke="#17407E"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M30 70Q30 60 40 60H160Q170 60 170 70L162 180Q161 190 150 190H50Q39 190 38 180Z"
                      fill="#E7EEF8"
                    />
                    <g clipPath="url(#hbBagClip)">
                      <rect
                        className="hb-bag-fill"
                        x="20"
                        y={190 - fillHeight}
                        width="160"
                        height={fillHeight}
                        fill="url(#hbBagGrad)"
                      />
                    </g>
                    <path
                      d="M30 70Q30 60 40 60H160Q170 60 170 70L162 180Q161 190 150 190H50Q39 190 38 180Z"
                      fill="none"
                      stroke="#17407E"
                      strokeWidth="5"
                    />
                    <rect x="88" y="54" width="24" height="14" rx="4" fill="#17407E" />
                    <path d="M100 118l-14-13a8 8 0 0 1 14-8a8 8 0 0 1 14 8Z" fill="#fff" opacity=".9" />
                  </svg>
                  <div>
                    <div className="hb-count">
                      {totalPacked} of {hospitalBagTotal}
                    </div>
                    <span>packed</span>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </section>

        <div className="hb-bar">
          <div className="hb-wrap">
            <nav className="hb-tabs" aria-label="Bag pouches">
              {hospitalBagGroups.map((group) => {
                const packed = countGroup(group, ticks);
                return (
                  <a key={group.id} href={`#${group.id}`} className={packed === group.items.length ? "hb-done" : ""}>
                    {group.shortTitle} <i>{packed}/{group.items.length}</i>
                  </a>
                );
              })}
            </nav>
            <label className="hb-tog">
              <input type="checkbox" checked={showLeft} onChange={(event) => setShowLeft(event.target.checked)} />
              Show only what is left
            </label>
          </div>
        </div>

        <div className="hb-wrap">
          <div className={`hb-grid${showLeft ? " hb-hide-done" : ""}`}>
            {hospitalBagGroups.map((group) => {
              const packed = countGroup(group, ticks);
              const offset = (RING_LENGTH * (1 - packed / group.items.length)).toFixed(2);
              return (
                <section className={`hb-pouch${group.wide ? " hb-wide" : ""}`} id={group.id} key={group.id}>
                  <div className="hb-pouch-head">
                    <span className="hb-ic">
                      <HBIcon name={group.icon} />
                    </span>
                    <div>
                      <h2>{group.title}</h2>
                      <div className="hb-meta">
                        {packed === group.items.length ? "All packed" : `${packed} of ${group.items.length} packed`}
                      </div>
                    </div>
                    <svg className="hb-ring" viewBox="0 0 44 44" aria-hidden="true">
                      <circle className="hb-ring-track" cx="22" cy="22" r="18" />
                      <circle
                        className="hb-ring-arc"
                        cx="22"
                        cy="22"
                        r="18"
                        strokeDasharray={RING_LENGTH}
                        strokeDashoffset={offset}
                        transform="rotate(-90 22 22)"
                      />
                    </svg>
                  </div>
                  <ul className="hb-items">
                    {group.items.map((item, index) => {
                      const id = `${group.id}-${index}`;
                      const checked = !!ticks[id];
                      return (
                        <li className={`hb-it${checked ? " hb-ck" : ""}`} key={id}>
                          <label>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(event) => toggleItem(id, event.target.checked)}
                            />
                            <span className="hb-tx">
                              <b>
                                {item.title}
                                {item.chip ? <span className="hb-chip">{item.chip}</span> : null}
                              </b>
                              {item.sub ? <span>{item.sub}</span> : null}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="hb-tip">
                    <Image src={doctorImage} alt="" width={30} height={30} sizes="30px" />
                    <span>
                      {group.tip}
                      {group.tipDraft && showDraft ? <span className="hb-draft">Draft</span> : null}
                    </span>
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        <div className="hb-wrap">
          <div className="hb-grid hb-extras" aria-label="More packing advice">
            {hospitalBagExtras.map((extra) => (
              <section className="hb-pouch" id={extra.id} key={extra.id}>
                <div className="hb-pouch-head">
                  <span className="hb-ic">
                    <HBIcon name={extra.icon} />
                  </span>
                  <div>
                    <h2>{extra.title}</h2>
                    <div className="hb-meta">{extra.meta}</div>
                  </div>
                </div>
                <ul className={`hb-plain${extra.id === "leave" ? " hb-plain-no" : ""}`}>
                  {extra.items.map((item) => (
                    <li key={item.title}>
                      <b>{item.title}</b>
                      {item.sub ? <span>{item.sub}</span> : null}
                    </li>
                  ))}
                </ul>
                <div className="hb-tip">
                  <Image src={doctorImage} alt="" width={30} height={30} sizes="30px" />
                  <span>{extra.tip}</span>
                </div>
              </section>
            ))}
          </div>
        </div>

        <section className="hb-share">
          <div className="hb-wrap">
            <div>
              <h2>Send it to whoever is packing with you</h2>
              <p className="hb-small">Send the link to your husband, mother or sister, so everyone packs from the same list.</p>
            </div>
            <div className="hb-acts">
              <a
                className="hb-pill hb-pill-green"
                href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
                target="_blank"
                rel="noopener"
              >
                Share on WhatsApp
              </a>
              <button className="hb-pill hb-pill-line" type="button" onClick={copyLink}>
                {copied === "copied" ? "Link copied" : copied === "failed" ? PAGE_URL : "Copy link"}
              </button>
              <button className="hb-pill hb-pill-line" type="button" onClick={() => setPrintPreview(true)}>
                Print or save as PDF
              </button>
              <button className="hb-pill hb-pill-line" type="button" onClick={clearTicks}>
                {confirmClear ? "Tap again to clear" : "Clear my ticks"}
              </button>
            </div>
          </div>
        </section>

        <section className="sec white hb-faq" aria-labelledby="hb-faq-h">
          <div className="hb-wrap">
            <div className="faqg">
              <div className="l">
                <Tag>Quick answers</Tag>
                <h2 className="h2" id="hb-faq-h">
                  Hospital bag questions
                </h2>
                <div className="askcard">
                  <p>
                    Not sure what to bring? Ask us on WhatsApp. Please do not send detailed medical information in a
                    message.
                  </p>
                  <a className="btn btn-wa" href={whatsappLink("what to pack for delivery")}>
                    <WhatsAppIcon className="ico" />
                    Ask on WhatsApp
                  </a>
                </div>
              </div>
              <Accordion
                name="hb-faq"
                items={hospitalBagFaqs.map((faq) => ({
                  q: faq.q,
                  a: (
                    <>
                      {faq.a}
                      {faq.link ? (
                        <>
                          {" "}
                          <Link href={faq.link.href}>{faq.link.label}</Link>.
                        </>
                      ) : null}
                    </>
                  ),
                }))}
              />
            </div>
          </div>
        </section>

        <section className="hb-close">
          <div className="hb-wrap">
            <div className="hb-photo">
              <Image
                src="/images/real/real-family-ward.jpg"
                alt="Dr. Lakshmi Kalbande holding a newborn with the baby's family in a Penguin Hospital room"
                fill
                sizes="(max-width: 860px) 100vw, 52vw"
                style={{ objectPosition: "50% 60%" }}
              />
              <span className="hb-realtag">Real photo</span>
            </div>
            <div>
              <h2>Bag packed. Now rest, and call us when it starts.</h2>
              <p>
                Our labour room and emergency are open day and night, and the OPD is{" "}
                {opdHoursLabel().toLowerCase()}. If you are unsure whether it is time, call or WhatsApp us. We would
                rather you ask.
              </p>
              <div className="hb-next">
                <Link href="/patient-guides/signs-of-labour/">
                  <span className="hb-ic">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      <path d="M3 12h4l2-5 4 10 2-5h6" />
                    </svg>
                  </span>
                  <span>
                    <b>Signs of labour</b>
                    <span>When to come in, and when to wait at home</span>
                  </span>
                </Link>
                <Link href="/plan-your-visit/">
                  <span className="hb-ic">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 21s-7-4.5-7-10a7 7 0 0 1 14 0c0 5.5-7 10-7 10Z" />
                      <circle cx="12" cy="11" r="2.5" />
                    </svg>
                  </span>
                  <span>
                    <b>Plan your visit</b>
                    <span>Admission, going home, insurance and directions</span>
                  </span>
                </Link>
                <Link href="/pregnancy-week-by-week/">
                  <span className="hb-ic">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      <rect x="4" y="5" width="16" height="15" rx="3" />
                      <path d="M4 10h16M9 3v4M15 3v4" />
                    </svg>
                  </span>
                  <span>
                    <b>Pregnancy week by week</b>
                    <span>What is happening this week</span>
                  </span>
                </Link>
              </div>
              <p className="hb-emerg">
                Labour or bleeding at night? Call <a href={`tel:${site.phone.tel}`}><b>{site.phone.display}</b></a>. Ambulance{" "}
                <a href={`tel:${site.ambulance.tel}`}><b>{site.ambulance.display}</b></a>.
              </p>
            </div>
          </div>
        </section>

        <div className={`hb-done-msg${toastVisible ? " hb-on" : ""}`} role="status" aria-live="polite">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <g className="hb-penguin">
              <ellipse cx="24" cy="28" rx="13" ry="16" fill="#0a2b57" stroke="#8fb8ea" strokeWidth="1.5" />
              <ellipse cx="24" cy="31" rx="8" ry="11" fill="#fff" />
              <circle cx="20" cy="20" r="1.8" fill="#fff" />
              <circle cx="28" cy="20" r="1.8" fill="#fff" />
              <path d="M21 24h6l-3 3Z" fill="#F4978E" />
              <path d="M17 44h5M26 44h5" stroke="#F4978E" strokeWidth="3" strokeLinecap="round" />
            </g>
          </svg>
          <div>
            <b>All packed.</b> See you on the big day.
            <br />
            <span>Dr Lakshmi and the Penguin team</span>
          </div>
        </div>
      </div>
      <div className="hb-pvbar">
        <button className="hb-pill hb-pill-blue" type="button" onClick={() => window.print()}>
          Print
        </button>
        <button className="hb-pill hb-pill-line" type="button" onClick={() => setPrintPreview(false)}>
          Back to the page
        </button>
      </div>
      <PrintSheet />
    </div>
  );
}

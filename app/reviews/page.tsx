import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { doctorImageSrcFor } from "@/lib/doctor-images.server";
import { allowed, data, flags, needsConfirm, visibleReviews } from "@/lib/reviews";
import { ReviewsRoot } from "@/components/reviews/ReviewsRoot";
import { Chorus } from "@/components/reviews/Chorus";
import { DoctorVoices } from "@/components/reviews/DoctorVoices";
import { ChorusHead, CloseBand, HospitalTalk, Meters } from "@/components/reviews/Sections";
import { Confirm } from "@/components/reviews/ui";
import { SITE_ORIGIN } from "@/lib/site-config";

const TITLE = "Patient reviews and videos | Dr. Lakshmi's Penguin Hospital";
const DESC =
  "Every Google review of Dr Lakshmi Kalbande, Dr Ashish Baviskar and Penguin Hospital, Chinchwad, with the low ratings counted, plus the doctors' explainer videos.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: `${SITE_ORIGIN}/reviews/` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE_ORIGIN}/reviews/`, locale: "en_IN" },
  /* Preview builds are reviewed by the doctors; keep them out of search. */
  robots: allowed("publishReviews") && !needsConfirm("publishReviews") ? undefined : { index: false, follow: false },
};

export default function ReviewsPage() {
  /* Doctor sign-off: production 404s until SIGNOFF.publishReviews is true. */
  if (!allowed("publishReviews")) notFound();

  const reviews = visibleReviews();
  const byId = Object.fromEntries(reviews.map((r) => [r.id, r]));
  const p = data.profiles;
  const total = p.lakshmi.count + p.ashish.count + p.hospital.count;
  /* Bars for hidden reviews stay (they are counted), but lose their quote. */
  const bars = data.chorus.map((b) => (b[4] && !byId[b[4]] ? ([...b.slice(0, 4), "", ...b.slice(5)] as typeof b) : b));
  const docImgs = { l: doctorImageSrcFor("lakshmi", "Headshot"), a: doctorImageSrcFor("ashish", "Headshot") };
  const starsOnly = data.counts.lakshmi.starsOnly + data.counts.ashish.starsOnly + data.counts.hospital.starsOnly;
  const lakshmi = !allowed("lakshmiProfileRating") ? "hide" : needsConfirm("lakshmiProfileRating") ? "confirm" : "show";

  return (
    <div className="rvw rvw-page">
      <ReviewsRoot reviews={reviews} tags={data.tags}>
        <section className="rw-chorus rw-night rw-band" id="rw-voices" aria-labelledby="rw-ch-h">
          <div className="wrap">
            <Confirm show={needsConfirm("publishReviews")}>
              Preview only. NMC guidance asks doctors to be careful with patient testimonials, so this page stays
              hidden on the live site until the doctors approve it. Each yellow note on the page is one more thing
              to confirm.
            </Confirm>
            <ChorusHead total={total} />
            <Chorus bars={bars} low={total - data.chorus.length} total={total} />
          </div>
        </section>
        <Meters profiles={p} docImgs={docImgs} starsOnly={starsOnly} lakshmi={lakshmi} />
        <DoctorVoices
          reviews={reviews.filter((r) => r.d !== "h")}
          videos={data.videos}
          tags={data.tags}
          counts={data.counts}
          channel={data.channel}
          docImgs={docImgs}
          flags={flags()}
        />
        <HospitalTalk
          byId={byId}
          total={data.counts.hospital.all}
          written={data.counts.hospital.all - data.counts.hospital.starsOnly}
        />
      </ReviewsRoot>
      <CloseBand reviewUrl={p.hospital.url} channel={data.channel} checked={data.checked} />
    </div>
  );
}

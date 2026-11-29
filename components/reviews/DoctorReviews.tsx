import { doctorImageSrcFor } from "@/lib/doctor-images.server";
import { allowed, data, needsConfirm, STORY_ORDER, THEMES, visibleReviews, type Review } from "@/lib/reviews";
import { ReviewsRoot } from "./ReviewsRoot";
import { DoctorSpotlight, type SpotTheme } from "./DoctorSpotlight";

const fullText = (r: Review) => r.t + (r.en ? ` ${r.en}` : "");
const byFeaturedThenNew = (x: Review, y: Review) => (y.f ? 1 : 0) - (x.f ? 1 : 0) || y.dt.localeCompare(x.dt);

/**
 * Reviews and videos block for a doctor's profile page. Sends only the
 * reviews it quotes; the full set lives on /reviews/. Hidden in production
 * until the doctors sign off.
 */
export function DoctorReviews({ who }: { who: string }) {
  if (!allowed("publishReviews")) return null;
  const doc = who.includes("ashish") ? "a" : "l";
  const key = doc === "l" ? "lakshmi" : "ashish";
  const mine = visibleReviews().filter((r) => r.d === doc);

  const themes: SpotTheme[] = THEMES[doc]
    .map((th) => {
      const hits = mine.filter((r) => th.re.test(fullText(r))).sort(byFeaturedThenNew);
      return { k: th.k, h: th.h, count: hits.length, ids: hits.slice(0, 3).map((r) => r.id) };
    })
    .filter((t) => t.count > 0)
    .sort((x, y) => y.count - x.count);

  const vById = Object.fromEntries(data.videos.map((v) => [v.id, v]));
  const films = STORY_ORDER[doc]
    .map((id) => mine.find((r) => r.id === id))
    .filter((r): r is Review => !!r?.f?.video && !!vById[r.f.video])
    .slice(0, 3)
    .map((r) => ({ v: vById[r.f!.video!], rid: r.id }));

  const need = new Set([...themes.flatMap((t) => t.ids), ...films.map((f) => f.rid)]);
  const reviews = mine.filter((r) => need.has(r.id));
  const showRating = doc === "a" || allowed("lakshmiProfileRating");

  return (
    <div className="rvw">
      <ReviewsRoot reviews={reviews} tags={data.tags}>
        <DoctorSpotlight
          doc={doc}
          themes={themes}
          films={films}
          written={mine.length}
          total={data.counts[key].all}
          videos={data.counts[key].videos}
          profile={showRating ? data.profiles[key] : null}
          docImg={doctorImageSrcFor(key, "Headshot")}
          speaker={allowed("videoSpeaker")}
          confirm={{
            page: needsConfirm("publishReviews"),
            rating: doc === "l" && needsConfirm("lakshmiProfileRating"),
            speaker: needsConfirm("videoSpeaker"),
          }}
        />
      </ReviewsRoot>
    </div>
  );
}

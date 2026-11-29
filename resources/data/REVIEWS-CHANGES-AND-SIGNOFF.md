# Reviews and videos: what changed, and what needs doctor sign-off

Source: `reviews-and-videos.json` collected 28 Nov 2026. Cleaned file: `reviews-and-videos.clean.json` (same folder). Review IDs below (L12, A55, H3) are positions in the original arrays: L = Dr Lakshmi, A = Dr Ashish, H = hospital.

## Rule we followed
Reviewers' words are unchanged. The only edits: other hospitals' names become `[hospital]`, names of patients and relatives are removed, sign-offs with full names are removed. Every edit is listed below and stored per review in `redactions[]`.

## Totals

| | In file | Shown as quotes | Stars only (no words) | Kept but not shown | Named another hospital | Name removed |
|---|---|---|---|---|---|---|
| Lakshmi | 77 | 70 | 6 | 1 | 12 | 3 |
| Ashish | 89 | 74 | 12 | 3 | 14 | 17 |
| Hospital | 45 | 15 | 29 | 1 | 0 | 2 |

Ratings (Google's own, all reviews counted, never added together):

- **Dr Lakshmi's own Google profile**: 4.9 from 64 reviews. Stars 5/4/3/2/1: 61/2/0/0/1 (works out to 4.91, matches Google).
- **Dr Ashish's own Google profile**: 4.8 from 57 reviews. Stars 5/4/3/2/1: 52/2/0/0/3 (works out to 4.75, matches Google).
- **Penguin Hospital on Google**: 4.9 from 96 reviews. Stars 5/4/3/2/1: 91/3/0/0/2 (works out to 4.89, matches Google).

## 1. Other hospitals named (issue 1)

Replaced with `[hospital]` and shown with a small grey "hospital" tag. 26 reviews. Each one needs a yes from the doctor before launch.

| ID | Reviewer | Changed | Shown? |
|---|---|---|---|
| L1 | rajani | "Dr. Lakshmi and Cloudnine team" → "Dr. Lakshmi and [hospital] team" | yes |
| L3 | Husna | "my doctor at Cloudnine from" → "my doctor at [hospital] from" | yes |
| L5 | Suwarna | "at Cloudnine Hospital, Pimple Saudagar" → "at [hospital]" | yes |
| L8 | Dhanashree | "at Cloudnine Hospital" → "at [hospital]" | yes |
| L11 | karan | "Cloudnine Hospital became" → "[hospital] became"; "the entire team at Cloudnine Hospital" → "the entire team at [hospital]"; "Thank you, Cloudnine." → "Thank you, [hospital]." | no |
| L20 | Karishma | "at Cloud9 hospital" → "at [hospital]" | yes |
| L26 | Kushal | "at Cloudnine Hospital." → "at [hospital]." | yes |
| L27 | Abhisha | "at Cloudnine Pimple Saudagar" → "at [hospital]" | yes |
| L28 | Tejashri | "at cloudnine pimple sadaugar" → "at [hospital]" | yes |
| L36 | Shilpi | "at cloud nine Hospital" → "at [hospital]" | yes |
| L43 | saavana | "in cloudnine hospital, Saudagar" → "in [hospital]" | yes |
| L56 | Snigdha | "in Cloudnine Hospital" → "in [hospital]" | yes |
| A0 | Anindita | "of Senergy Heart Institute for" → "of [hospital] for"; "the entire team at Senergy Heart Institute" → "the entire team at [hospital]" | yes |
| A7 | Avani | "at Synergy Heart Institute" → "at [hospital]" | yes |
| A8 | Girish | "at Synergy Hospital at Pimple Saudagar, Pune" → "at [hospital], Pune" | yes |
| A13 | Bhimraj | "At Pune’s Medicover Hospital" → "At [hospital]" | yes |
| A14 | Pavan | "at Medicover KLE Hospital, Pune," → "at [hospital], Pune,"; "The staff at Medicover KLE Hospital" → "The staff at [hospital]" | yes |
| A15 | Anand | "at Synergy Heart Institute Chinchwad Pune" → "at [hospital]"; "brought to the Synergy Heart Institute" → "brought to [hospital]" | no |
| A18 | Palash | "rushed to Synergy Cardiac Specialty Hospital in Pune" → "rushed to [hospital] in Pune" | yes |
| A26 | Sachin | "at Medicover, Pune" → "at [hospital], Pune" | yes |
| A28 | Triparna | "to medicover hospital" → "to [hospital]" | yes |
| A29 | RIMPA | "in pcmc Medicover hospital" → "in pcmc [hospital]" | yes |
| A38 | sanchita | "माझ्या सासूबाई मुक्ताबाई दौंडकर यांची treatment unicare hosp…" → "माझ्या सासूबाई यांची treatment [hospital] ला"; "opration ला medicover hospital la" → "opration ला [hospital] la"; "My mother-in-law Muktabai Doundkar was undergoing treatment …" → "My mother-in-law was undergoing treatment at [hospital]."; "to Medicover Hospital for" → "to [hospital] for" | yes |
| A39 | Atmaram | "पुण्यातील इंद्रायणीनगर येथील मेडिकव्हर हॉस्पीटल मधील डॉ." → "[hospital] मधील डॉ."; "रोजी मेडिकव्हर हॉस्पीटल येथे" → "रोजी [hospital] येथे"; "at Medicover Hospital in Indrayani Nagar, Pune," → "at [hospital],"; "at Medicover Hospital on" → "at [hospital] on" | yes |
| A86 | Vikas C. | "at Dy patil hospital pune" → "at [hospital] pune" | yes |
| A88 | prashant S. | "माझे वडील चंद्रकांत परशराम पवार यांचे आपण मेडिकवर हॉस्पिटलमध…" → "माझे वडील यांचे आपण [hospital] मध्ये"; "Sir, I am Prashant Chandrakant Pawar. You performed CABG MIC…" → "Sir, you performed CABG MICS surgery on my father at [hospital]" | yes |

## 2. Names of patients and relatives (issue 2)

| ID | Reviewer | Removed | 
|---|---|---|
| L11 | karan | "Pallavi Priya’s Pregnancy Journey" → "[my wife]’s Pregnancy Journey"; "that Pallavi Priya was pregnant" → "that [my wife] was pregnant"; "guided Pallavi with" → "guided [my wife] with"; "cared for Pallavi and" → "cared for [my wife] and"; " ⏎  ⏎ With a heart full of gratitude, ⏎ Karan & Pallavi Priya ❤️" → "(removed)" |
| L14 | Harshit | " ⏎  ⏎ Regards, ⏎ Harshit & Aditi" → "(removed)" |
| L19 | Priyanka | "@ Doc “Laxmi Kalbande”" → "[Dr.] Laxmi Kalbande" |
| L37 | HARSHAD | " ⏎  ⏎ Best Regards, ⏎ Dr. Harshad and Sanjivani Dandage" → "(removed)" |
| A7 | Avani | "my Father Mr. Vivekanand Bonte underwent" → "my Father underwent" |
| A13 | Bhimraj | "Dr. Ravindra Kulkarni reassured" → "[our cardiologist] reassured"; "Dr. Ravindra gave us" → "[our cardiologist] gave us"; "both Dr. Ashish  and Dr. Ravindra" → "both Dr. Ashish  and [our cardiologist]" |
| A15 | Anand | "Our patient Mr Vivekanand Bonte,had" → "Our patient had" |
| A19 | Priyanka | " ⏎  ⏎ Attaching the gratitude from our 12 yrs old daughter. ⏎  ⏎ With …" → "(removed)"; "Dr. Priyanka" → "Priyanka" |
| A38 | sanchita | "माझ्या सासूबाई मुक्ताबाई दौंडकर यांची treatment unicare hospital chaka…" → "माझ्या सासूबाई यांची treatment [hospital…"; "My mother-in-law Muktabai Doundkar was undergoing treatment at Unicare…" → "My mother-in-law was undergoing treatmen…" |
| A39 | Atmaram | "माझी पत्नी अश्विनी हिला" → "माझी पत्नी हिला"; "My wife Ashwini has" → "My wife has" |
| A55 | Pooja T. | "My father, Mr. Shivaji Thete, is from Pune." → "My father is from Pune." |
| A58 | Suraj P. | "Anil pore my father is" → "my father is" |
| A59 | Anand K. | "My name is Anand Kamble (Age 46)" → "My name is Anand (Age 46)" |
| A61 | Hemant M. | " ⏎ With Deep Regards ⏎ Hemant mahur ⏎ Rtd Sr Gen Mgr , Reliance Indust…" → "(removed)" |
| A64 | Yadnesh P. | "treatment of patient Bharat Patel under" → "treatment of [a] patient under" |
| A65 | sanjay S. | "My patient name is kalavati sonkamble... " → "(removed)" |
| A75 | Vaibhav L. | "My Father ( Mr. Rajendra Shankarrao Lokhande ) has" → "My Father has" |
| A76 | Lalemashak B. | "My father Mr Raju Bagwan is" → "My father is" |
| A80 | Sujata T. | "My husband Mr Rajkumar Tikone undergone" → "My husband undergone" |
| A84 | Siddhi K. | "Vinayak kulkarni ⏎ " → "(removed)" |
| A88 | prashant S. | "सर मी प्रशांत चंद्रकांत पवार ⏎ " → "सर ⏎ "; "माझे वडील चंद्रकांत परशराम पवार यांचे आपण मेडिकवर हॉस्पिटलमध्ये" → "माझे वडील यांचे आपण [hospital] मध्ये"; "Sir, I am Prashant Chandrakant Pawar. You performed CABG MICS surgery …" → "Sir, you performed CABG MICS surgery on …" |
| H12 | Pradip W. | "Sindhu wathore" → "(removed)" |
| H17 | Saddam C. | "umar bhaiyya maniyar" → "(removed)" |

Notes on the two items you asked about:

- **"@ Doc" (L19, Priyanka)**: a tagging leftover. "@ Doc “Laxmi Kalbande”" now reads "[Dr.] Laxmi Kalbande".
- **"Dr. Priyanka" (A19)**: the reviewer is the patient's wife and signs as a doctor. Shown as "Priyanka" so it can't read as a medical endorsement; her full-name signature and the line about an attached drawing (not in the data) are removed.
- Staff named in reviews (Dr Bharati Zade, Dr Gowhar Khan) are left in. They are the team, not patients, but they should agree (A21, A77, A88).

## 3. Reviews with stars but no words (issue 3)

47 reviews (Lakshmi 6, Ashish 12, hospital 29) have no text. Two more hospital reviews (H12, H17) contain only a person's name, so they are treated the same way. They stay in every count and rating, are flagged `rating_only: true`, and are never shown as quotes. The page says so in plain words ("47 people left stars only").

## Kept in the data but not shown

- **L11** (karan): Written mostly about another hospital (named 5 times); the quote would credit Penguin for care given elsewhere.
- **A15** (Anand): Same patient as A7 (both name the same father); A7 is shown instead.
- **A20** (shai): Most of the text is pasted template copy ('Elaborate on the key advantages...'), not the family's own words.
- **A30** (aman): A question asking for the doctor's phone number, not a review.
- **H11** (Raj G.): A suggestion about adding a booking number, not a review of care.
- **H12** (Pradip W.): Text is only a person's name; treated as a rating without words.
- **H17** (Saddam C.): Text is only a person's name; treated as a rating without words.

## 4. Retagging (issue 4)

`treatment_tag` (one value) is replaced by `treatments[]` (one or more). The old value is kept as `treatment_tag_original`. Keyhole bypass cases now carry both `bypass` and `keyhole-heart`, so they show under either filter.

**Lakshmi** (written reviews only)

| Tag | Before | After |
|---|---|---|
| pregnancy | 34 | 44 |
| general | 18 | 15 |
| high-risk | 7 | 7 |
| postnatal | 0 | 7 |
| c-section | 4 | 6 |
| normal-delivery | 4 | 4 |
| pcos | 3 | 3 |
| fertility | 0 | 3 |
| painless-delivery | 1 | 1 |
| ultrasound | 0 | 1 |
| gynae-surgery | 0 | 1 |

**Ashish** (written reviews only)

| Tag | Before | After |
|---|---|---|
| keyhole-heart | 40 | 44 |
| bypass | 9 | 32 |
| general | 22 | 21 |
| valve | 4 | 4 |
| varicose-veins | 2 | 2 |
| asd-closure | 0 | 1 |

What moved for Dr Ashish: most "keyhole-heart" reviews were MICS **bypass** operations, so they now carry both tags. None were angiogram treatments: A1 and A13 mention an angiogram only as the test that found the blockages. "General" dropped from 34 to 21 by reading each review (for example A54, A62, A68 and A72 are bypass; A66 and A79 are varicose veins; A24 is a hole-in-the-heart (ASD) repair). The 21 left say "heart surgery" or "great doctor" without naming the operation.

What moved for Dr Lakshmi: new tags for `postnatal`, `fertility`, `gynae-surgery` and `ultrasound`; caesarean cases found inside "pregnancy" (L13, L16, L27); gestational diabetes cases moved to high-risk (L28, L68).

## 5. Featured videos (issue 5)

**Lakshmi**: 123 videos (Counter({'Hindi': 79, 'Marathi': 43, 'English': 1})). Featured, in order:

| # | Title | Length | Language | Topic |
|---|---|---|---|---|
| 1 | Normal Delivery vs C-Section: कौन सा है Safe? / Doctor Reveals Truth | 5:36 | Marathi | Delivery |
| 2 | Cervical Stitch (Cerclage) Pregnancy में कब जरूरी होता है? / Weak Cervix | 4:23 | Hindi | High-risk pregnancy |
| 3 | Gestational Diabetes: OGTT Test Important का? / Pregnancy Sugar Guide | 3:17 | Marathi | High-risk pregnancy |
| 4 | High BP in Pregnancy: किती Dangerous असू शकतो? / Warning Signs Explained | 3:54 | Marathi | High-risk pregnancy |
| 5 | Twin Pregnancy Care: Twins Expecting Parents को क्या जानना चाहिए? | 1:31 | Hindi | High-risk pregnancy |
| 6 | Normal Delivery Secrets: Best Tips Follow करा / Pregnancy Care Guide | 1:22 | Marathi | Delivery |
| 7 | Baby Movements कधी जाणवतात? / Pregnancy Kick Count Guide | 1:42 | Marathi | Pregnancy |
| 8 | First Trimester Screening काय असतं? / NT Scan & Double Marker Guide | 1:28 | Marathi | Pregnancy |
| 9 | PCOS Treatment सिर्फ Pills नहीं! / Lifestyle Changes हैं सबसे ज़रूरी | 3:59 | Hindi | PCOS / PCOD |
| 10 | PCOD में Natural Pregnancy Possible है? / सच जानिए | 0:40 | Hindi | PCOS / PCOD |
| 11 | AMH Test: Ovarian Reserve Testing कधी करावी? / Fertility Planning Guide | 3:26 | Marathi | Trying to conceive |
| 12 | Laparoscopy & Hysteroscopy Explained: Surgery में क्या होता है? | 4:00 | Hindi | Keyhole gynae surgery |
| 13 | Fibroid vs Adenomyosis / Heavy Periods ची कारणं कोणती? | 2:01 | Marathi | Fibroids |
| 14 | Pap Smear कधी करावी? / Cervical Cancer Screening / Women’s Health Guide | 1:56 | Marathi | Screening |
| 15 | Delayed Cord Clamping: Baby के लिए इसके Benefits जानिए / Newborn Care Guide | 1:33 | Hindi | Newborn and feeding |
| 16 | Breast Milk Supply कैसे बढ़ाएं? / New Moms के लिए Big Breastfeeding Tips | 1:34 | Hindi | Newborn and feeding |
| 17 | Pregnancy में Mango & Muskmelon खाना Safe है? | 0:57 | Hindi | Pregnancy |
| 18 | Pregnancy Weight Gain: कितना Weight बढ़ना चाहिए? / Healthy Pregnancy Tips | 1:13 | Hindi | Pregnancy |
| 19 | Polyhydramnios & Oligohydramnios: Baby का Water Level क्या है? / Pregnancy Guide | 1:27 | Hindi | High-risk pregnancy |
| 20 | Pregnancy Ultrasound कधी करायची? / Sonography Explained | 1:42 | Marathi | Pregnancy |

**Ashish**: 9 videos (Counter({'Hindi': 5, 'Marathi': 4})). Featured, in order:

| # | Title | Length | Language | Topic |
|---|---|---|---|---|
| 1 | Heart Operation बिना चीरफाड़ / Minimally Invasive Surgery Explained | 0:44 | Hindi | Keyhole heart surgery |
| 2 | Multiple Heart Blockages असूनही Successful Recovery / Patient Story | 1:00 | Marathi | Bypass surgery |
| 3 | Heart Blockage: Chest Pain पासून Heart Surgery पर्यंत / Real Patient Story | 1:59 | Marathi | Bypass surgery |
| 4 | Heart Surgery के बाद Life Normal? Patient Experience जानिए | 1:04 | Hindi | Bypass surgery |
| 5 | Minimally Invasive Cardiac Surgery से कौन सी Heart Surgeries Possible हैं? | 0:49 | Hindi | Keyhole heart surgery |
| 6 | Minimally Invasive Cardiac Heart Surgery: सभी Blockages हट सकते हैं? | 0:55 | Hindi | Keyhole heart surgery |
| 7 | Heart Blockage: Bypass Surgery Vs Stent / योग्य Treatment कोणता? | 0:53 | Marathi | Bypass surgery |
| 8 | Heart Valve Surgery: Mechanical Vs Bioprosthetic Valve / कोणता Better? | 1:25 | Marathi | Heart valve surgery |
| 9 | Bypass Surgery के बाद Long Bed Rest जरूरी है? | 0:46 | Hindi | Bypass surgery |

Chosen to match the treatments people write about most, to pair with a patient story (cerclage, gestational diabetes, twins, PCOS, normal delivery), and to mix Hindi and Marathi and short and long. Each video also gets a cleaned title (`title_clean`, without "| Penguin Hospital, Pune"), a broader `topic` for filtering, and `is_short_length`.

Held back from the website until the doctor decides:

- **Medical vs Surgical Abortion: कौनसा Option Better? | Pregnancy Loss Guide | Penguin Hospital, Pune** (XJ4KkyLhYEo): Abortion comparison video: legal and useful, but sensitive. Left out of the featured set; doctor to decide.
- **Gender Prediction: Boy or Girl? | क्या Pregnancy Symptoms से पता चलता है? | Penguin Hospital, Pune** (uMGVrFCsFto): Title 'Gender Prediction: Boy or Girl?' risks reading as sex determination (PCPNDT Act). Keep off the website unless the doctor confirms it is a myth-buster and the title is changed on YouTube.
- **Unwanted 72 Pills हर महीने लेना Safe है? | Emergency Pill का सही Use | Penguin Hospital, Pune** (M0WZSa8JnC8): Title names a pill brand ('Unwanted 72'). Left out of the featured set.
- Video a0's YouTube description names the patient in full; we removed it from our copy. The video itself is the hospital's own upload, so consent is presumably on file.

## Sign-off list for the doctors

1. **Dr Lakshmi's rating comes from a Google listing titled "Cloudnine Hospitals"**, and most of her 63 profile reviews describe care given at Cloudnine. The page labels these "Dr Lakshmi's own profile" and never calls it Penguin's rating. Is she happy to show it and link it?
2. **Dr Ashish's profile is his own listing** (address Bhosari / Medicover). Many of those reviews describe surgery at other hospitals. Same question.
3. The 26 reviews that named another hospital (table 1). Show with `[hospital]`, or hide?
   - A17: Says 'many renowned CVTS surgeons advised open heart surgery'. Comparison with other surgeons; confirm OK to show.
   - A19: Reviewer signs as a doctor (Dr. Priyanka). Shown as 'Priyanka' so it can't read as a professional endorsement; signature removed.
   - A21: Names two team doctors (Dr Bharati Zade, Dr Khan) and says MICS is 'much more effective than open heart surgery'. Confirm the team is happy to be named and with the comparison.
   - A77: Names OT team doctors (Dr Bharti Zade, Dr Gowhar Khan) and an assistant. Confirm they are happy to be named.
4. Paired videos: the page says "Dr Lakshmi explains" next to each video. The collector inferred the doctor from the topic. Confirm she is the speaker.
5. **Medical-council rules**: NMC guidance discourages doctors from publishing patient testimonials. Showing Google reviews as they are, with a link to Google, is the cautious way to do it, but the doctors should make this call (we kept reviews off the Penguin Families page for the same reason).

## Gaps in the collected data

- The 6 reviews of 1 or 2 stars were counted but their text was not collected.
- There is no Shorts flag on the videos; 21 of Dr Lakshmi's are 60 seconds or less, and they play fine in a normal player.
- A8 was cut off mid-sentence by the collector; it is shown ending with "…".
- A13 has dates that don't line up (surgery 9 July, ICU discharge 11 June). Shown as written but never featured.

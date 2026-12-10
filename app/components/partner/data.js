// Fictional partners and fictional weights. Nothing here is real company data.
// Score = tag weights + country score + recruitment-type score, divided by the
// highest possible total so every partner lands between 0 and 1.

export const TAG_WEIGHTS = { Express: 0.4, Priority: 0.3, Exclusivity: 0.2, Marketing: 0.1, "At risk": -0.1 };
export const COUNTRY_SCORES = { "United Kingdom": 0.5, Australia: 0.44, Canada: 0.4 };
export const RECRUITMENT_SCORES = { Direct: 0.24, "Agent network": 0.2, Online: 0.14 };

// Highest possible total: every positive tag (1.0) + best country (0.5) + recruitment cap (0.5).
export const MAX_TOTAL = 2;

const round2 = (n) => Math.round(n * 100) / 100;

export function scoreBreakdown(partner) {
  const tags = partner.tags.map((tag) => [tag, TAG_WEIGHTS[tag]]);
  const tagTotal = round2(tags.reduce((a, [, w]) => a + w, 0));
  const country = COUNTRY_SCORES[partner.country];
  const recruitment = partner.recruitment.map((type) => [type, RECRUITMENT_SCORES[type]]);
  const recruitmentTotal = round2(Math.min(0.5, recruitment.reduce((a, [, w]) => a + w, 0)));
  const total = round2(tagTotal + country + recruitmentTotal);
  return { tags, tagTotal, country, recruitment, recruitmentTotal, total, max: MAX_TOTAL, score: round2(total / MAX_TOTAL) };
}

const BASE = [
  { name: "Northbridge University", country: "United Kingdom", tags: ["Express", "Priority"], status: "Active", recruitment: ["Direct", "Agent network"] },
  { name: "Lakeview College", country: "Canada", tags: ["Priority", "Exclusivity"], status: "Active", recruitment: ["Direct", "Online"] },
  { name: "Harbor Institute", country: "Australia", tags: ["At risk", "Marketing"], status: "Paused", recruitment: ["Direct", "Online"] },
  { name: "Ashford Polytechnic", country: "United Kingdom", tags: ["Express"], status: "Active", recruitment: ["Agent network"] },
  { name: "Riverside Academy", country: "Australia", tags: ["Priority"], status: "Active", recruitment: ["Direct", "Agent network"] },
  { name: "Pinecrest University", country: "Canada", tags: ["Exclusivity", "Marketing"], status: "Onboarding", recruitment: ["Online"] },
];

export const PARTNERS = BASE.map((p) => ({ ...p, score: scoreBreakdown(p).score }));

// Sample interest trend per period (index values, illustrative only).
export const TRENDS = {
  Weekly: {
    labels: ["W1", "W2", "W3", "W4", "W5", "W6"],
    rising: { name: "Northbridge University", series: [38, 42, 47, 51, 58, 64] },
    cooling: { name: "Harbor Institute", series: [55, 52, 49, 44, 41, 37] },
  },
  Monthly: {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    rising: { name: "Riverside Academy", series: [30, 34, 41, 45, 52, 57] },
    cooling: { name: "Pinecrest University", series: [49, 50, 46, 42, 40, 35] },
  },
  Quarterly: {
    labels: ["Q1", "Q2", "Q3", "Q4"],
    rising: { name: "Lakeview College", series: [36, 44, 53, 61] },
    cooling: { name: "Ashford Polytechnic", series: [58, 51, 47, 40] },
  },
};

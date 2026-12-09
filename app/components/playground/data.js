// Synthetic sample data for the playground. Every name and number is invented:
// no real universities, students, applications or internal figures.

function lcg(seed) {
  let s = seed;
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
}

const UNIVERSITIES = [
  ["Northbridge University", "UK", 2023, "dynamic"],
  ["Lakeshore College", "Canada", 2023, "static"],
  ["Redfern Institute", "Australia", 2023, "dynamic"],
  ["Harcourt University", "UK", 2024, "api"],
  ["Westvale University", "USA", 2024, "dynamic"],
  ["Stonegate College", "Ireland", 2024, "static"],
  ["Meridian University", "Canada", 2025, "dynamic"],
  ["Ashdown Institute", "UK", 2025, "static"],
  ["Coralbay University", "Australia", 2025, "api"],
  ["Pinecrest University", "USA", 2026, "dynamic"],
  ["Elmwood College", "Ireland", 2026, "static"],
  ["Silverlake University", "UK", 2026, "dynamic"],
];

export const universities = UNIVERSITIES.map(([name, country, onboarded_year, portal_type], i) => ({ id: i + 1, name, country, onboarded_year, portal_type }));

const rnd = lcg(20261209);
const MONTHS = ["2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];

export const applications = Array.from({ length: 96 }, (_, i) => {
  const university_id = 1 + Math.floor(rnd() * universities.length);
  const roll = rnd();
  const status = roll < 0.9 ? "success" : roll < 0.96 ? "failed" : "terminated";
  const base = universities[university_id - 1].portal_type === "api" ? 45 : universities[university_id - 1].portal_type === "static" ? 90 : 170;
  const duration_sec = Math.round(base + rnd() * base * 1.4 + (status === "failed" ? 60 : 0));
  return { id: i + 1, university_id, status, duration_sec, run_month: MONTHS[Math.floor(rnd() * MONTHS.length)] };
});

const TITLES = ["Data Science", "Computer Science", "Business Analytics", "Nursing", "Civil Engineering", "Marketing", "Finance", "Psychology"];

export const courses = Array.from({ length: 40 }, (_, i) => {
  const level = rnd() < 0.5 ? "Masters" : "Bachelors";
  return {
    id: i + 1,
    university_id: 1 + Math.floor(rnd() * universities.length),
    title: TITLES[Math.floor(rnd() * TITLES.length)],
    level,
    mode: rnd() < 0.8 ? "Full-time" : "Part-time",
    intake: rnd() < 0.6 ? "2026-09" : "2027-01",
    duration_months: level === "Masters" ? (rnd() < 0.7 ? 12 : 24) : (rnd() < 0.8 ? 36 : 48),
  };
});

export const TABLES = { universities, applications, courses };

export const SCHEMA = {
  universities: ["id", "name", "country", "onboarded_year", "portal_type"],
  applications: ["id", "university_id", "status", "duration_sec", "run_month"],
  courses: ["id", "university_id", "title", "level", "mode", "intake", "duration_months"],
};

// MongoDB flavour of the same data: _id instead of id.
export const COLLECTIONS = Object.fromEntries(
  Object.entries(TABLES).map(([name, rows]) => [name, rows.map(({ id, ...rest }) => ({ _id: id, ...rest }))]),
);

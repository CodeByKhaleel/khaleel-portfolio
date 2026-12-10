import StatusBadge from "./StatusBadge";

const QUESTIONS = [
  "How many applications were received?",
  "How many are successful, rejected or pending?",
  "What is the overall success rate?",
  "Which universities and courses attract the most applications?",
  "Which nationalities contribute most applications?",
  "How are applicants distributed by education level?",
  "How does performance vary across universities?",
  "Which courses and universities have the highest success rates?",
];

export default function GoldQuestions() {
  return (
    <section className="section section--compact">
      <div className="container">
        <article className="detail-card lh-questions">
          <div className="lh-questions-head">
            <div><p className="eyebrow">Gold layer</p><h2 className="section-title">Questions Gold will answer.</h2></div>
            <StatusBadge status="planned" />
          </div>
          <ul>
            {QUESTIONS.map((q) => <li key={q}><span>{q}</span><StatusBadge status="planned" /></li>)}
          </ul>
        </article>
      </div>
    </section>
  );
}

"use client";
import { useEffect, useState } from "react";

const affirmations = [
  "I am building something meaningful, one thoughtful step at a time.",
  "I can make clear decisions and trust the work I have put in.",
  "Progress is built through consistency, not perfection.",
  "I have the ability to learn, adapt and lead with intention.",
  "My ideas deserve care, patience and room to grow.",
  "I can focus on what matters and let the rest wait.",
  "Every small improvement contributes to the bigger picture.",
  "I bring creativity and practical thinking to the work I do.",
  "I can solve challenges without rushing the process.",
  "I am allowed to grow at my own pace."
];

export default function DailyAffirmation({ variant = "rose" }: { variant?: "rose" | "blue" }) {
  const [affirmation, setAffirmation] = useState(affirmations[0]);
  useEffect(() => {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    const index = Array.from(date).reduce((sum, char) => sum + char.charCodeAt(0), 0) % affirmations.length;
    setAffirmation(affirmations[index]);
  }, []);
  return <aside className={"ff-daily-affirmation ff-daily-affirmation-" + variant} aria-live="polite">
    <span>YOUR DAILY AFFIRMATION</span><p>“{affirmation}”</p>
  </aside>;
}

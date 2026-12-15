import { Clock3, Info, Leaf } from "lucide-react";
import type { OutdoorScore } from "@/lib/atmos";
import { cn } from "@/lib/utils";

export function OutdoorScoreCard({ score }: { score: OutdoorScore }) {
  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  const color = score.score >= 76 ? "text-mint" : score.score >= 51 ? "text-sunlight" : "text-warm";
  return (
    <section className="glass-card card-hover h-full p-5 sm:p-6" aria-labelledby="outdoor-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="section-kicker">Outdoor suitability</p>
          <h2 id="outdoor-title" className="mt-1.5 text-lg font-medium tracking-tight">
            How inviting is the outdoors?
          </h2>
        </div>
        <span title="A personalized comfort indicator calculated from forecast conditions and your preferences. It is not an official weather or safety rating.">
          <Info className="size-4 text-muted-foreground" aria-label="About this score" />
        </span>
      </div>
      <div className="mt-5 flex items-center gap-5">
        <div className={cn("relative shrink-0", color)}>
          <svg
            width="138"
            height="138"
            viewBox="0 0 138 138"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={score.score}
            aria-label={`Outdoor suitability ${score.score} out of 100`}
            className="-rotate-90"
          >
            <circle cx="69" cy="69" r={radius} fill="none" stroke="var(--muted)" strokeWidth="9" />
            <circle
              cx="69"
              cy="69"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - score.score / 100)}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center text-foreground">
            <span className="text-4xl font-light tracking-[-0.06em]">{score.score}</span>
            <span className="text-[10px] text-muted-foreground">out of 100</span>
          </div>
        </div>
        <div className="min-w-0">
          <p className="font-medium leading-snug">{score.category}</p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{score.explanation}</p>
        </div>
      </div>
      {score.bestWindow && (
        <div className="mt-5 flex items-center gap-2 rounded-xl bg-mint/8 px-3 py-2.5 text-xs">
          <Clock3 className="size-4 text-mint" />
          <span>Best available window</span>
          <strong className="ml-auto font-medium">
            {score.bestWindow.startTime}–{score.bestWindow.endTime}
          </strong>
        </div>
      )}
      <details className="mt-4 text-xs text-muted-foreground">
        <summary className="cursor-pointer font-medium text-foreground">
          What shapes this score?
        </summary>
        <ul className="mt-3 space-y-2">
          {score.factors.map((factor) => (
            <li key={factor} className="flex items-center gap-2">
              <Leaf className="size-3 text-mint" />
              {factor}
            </li>
          ))}
        </ul>
        <p className="mt-3 leading-5">
          Based on available {score.usedTimes.join(", ")} samples. Comfort indicator, not an
          official safety rating.
        </p>
      </details>
    </section>
  );
}

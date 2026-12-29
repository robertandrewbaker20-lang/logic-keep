"use client";

import Link from "next/link";
import { GAMES } from "@/lib/catalog";
import { GETAWAY_LEVELS } from "@/lib/getaway/levels";
import { pluralize } from "@/lib/plural";
import { useProgress } from "@/lib/progress";

export default function ParentPage() {
  const { progress, isLoaded, resetProgress } = useProgress();

  if (!isLoaded) return null;

  const clearedLots = GETAWAY_LEVELS.filter(
    (level) => (progress.getaway[level.id] ?? 0) > 0,
  );
  const getawayStars = clearedLots.reduce(
    (sum, level) => sum + (progress.getaway[level.id] ?? 0),
    0,
  );

  const gameLines: Record<(typeof GAMES)[number]["slug"], string> = {
    getaway: `${clearedLots.length} of ${GETAWAY_LEVELS.length} lots cleared · ${pluralize(getawayStars, "star")}`,
    trios: `${pluralize(progress.trios.setsFound, "trio")} found · best round ${progress.trios.bestRound}`,
    vault: `${pluralize(progress.vault.wins, "vault")} cracked · best ${pluralize(progress.vault.bestRemaining, "try")} left`,
    caper: `${pluralize(progress.caper.wins, "mystery")} solved · best ${pluralize(progress.caper.bestLeftover, "peek")} left`,
  };

  return (
    <div className="min-h-dvh bg-[#2A1B4A] p-6 text-[#FFF6E8]">
      <div className="keep-card mx-auto max-w-lg p-6 text-[#1C1630] sm:p-8">
        <p className="text-sm font-extrabold uppercase tracking-wider text-[#7B5EA7]">
          Parent tools
        </p>
        <h1 className="font-display mt-1 text-4xl">Logic Keep</h1>
        <p className="mt-3 text-[#3A3358]">
          Progress lives only in this browser. Reset if a sibling wants a fresh
          castle, or if something feels stuck.
        </p>
        <div className="mt-4 rounded-2xl bg-[#fff6e8] p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#7B5EA7]">
            Player
          </p>
          <p className="mt-1 font-display text-2xl leading-none">
            {progress.childName}
          </p>
          <ul className="mt-4 grid gap-3">
            {GAMES.map((game) => (
              <li key={game.slug}>
                <p className="font-extrabold">{game.title}</p>
                <p className="text-sm text-[#3A3358]">{gameLines[game.slug]}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            className="rounded-full bg-[#FF6B57] px-5 py-3 font-extrabold text-white"
            onClick={resetProgress}
          >
            Reset all progress
          </button>
          <Link href="/" className="btn-gold px-5 py-3">
            Back to the keep
          </Link>
        </div>
      </div>
    </div>
  );
}

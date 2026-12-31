import type { ReactNode } from "react";
import type { Project } from "@/lib/content";
import { GuessRound } from "./guess-round";
import { JellyPhoto } from "./jelly-photo";
import { OneVote } from "./one-vote";
import { RoleBoard } from "./role-board";

/** One small working piece per project, each built from a rule in its case study. */
const EXHIBITS: Record<string, { title: string; note: string; body: ReactNode }> = {
  "not-whot": {
    title: "Inside the deck",
    note: "Actual development-build screenshots: the familiar playing cards and the new special-card deck.",
    body: (
      <div className="whot-gallery">
        <figure>
          <img src="/work/not-whot-playing-1200.webp" width={1200} height={540} loading="lazy" decoding="async" alt="Playing-card deck with red circles and blue triangles" />
          <figcaption>Playing cards</figcaption>
        </figure>
        <figure>
          <img src="/work/not-whot-special-1200.webp" width={1200} height={540} loading="lazy" decoding="async" alt="Special-card deck from NOT WHOT" />
          <figcaption>Special cards</figcaption>
        </figure>
      </div>
    ),
  },
  creatorverse: {
    title: "Accept a request, fill the role",
    note: "A sketch of the rule, not live data. On CreatorVerse, a role marks itself filled when its request is accepted.",
    body: <RoleBoard />,
  },
  "hangman-go": {
    title: "Play a round",
    note: "A pocket version made for this page. The real game runs on LÖVE2D.",
    body: <GuessRound />,
  },
  campuspredict: {
    title: "One wallet, one vote",
    note: "A sketch that stays in your browser. On CampusPredict, the vote is written to the Monad testnet.",
    body: <OneVote />,
  },
  "melon-jelly": {
    title: "Grab it",
    note: "This is a flat picture on springs. The demo simulates a real soft body in WebGPU.",
    body: <JellyPhoto />,
  },
};

export function Exhibit({ project }: { project: Project }) {
  const exhibit = EXHIBITS[project.slug];
  if (!exhibit) return null;
  return (
    <section className="exhibit" aria-labelledby="exhibit-title">
      <div className="exhibit-copy">
        <h2 id="exhibit-title">{exhibit.title}</h2>
        <p>{exhibit.note}</p>
      </div>
      <div className="exhibit-body">{exhibit.body}</div>
    </section>
  );
}

import { useState } from "react";
import { play } from "@/lib/sound";

export function OneVote() {
  const [vote, setVote] = useState<"Yes" | "No" | null>(null);
  const [refused, setRefused] = useState(0);
  const cast = (choice: "Yes" | "No") => {
    play("click");
    if (vote) return setRefused(refused + 1);
    setVote(choice);
  };
  return (
    <div className="ballot">
      <p className="ballot-question">Will the lecturer show up?</p>
      <div className="ballot-row" key={refused} data-refused={refused > 0 || undefined}>
        {(["Yes", "No"] as const).map((choice) => (
          <button
            key={choice}
            type="button"
            aria-pressed={vote === choice}
            className={vote === choice ? "is-cast" : vote ? "is-shut" : undefined}
            onClick={() => cast(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {!vote
          ? "Call it."
          : refused
            ? "This wallet has already voted. That’s the rule."
            : `You said ${vote.toLowerCase()}. Try changing your mind.`}
      </p>
      {vote ? (
        <button
          type="button"
          className="text-link"
          onClick={() => {
            setVote(null);
            setRefused(0);
          }}
        >
          Start again
        </button>
      ) : null}
    </div>
  );
}

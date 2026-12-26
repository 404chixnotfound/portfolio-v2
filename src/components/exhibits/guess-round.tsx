import { useCallback, useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";

const WORDS = ["future", "canvas", "renovate", "framing", "indie", "screen"];
const LIMIT = 6;
const LETTERS = [..."abcdefghijklmnopqrstuvwxyz"];

/** Drawn in the order the game draws it: head, body, arms, legs. */
const PARTS = [
  <circle key="head" cx="150" cy="58" r="17" />,
  <path key="body" d="M150 75V130" />,
  <path key="arm-1" d="M150 92L126 114" />,
  <path key="arm-2" d="M150 92L174 114" />,
  <path key="leg-1" d="M150 130L128 162" />,
  <path key="leg-2" d="M150 130L172 162" />,
];

export function GuessRound() {
  const [round, setRound] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const word = WORDS[round % WORDS.length];
  const misses = guessed.filter((letter) => !word.includes(letter)).length;
  const won = [...word].every((letter) => guessed.includes(letter));
  const over = won || misses >= LIMIT;

  const guess = useCallback(
    (letter: string) => {
      if (over || guessed.includes(letter)) return;
      play(word.includes(letter) ? "on" : "click");
      setGuessed([...guessed, letter]);
    },
    [guessed, over, word],
  );

  // Type to play, but only while the board is on screen and nothing else has focus.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || !/^[a-z]$/i.test(event.key)) return;
      if ((event.target as HTMLElement | null)?.closest("input, textarea, dialog, [role=dialog]")) return;
      const box = board.current?.getBoundingClientRect();
      if (!box || box.bottom < 80 || box.top > window.innerHeight - 80) return;
      guess(event.key.toLowerCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [guess]);

  return (
    <div className="guessing" ref={board}>
      <svg viewBox="0 0 210 210" className="gallows" role="img" aria-label={`${misses} of ${LIMIT} wrong guesses`}>
        <path d="M60 196V22H150V41M34 196H92" />
        {PARTS.slice(0, misses)}
      </svg>
      <div className="guess-side">
        <p className="guess-letters" aria-label={[...word].map((l) => (guessed.includes(l) || over ? l : "blank")).join(" ")}>
          {[...word].map((letter, i) => (
            <span key={i} className={guessed.includes(letter) ? "is-known" : over ? "is-missed" : undefined} aria-hidden>
              {guessed.includes(letter) || over ? letter : ""}
            </span>
          ))}
        </p>
        <p className="guess-status" aria-live="polite">
          {won ? "You win." : over ? "Out of tries." : `Wrong guesses: ${misses}/${LIMIT}`}
          {over ? (
            <button
              type="button"
              className="btn solid"
              onClick={() => {
                setRound(round + 1);
                setGuessed([]);
              }}
            >
              Next word
            </button>
          ) : null}
        </p>
        <div className="keys" role="group" aria-label="Letters">
          {LETTERS.map((letter) => (
            <button
              key={letter}
              type="button"
              disabled={over || guessed.includes(letter)}
              className={guessed.includes(letter) ? (word.includes(letter) ? "is-hit" : "is-miss") : undefined}
              onClick={() => guess(letter)}
            >
              {letter}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

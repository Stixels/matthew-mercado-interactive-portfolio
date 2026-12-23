/**
 * The three-move version of HustleBot on the arcade cabinet.
 *
 * Like the real one, it commits to a move before the visitor picks theirs. It
 * only ever sees past rounds, so it reads habits well and can still be beaten.
 */
export const MOVES = ["Strike", "Block", "Throw"] as const;

/** COUNTERS[m] is the move that beats m. */
export const COUNTERS = [1, 2, 0] as const;

export const ROUNDS_TO_WIN = 3;

export type Outcome = "tie" | "win" | "loss";

type PastRound = { move: number; outcome: Outcome };

export type Round = {
  you: number;
  bot: number;
  outcome: Outcome;
  match: "you" | "bot" | null;
};

export function judge(you: number, bot: number): Outcome {
  if (you === bot) return "tie";
  return COUNTERS[bot] === you ? "win" : "loss";
}

export class HustleBot {
  score = { you: 0, bot: 0 };
  matchOver = false;
  private history: PastRound[] = [];
  private committed: number;

  constructor(private random: () => number = Math.random) {
    this.committed = this.choose();
  }

  /** The move it has already locked in for the coming round. */
  get lockedIn() {
    return this.committed;
  }

  play(you: number): Round {
    if (this.matchOver) this.resetMatch();

    const bot = this.committed;
    const outcome = judge(you, bot);
    if (outcome === "win") this.score.you += 1;
    if (outcome === "loss") this.score.bot += 1;

    this.history.push({ move: you, outcome });
    if (this.history.length > 40) this.history.shift();
    this.committed = this.choose();

    const match =
      this.score.you === ROUNDS_TO_WIN
        ? "you"
        : this.score.bot === ROUNDS_TO_WIN
          ? "bot"
          : null;
    this.matchOver = match !== null;
    return { you, bot, outcome, match };
  }

  resetMatch() {
    this.score = { you: 0, bot: 0 };
    this.matchOver = false;
  }

  private choose() {
    // Mix in random moves, so it can't be read straight back.
    if (this.random() < 0.22) return Math.floor(this.random() * 3);

    // Most people open with a strike.
    const weights = [1.4, 1, 1];
    const last = this.history.at(-1);
    this.history.forEach((round, index) => {
      weights[round.move] += 0.35 + (0.25 * index) / this.history.length;
      const previous = this.history[index - 1];
      if (!last || !previous) return;
      if (previous.move === last.move) weights[round.move] += 1.1;
      if (previous.outcome === last.outcome) weights[round.move] += 0.8;
    });
    return COUNTERS[weights.indexOf(Math.max(...weights))];
  }
}

/**
 * Elo Rating Calculator
 *
 * Standard Elo rating system implementation.
 * K-factor of 32 is used (standard for players rated below 2100).
 */

const DEFAULT_K_FACTOR = 32;

/**
 * Calculate the expected score for a player against an opponent.
 * Returns a value between 0 and 1.
 *
 * Formula: E = 1 / (1 + 10^((opponentRating - playerRating) / 400))
 */
export function calculateExpectedScore(
  playerRating: number,
  opponentRating: number,
): number {
  return 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
}

/**
 * Calculate the rating change (delta) for a player after a game.
 *
 * @param playerRating - The player's current rating
 * @param opponentRating - The opponent's current rating
 * @param actualScore - 1 for win, 0 for loss, 0.5 for draw
 * @param kFactor - The K-factor to use (default: 32)
 * @returns The integer rating change (positive or negative)
 */
export function calculateRatingChange(
  playerRating: number,
  opponentRating: number,
  actualScore: number,
  kFactor: number = DEFAULT_K_FACTOR,
): number {
  const expectedScore = calculateExpectedScore(playerRating, opponentRating);
  return Math.round(kFactor * (actualScore - expectedScore));
}

/**
 * Given a game result, compute the new ratings for both players.
 *
 * @returns Object with rating deltas and new ratings for both players.
 */
export function computeEloUpdate(
  whiteRating: number,
  blackRating: number,
  result: 'WHITE_WINS' | 'BLACK_WINS' | 'DRAW',
): {
  whiteRatingChange: number;
  blackRatingChange: number;
  newWhiteRating: number;
  newBlackRating: number;
} {
  let whiteScore: number;
  let blackScore: number;

  switch (result) {
    case 'WHITE_WINS':
      whiteScore = 1;
      blackScore = 0;
      break;
    case 'BLACK_WINS':
      whiteScore = 0;
      blackScore = 1;
      break;
    case 'DRAW':
      whiteScore = 0.5;
      blackScore = 0.5;
      break;
  }

  const whiteRatingChange = calculateRatingChange(whiteRating, blackRating, whiteScore);
  const blackRatingChange = calculateRatingChange(blackRating, whiteRating, blackScore);

  return {
    whiteRatingChange,
    blackRatingChange,
    newWhiteRating: whiteRating + whiteRatingChange,
    newBlackRating: blackRating + blackRatingChange,
  };
}

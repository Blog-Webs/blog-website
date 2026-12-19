// SM-2 Spaced Repetition Algorithm for /mystudy flashcards
//
// Algorithm notes (classic SuperMemo SM-2 adapted for 4-button rating):
//   rating = 1 (Again): Reset repetitions to 0, interval = 1 day (review again soon), ease -= 0.20 (min 1.3)
//   rating = 2 (Hard):  Keep repetitions, interval = max(1, round(prev * 1.2)), ease -= 0.15 (min 1.3)
//   rating = 3 (Good):  rep 0 -> 1 day, rep 1 -> 6 days, rep >= 2 -> round(prev * ease), ease unchanged
//   rating = 4 (Easy):  rep 0 -> 4 days, rep 1 -> 10 days, rep >= 2 -> round(prev * ease * 1.3), ease += 0.15
//
// All ease values are clamped to >= 1.3 to prevent "ease hell".

export const DEFAULT_SRS = {
  ease: 2.5,
  intervalDays: 0,
  repetitions: 0,
};

/**
 * Computes next SM-2 scheduling fields for a flashcard.
 * @param {object} card Current flashcard
 * @param {1|2|3|4} rating 1=Again, 2=Hard, 3=Good, 4=Easy
 * @param {Date} now Reference timestamp
 */
export function scheduleSM2(card, rating, now = new Date()) {
  const prevEase = Number(card.ease) || 2.5;
  const prevInterval = Number(card.intervalDays) || 0;
  const prevReps = Number(card.repetitions) || 0;

  let ease = prevEase;
  let intervalDays = 1;
  let repetitions = prevReps;

  if (rating === 1) {
    // Again — forgot card, reset learning sequence
    repetitions = 0;
    intervalDays = 1;
    ease = Math.max(1.3, prevEase - 0.2);
  } else if (rating === 2) {
    // Hard — recalled with effort
    repetitions = Math.max(1, prevReps);
    intervalDays = prevInterval <= 0 ? 1 : Math.max(1, Math.round(prevInterval * 1.2));
    ease = Math.max(1.3, prevEase - 0.15);
  } else if (rating === 3) {
    // Good — standard SM-2 progression
    if (prevReps === 0) intervalDays = 1;
    else if (prevReps === 1) intervalDays = 6;
    else intervalDays = Math.max(1, Math.round(prevInterval * prevEase));
    repetitions = prevReps + 1;
  } else if (rating === 4) {
    // Easy — effortless recall bonus
    if (prevReps === 0) intervalDays = 4;
    else if (prevReps === 1) intervalDays = 10;
    else intervalDays = Math.max(1, Math.round(prevInterval * prevEase * 1.3));
    repetitions = prevReps + 1;
    ease = prevEase + 0.15;
  }

  const due = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    ease: Number(ease.toFixed(2)),
    intervalDays,
    repetitions,
    dueAt: due.toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

export function isCardDue(card, now = new Date()) {
  if (!card?.dueAt) return true;
  return new Date(card.dueAt).getTime() <= now.getTime();
}

export function getDueCards(cards = [], now = new Date()) {
  return cards.filter((c) => isCardDue(c, now));
}

/**
 * Parses `Q:: ... A:: ...` pairs from notes markdown into flashcard drafts.
 */
export function parseFlashcardsFromMarkdown(markdown = '') {
  const results = [];
  const regex = /Q::\s*([\s\S]*?)\s*A::\s*([^\n]+(?:\n(?!Q::)[^\n]*)*)/gi;
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    const front = match[1].trim();
    const back = match[2].trim();
    if (front && back) {
      results.push({ front, back });
    }
  }
  return results;
}

export function exportFlashcardsToMarkdown(cards = []) {
  return cards
    .map((c) => {
      const tagStr = c.tags?.length ? `\nTags: ${c.tags.join(', ')}` : '';
      return `Q:: ${c.front}\nA:: ${c.back}${tagStr}`;
    })
    .join('\n\n---\n\n');
}

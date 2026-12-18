export function rankFacts(facts, ballots) {
  return facts.map(({ owner }, index) => ({
    index,
    correct: ballots.filter((guesses) => guesses[index] === owner).length,
  })).sort((a, b) => b.correct - a.correct);
}

export function scoreRound(facts, guesses) {
  return facts.filter((fact, index) => fact.owner === guesses[index]).length;
}

export function groupScores(playerScore, sampleScores) {
  return [playerScore, ...sampleScores].sort((a, b) => b - a);
}

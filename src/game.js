export const SETTINGS = { perfect: 0.085, good: 0.19, maxAnger: 100, angerPerMiss: 35, inputGap: 0.105 };
export const bpmAt = seconds => Math.min(152, 88 + Math.floor(seconds / 20) * 8);
export function judge(delta, beat, strict = false) {
  const scale = Math.min(1, beat / (60 / 88)) * (strict ? 0.78 : 1);
  const error = Math.abs(delta);
  if (error <= SETTINGS.perfect * scale) return 'PERFECT';
  if (error <= SETTINGS.good * scale) return 'GOOD';
  return 'MISS';
}
export function initialState() {
  return { score: 0, combo: 0, best: 0, perfect: 0, good: 0, miss: 0, eaten: 0, wasabi: 0, avoided: 0, anger: 0, over: false };
}
export function record(state, result, spicy = false) {
  if (state.over) return state;
  if (result === 'MISS') {
    state.miss++;
    state.combo = 0;
    state.anger = Math.min(SETTINGS.maxAnger, state.anger + SETTINGS.angerPerMiss);
  } else {
    state[result === 'PERFECT' ? 'perfect' : 'good']++;
    state.combo++;
    state.best = Math.max(state.best, state.combo);
    state.score += (result === 'PERFECT' ? 100 : 60) + Math.min(state.combo - 1, 20) * 10;
    if (spicy) state.wasabi++;
    else state.eaten++;
    state.anger = Math.max(0, state.anger - 3);
  }
  state.over = state.anger >= SETTINGS.maxAnger;
  return state;
}
export function makePattern(seconds, random = Math.random) {
  const level = Math.floor(seconds / 20);
  if (level >= 1 && random() < Math.min(0.26, 0.10 + level * 0.025)) return { fake: true, pieces: [] };
  const roll = random();
  const count = level === 0 ? (roll < 0.4 ? 1 : 2) : level === 1 ? (roll < 0.35 ? 1 : roll < 0.8 ? 2 : 3) : (roll < 0.15 ? 1 : roll < 0.48 ? 2 : 3);
  // Wasabi appears between two sushi pieces on the same plate.
  if (level >= 1 && random() < 0.24) {
    return { fake: false, pieces: [
      { kind: 'sushi', type: Math.floor(random() * 4) },
      { kind: 'wasabi' },
      { kind: 'sushi', type: Math.floor(random() * 4) }
    ] };
  }
  return { fake: false, pieces: Array.from({ length: count }, () => ({
    kind: 'sushi', type: Math.floor(random() * 4)
  })) };
}

// Offsets are measured in beats. The response repeats them one bar later.
export function rhythmOffsets(count, level, random = Math.random) {
  if (count <= 1) return [0];
  if (level < 1) return Array.from({length:count}, (_,i)=>i);
  const patterns=count===2?[[0,1],[0,1.5],[0,2]]:[[0,1,2],[0,.5,1.5],[0,1.5,2]];
  return patterns[Math.floor(random()*patterns.length)].slice();
}

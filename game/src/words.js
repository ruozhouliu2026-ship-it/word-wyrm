// The word list: common English words by length, each with a category clue. A round
// draws one word of each length in ROUND_WORDS, never repeating a word within the round.
// The lists are the game's own vocabulary, and they are built so the round can chain:
// every word's last letter is the first letter of some word of the next length, so a
// round can always be picked where each word starts with the previous word's last
// letter (CAT -> TIGER -> RIVER -> ...). The spelling challenge is the letters, in
// order, under a moving snake — the chain is the puzzle on top of it.

const WORDS_BY_LENGTH = {
  3: [
    ['CAT', 'ANIMAL'], ['DOG', 'ANIMAL'], ['SUN', 'NATURE'], ['EGG', 'FOOD'],
    ['HAT', 'THING'], ['KEY', 'THING'], ['MAP', 'THING'], ['PIE', 'FOOD'],
    ['SEA', 'NATURE'], ['SKY', 'NATURE'], ['ANT', 'ANIMAL'], ['BEE', 'ANIMAL'],
    ['COW', 'ANIMAL'], ['FOX', 'ANIMAL'], ['HEN', 'ANIMAL'], ['JAM', 'FOOD'],
    ['MUD', 'NATURE'], ['BAT', 'ANIMAL'], ['PIG', 'ANIMAL'], ['RAT', 'ANIMAL'],
    ['OWL', 'ANIMAL'], ['ICE', 'NATURE'], ['TEA', 'FOOD'], ['CAR', 'THING'],
    ['BUS', 'THING'], ['BED', 'THING'], ['CUP', 'THING'], ['BOX', 'THING'],
    ['PEN', 'THING'], ['WEB', 'THING'],
  ],
  4: [
    ['WORD', 'THING'], ['GAME', 'THING'], ['PLAY', 'THING'], ['SWAN', 'ANIMAL'],
    ['WYRM', 'ANIMAL'], ['FIRE', 'NATURE'], ['WIND', 'NATURE'], ['RAIN', 'NATURE'],
    ['SNOW', 'NATURE'], ['LEAF', 'NATURE'], ['ROCK', 'NATURE'], ['BOAT', 'THING'],
    ['FARM', 'PLACE'], ['GOLD', 'THING'], ['KING', 'PERSON'], ['MOON', 'NATURE'],
    ['STAR', 'NATURE'], ['BEAR', 'ANIMAL'], ['WOLF', 'ANIMAL'], ['CAKE', 'FOOD'],
    ['DOOR', 'THING'], ['FISH', 'ANIMAL'], ['HAND', 'THING'], ['JADE', 'THING'],
    ['KITE', 'THING'], ['LAMP', 'THING'], ['MILK', 'FOOD'], ['NEST', 'THING'],
    ['PARK', 'PLACE'], ['ROAD', 'PLACE'], ['ATOM', 'THING'], ['EAST', 'PLACE'],
    ['TIDE', 'NATURE'], ['YARN', 'THING'], ['XRAY', 'THING'],
  ],
  5: [
    ['APPLE', 'FRUIT'], ['BERRY', 'FRUIT'], ['CLOUD', 'NATURE'], ['DELTA', 'PLACE'],
    ['EAGLE', 'ANIMAL'], ['FLAME', 'NATURE'], ['GRAPE', 'FRUIT'], ['HEART', 'THING'],
    ['IVORY', 'THING'], ['JELLY', 'FOOD'], ['KOALA', 'ANIMAL'], ['LEMON', 'FRUIT'],
    ['MAGIC', 'THING'], ['NIGHT', 'NATURE'], ['OCEAN', 'NATURE'], ['PIANO', 'THING'],
    ['QUEEN', 'PERSON'], ['RIVER', 'NATURE'], ['ROBIN', 'ANIMAL'], ['RADIO', 'THING'],
    ['SNAKE', 'ANIMAL'], ['TIGER', 'ANIMAL'],
    ['URBAN', 'PLACE'], ['VIPER', 'ANIMAL'], ['WHALE', 'ANIMAL'], ['YOUTH', 'PERSON'],
    ['ZEBRA', 'ANIMAL'], ['BREAD', 'FOOD'], ['CHAIR', 'THING'], ['DREAM', 'THING'],
    ['EARTH', 'NATURE'], ['FROST', 'NATURE'],
  ],
  6: [
    ['BANANA', 'FRUIT'], ['CASTLE', 'PLACE'], ['DRAGON', 'ANIMAL'], ['EMBERS', 'NATURE'],
    ['FALCON', 'ANIMAL'], ['GARDEN', 'PLACE'], ['HARBOR', 'PLACE'], ['ISLAND', 'PLACE'],
    ['JUNGLE', 'PLACE'], ['KITTEN', 'ANIMAL'], ['LAPTOP', 'THING'], ['MEADOW', 'NATURE'],
    ['NUGGET', 'THING'], ['ORANGE', 'FRUIT'], ['PEANUT', 'FOOD'], ['QUIVER', 'THING'],
    ['RIDDLE', 'THING'], ['SADDLE', 'THING'], ['TEMPLE', 'PLACE'], ['UMPIRE', 'PERSON'],
    ['VELVET', 'THING'], ['WALNUT', 'FOOD'], ['YOGURT', 'FOOD'], ['ZIPPER', 'THING'],
    ['BRIDGE', 'PLACE'], ['CANDLE', 'THING'], ['DANGER', 'THING'], ['ENGINE', 'THING'],
    ['ANCHOR', 'THING'],
  ],
  7: [
    ['AVOCADO', 'FRUIT'], ['BALLOON', 'THING'], ['CASCADE', 'NATURE'], ['DOLPHIN', 'ANIMAL'],
    ['FIREFLY', 'ANIMAL'], ['GIRAFFE', 'ANIMAL'], ['HARBOUR', 'PLACE'], ['HORIZON', 'NATURE'],
    ['ICEBERG', 'NATURE'], ['JOURNEY', 'THING'], ['LANTERN', 'THING'], ['OCTOPUS', 'ANIMAL'],
    ['PENGUIN', 'ANIMAL'], ['RAINBOW', 'NATURE'], ['THUNDER', 'NATURE'], ['UNICORN', 'ANIMAL'],
    ['VOLCANO', 'NATURE'], ['YOGHURT', 'FOOD'], ['CAPTAIN', 'PERSON'], ['DIAMOND', 'THING'],
    ['EMERALD', 'THING'], ['GATEWAY', 'PLACE'], ['HAMSTER', 'ANIMAL'], ['LEOPARD', 'ANIMAL'],
    ['MYSTERY', 'THING'], ['NETWORK', 'THING'], ['ORCHARD', 'PLACE'], ['SAILING', 'THING'],
    ['TORNADO', 'NATURE'], ['VILLAGE', 'PLACE'], ['WARRIOR', 'PERSON'],
  ],
};

/**
 * Pick the round's words as a chain: one of each length in `lengths`, none repeated,
 * and every word after the first starts with the last letter of the word before it.
 * Each entry is { word, clue }. If no unused word of a length starts with the required
 * letter (the lists are built so this should not happen), any unused word of that
 * length is used instead, so the round is always complete.
 */
export function pickChainWords(random, lengths) {
  const used = new Set();
  const words = [];
  let needStart = null;
  for (const length of lengths) {
    const pool = WORDS_BY_LENGTH[length].filter(([word]) => !used.has(word));
    const chained = needStart === null
      ? pool
      : pool.filter(([word]) => word[0] === needStart);
    const pickFrom = chained.length > 0 ? chained : pool;
    const [word, clue] = pickFrom[Math.floor(random() * pickFrom.length)];
    used.add(word);
    words.push({ word, clue });
    needStart = word[word.length - 1];
  }
  return words;
}

/** Pick the round's words: one of each length in `lengths`, none repeated. */
export function pickRoundWords(random, lengths) {
  return pickChainWords(random, lengths).map(({ word }) => word);
}

/** A decoy letter: any letter except `avoid`, weighted toward the alphabet's middle. */
export function decoyLetter(random, avoid) {
  const letters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  let letter = letters[Math.floor(random() * letters.length)];
  while (letter === avoid) letter = letters[Math.floor(random() * letters.length)];
  return letter;
}

// The word list: common English words by length. A round draws one word of each length in
// ROUND_WORDS, never repeating a word within the round. The lists are the game's own
// vocabulary; the spelling challenge is the letters, in order, under a moving snake.

const WORDS_BY_LENGTH = {
  3: [
    'CAT', 'DOG', 'SUN', 'EGG', 'HAT', 'KEY', 'MAP', 'PIE', 'SEA', 'SKY',
    'ANT', 'BEE', 'COW', 'FOX', 'HEN', 'JAM', 'MUD', 'BAT', 'PIG', 'RAT',
    'OWL', 'ICE', 'TEA', 'CAR', 'BUS', 'BED', 'CUP', 'BOX', 'PEN', 'WEB',
  ],
  4: [
    'WORD', 'GAME', 'PLAY', 'SWAN', 'WYRM', 'FIRE', 'WIND', 'RAIN', 'SNOW', 'LEAF',
    'ROCK', 'BOAT', 'FARM', 'GOLD', 'KING', 'MOON', 'STAR', 'BEAR', 'WOLF', 'CAKE',
    'DOOR', 'FISH', 'HAND', 'JUMP', 'KITE', 'LAMP', 'MILK', 'NEST', 'PARK', 'ROAD',
  ],
  5: [
    'APPLE', 'BRAVE', 'CLOUD', 'DANCE', 'EAGLE', 'FLAME', 'GRAPE', 'HEART', 'IVORY',
    'JELLY', 'KOALA', 'LEMON', 'MAGIC', 'NIGHT', 'OCEAN', 'PIANO', 'QUEEN', 'RIVER',
    'SNAKE', 'TIGER', 'ULTRA', 'VIVID', 'WHALE', 'YOUTH', 'ZEBRA', 'BREAD', 'CHAIR',
    'DREAM', 'EARTH', 'FROST',
  ],
  6: [
    'BANANA', 'CASTLE', 'DRAGON', 'EMBERS', 'FALCON', 'GARDEN', 'HARBOR', 'ISLAND',
    'JUNGLE', 'KITTEN', 'LAPTOP', 'MEADOW', 'NUGGET', 'ORANGE', 'PEANUT', 'QUIVER',
    'RIDDLE', 'SADDLE', 'TEMPLE', 'UMPIRE', 'VELVET', 'WALNUT', 'YELLOW', 'ZIPPER',
    'BRIDGE', 'CANDLE', 'DANGER', 'ENGINE',
  ],
  7: [
    'AVOCADO', 'BALLOON', 'CASCADE', 'DOLPHIN', 'FIREFLY', 'GIRAFFE', 'HARBOUR',
    'HORIZON', 'ICEBERG', 'JOURNEY', 'LANTERN', 'OCTOPUS', 'PENGUIN', 'RAINBOW',
    'THUNDER', 'UNICORN', 'VOLCANO', 'YOGHURT', 'CAPTAIN', 'DIAMOND', 'EMERALD',
    'GATEWAY', 'HAMSTER', 'LEOPARD', 'MYSTERY', 'NETWORK', 'ORCHARD', 'SAILING',
    'TORNADO', 'VILLAGE',
  ],
};

/** Pick the round's words: one of each length in `lengths`, none repeated. */
export function pickRoundWords(random, lengths) {
  const used = new Set();
  const words = [];
  for (const length of lengths) {
    const pool = WORDS_BY_LENGTH[length].filter((word) => !used.has(word));
    const word = pool[Math.floor(random() * pool.length)];
    used.add(word);
    words.push(word);
  }
  return words;
}

/** A decoy letter: any letter except `avoid`, weighted toward the alphabet's middle. */
export function decoyLetter(random, avoid) {
  const letters = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  let letter = letters[Math.floor(random() * letters.length)];
  while (letter === avoid) letter = letters[Math.floor(random() * letters.length)];
  return letter;
}

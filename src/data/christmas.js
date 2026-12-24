// One row per measure. Melody pairs are MIDI pitch and duration in ticks.
// Zero means a rest. Chord names change halfway through a measure when paired.
const lullaby = [
  ["F", 69,8, 69,4], ["F", 72,6, 71,2, 69,4],
  ["C", 67,6, 69,2, 67,4], ["C", 64,12]
];

const silentNight = {
  title: "Silent Night", bpm: 78, beats: 3, ticks: 4,
  bars: [
    ["C", 67,6, 69,2, 67,4], ["C", 64,12],
    ["C", 67,6, 69,2, 67,4], ["C", 64,12],
    ["G", 74,8, 74,4], ["G", 71,12],
    ["C", 72,8, 72,4], ["C", 67,12],
    ...lullaby, ...lullaby,
    ["G", 74,8, 74,4], ["G", 77,6, 74,2, 71,4],
    ["C", 72,12], ["Am", 76,12],
    ["C", 72,4, 67,4, 64,4], ["G", 67,6, 65,2, 62,4],
    ["C", 60,12], ["C", 0,12]
  ]
};

const pickup = [64,2, 65,1];
const refrain = [
  ["C F", 67,1, 69,1, 67,1, 66,2, 67,1, 69,3, 72,3],
  ["C", 76,3, 67,9],
  ["C E", 76,4, 76,2, 74,5, 72,1],
  ["Am", 69,9, 69,2, 71,1]
];
const cadence = [
  ["F Fm", 72,1, 74,1, 72,1, 71,2, 72,1, 71,3, 69,2, 68,1],
  ["C Am", 67,2, 69,1, 72,2, 76,1, 79,3, 67,2, 69,1],
  ["Dm G", 77,6, 71,6]
];
const walk = [71,2, 72,1, 74,2, 76,1, 74,2, 72,1, 71,2, 69,1];
const run = [79,2, 78,1, 77,2, 76,1, 74,2, 72,1, 71,2];

const christmas = {
  title: "It's Beginning to Look a Lot Like Christmas", bpm: 128, beats: 4, ticks: 3,
  bars: [
    ["C G", 72,2, 76,1, 79,3, 0,3, ...pickup],
    ...refrain,
    ["Dm G", 72,1, 74,1, 72,1, 69,2, 70,1, 71,6],
    ["Em Am", 71,1, 72,1, 71,1, 67,2, 68,1, 69,5, 70,1],
    ["D", ...walk], ["G", 74,9, ...pickup],
    ...refrain, ...cadence, ["C", 72,10, 0,2],
    ["G", 74,1, 76,1, 74,1, 72,1, 74,1, 72,1, 71,1, 72,1, 71,1, 69,1, 71,1, 72,1],
    ["G", 74,2, 74,1, 72,1, 71,1, 69,1, 67,5, 67,1],
    ["C", ...run, 69,1], ["C", 67,2, 66,1, 67,2, 69,1, 67,3, 67,3],
    ["D", ...run, 72,1], ["D", 74,2, 74,1, 73,2, 73,1, 74,6],
    ["G", 67,6, 69,6], ["G", 67,9, ...pickup],
    ...refrain, ...cadence, ["C", 72,9, 0,3]
  ]
};

// Jingle Bells (public domain, James Lord Pierpont 1857). Two ticks per beat.
const jbA = [
  ["C", 64,2, 64,2, 64,4], ["C", 64,2, 64,2, 64,4],
  ["C", 64,2, 67,2, 60,3, 62,1], ["C", 64,8]
];
const jbB = [
  ["F", 65,2, 65,2, 65,3, 65,1], ["F", 65,2, 64,2, 64,2, 64,1, 64,1]
];
const jingleBells = {
  title: "Jingle Bells", bpm: 132, beats: 4, ticks: 2,
  bars: [
    ...jbA, ...jbB,
    ["G", 64,2, 62,2, 62,2, 64,2], ["G", 62,4, 67,4],
    ...jbA, ...jbB,
    ["G", 67,2, 67,2, 65,2, 62,2], ["C", 60,8]
  ]
};

export const christmasRecords = [silentNight, jingleBells, christmas];

// Danh sách phát lặp vô hạn cho nhạc nền Giáng sinh.
export const christmasPlaylist = [silentNight, jingleBells, christmas];

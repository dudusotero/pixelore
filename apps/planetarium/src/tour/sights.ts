import type { Vec } from '../sky/astro'
import { fromSphere } from '../sky/astro'

export interface Sight {
  id: string
  title: string
  /** Object to bracket, if one thing stands out. */
  focus?: string
  figures: string[]
  center: Vec
  fov: number
  /** Rough appeal, 0–10. Weighed against height and waiting time. */
  appeal: number
  minAlt: number
  /** Lost in moonlight. */
  needsDark?: boolean
  text: (south: boolean) => string[]
  tip: string
}

const sight = (
  s: Omit<Sight, 'center' | 'minAlt'> & { ra: number; dec: number; minAlt?: number },
): Sight => ({ minAlt: 20, ...s, center: fromSphere(s.ra, s.dec) })

export const SIGHTS: Sight[] = [
  sight({
    id: 'orion',
    title: 'Orion, the Hunter',
    figures: ['Ori'],
    ra: 83.8,
    dec: -1,
    fov: 44,
    appeal: 10,
    text: (south) => [
      `Find three evenly spaced stars in a short, straight row. That is Orion’s belt, and nothing else in the sky looks like it.`,
      `On either side sit two opposites: Betelgeuse, a swollen orange giant, and Rigel, a fierce blue-white one. ${
        south
          ? 'From the southern hemisphere the Hunter stands on his head, so Rigel is the higher of the two.'
          : 'Betelgeuse marks a shoulder and Rigel a foot.'
      }`,
    ],
    tip: 'Point binoculars at the short line of stars beside the belt. The misty one is the Orion Nebula, where new stars are forming.',
  }),
  sight({
    id: 'sirius',
    title: 'Sirius, the brightest star',
    focus: 'star:32349',
    figures: ['CMa'],
    ra: 103,
    dec: -20,
    fov: 48,
    appeal: 8,
    minAlt: 12,
    text: () => [
      'Follow the line of Orion’s belt and it leads straight to Sirius, the brightest star in the night sky.',
      'It is not an especially powerful star. It is just close: the light you see left it only 8.6 years ago.',
    ],
    tip: 'When Sirius is low it flashes red, green and blue. That is our air bending its light, not the star.',
  }),
  sight({
    id: 'pleiades',
    title: 'The Pleiades',
    focus: 'dso:M45',
    figures: ['Tau'],
    ra: 60,
    dec: 21,
    fov: 38,
    appeal: 8,
    text: () => [
      'This tight little knot of stars is the Pleiades, or Seven Sisters. Most people count six. Under a very dark sky you may reach nine or more.',
      'They are true siblings, born from the same cloud about 100 million years ago. When they lit up, dinosaurs were around to see it.',
    ],
    tip: 'Binoculars beat a telescope here. The whole cluster fits in one view and dozens more stars appear.',
  }),
  sight({
    id: 'andromeda',
    title: 'The Andromeda Galaxy',
    focus: 'dso:M31',
    figures: ['And', 'Cas'],
    ra: 12,
    dec: 44,
    fov: 48,
    appeal: 9,
    minAlt: 25,
    needsDark: true,
    text: () => [
      'That faint smudge is the farthest thing most people will ever see with their own eyes. It is a whole galaxy, home to about a trillion stars.',
      'Its light has been travelling for 2.5 million years. When it set out, our ancestors were chipping simple tools out of stone.',
    ],
    tip: 'Look slightly to one side of it. The edges of your vision are better at picking up faint light.',
  }),
  sight({
    id: 'cassiopeia',
    title: 'Cassiopeia, the Queen',
    figures: ['Cas'],
    ra: 15,
    dec: 60,
    fov: 42,
    appeal: 6,
    minAlt: 25,
    text: () => [
      'Five bright stars make a crooked W, or an M, depending on when you look. This is Cassiopeia, a queen tied to her throne for boasting.',
      'She circles the pole star opposite the Big Dipper, so when one is low the other is usually high.',
    ],
    tip: 'The middle point of the W points roughly toward the North Star.',
  }),
  sight({
    id: 'dipper',
    title: 'The Big Dipper',
    figures: ['UMa'],
    ra: 180,
    dec: 56,
    fov: 58,
    appeal: 8,
    text: () => [
      'Seven stars trace a saucepan: four for the bowl, three for the bent handle. Britain calls it the Plough. It is the brightest part of Ursa Major, the Great Bear.',
      'Take the two stars at the end of the bowl, carry the line on about five times its length, and you land on the North Star.',
    ],
    tip: 'Look hard at the middle star of the handle. It is two stars, Mizar and Alcor, an old test of good eyesight.',
  }),
  sight({
    id: 'polaris',
    title: 'Polaris, the North Star',
    focus: 'star:11767',
    figures: ['UMi'],
    ra: 38,
    dec: 88,
    fov: 58,
    appeal: 5,
    minAlt: 18,
    text: () => [
      'It is not very bright, but it is the only star that seems to stay put. Earth’s axis points almost straight at it, so the rest of the sky wheels around it.',
      'Its height above the horizon, in degrees, is very nearly your latitude. Sailors found their way home with that fact for centuries.',
    ],
    tip: 'Press “Play the night” after the tour and watch everything turn around it.',
  }),
  sight({
    id: 'triangle',
    title: 'The Summer Triangle',
    figures: ['Lyr', 'Cyg', 'Aql'],
    ra: 298,
    dec: 28,
    fov: 68,
    appeal: 9,
    minAlt: 28,
    text: (south) => [
      `Vega, Deneb and Altair: three bright stars, three different constellations, one enormous triangle.${
        south
          ? ' The name is a northern one. South of the equator it belongs to winter evenings.'
          : ''
      }`,
      'Vega and Altair are close neighbours, 25 and 17 light-years away. Deneb is around a hundred times farther and still nearly keeps up, because it is one of the most luminous stars we know.',
    ],
    tip: 'On a dark night the Milky Way runs right through the triangle, along the body of Cygnus the Swan.',
  }),
  sight({
    id: 'arcturus',
    title: 'Arcturus',
    focus: 'star:69673',
    figures: ['Boo'],
    ra: 218,
    dec: 27,
    fov: 48,
    appeal: 7,
    text: () => [
      'Follow the curve of the Big Dipper’s handle and it arcs to Arcturus, a warm orange star in the kite-shaped constellation Boötes.',
      'This is roughly what the Sun will become: an ageing star that has used up the hydrogen in its core and swollen to 25 times its old width.',
    ],
    tip: 'Compare its colour with any white star nearby. Letting it go slightly out of focus makes the orange stronger.',
  }),
  sight({
    id: 'leo',
    title: 'Leo, the Lion',
    focus: 'star:49669',
    figures: ['Leo'],
    ra: 162,
    dec: 17,
    fov: 48,
    appeal: 7,
    text: (south) => [
      `Look for a backwards question mark${south ? ', upside down from here,' : ''} with a bright star at its foot. The curve is the Lion’s mane and the star is Regulus, his heart.`,
      'Regulus lies almost exactly on the path of the planets, so the Moon and planets regularly pass right beside it.',
    ],
    tip: 'A triangle of stars off to one side marks the Lion’s haunches and tail.',
  }),
  sight({
    id: 'spica',
    title: 'Spica, in Virgo',
    focus: 'star:65474',
    figures: ['Vir'],
    ra: 201,
    dec: -6,
    fov: 52,
    appeal: 5,
    text: () => [
      'Spica is the one bright star in the large, faint figure of Virgo. It marks an ear of wheat in the maiden’s hand.',
      'What looks like one blue-white star is two, so close together that they whirl around each other every four days.',
    ],
    tip: 'Follow the arc of the Dipper’s handle to Arcturus, then keep going to reach Spica.',
  }),
  sight({
    id: 'scorpius',
    title: 'Scorpius and red Antares',
    focus: 'star:80763',
    figures: ['Sco'],
    ra: 253,
    dec: -32,
    fov: 48,
    appeal: 10,
    minAlt: 14,
    text: () => [
      'One of the few constellations that looks like its name: a line of claws, a bright red heart, and a long tail that curls up to a sting.',
      'The heart is Antares, a red supergiant so large that, in the Sun’s place, it would reach past the orbit of Mars.',
    ],
    tip: 'Sweep binoculars around the tail. This is the thick of the Milky Way and it is full of clusters.',
  }),
  sight({
    id: 'galactic-centre',
    title: 'The centre of the galaxy',
    figures: ['Sgr'],
    ra: 271,
    dec: -28,
    fov: 56,
    appeal: 9,
    minAlt: 16,
    needsDark: true,
    text: () => [
      'Find the shape of a teapot. The Milky Way rises from its spout like steam, and behind that glow lies the centre of our galaxy, 26,000 light-years away.',
      'A black hole four million times as heavy as the Sun sits there. The dark gaps are not empty: they are dust clouds hiding the stars beyond.',
    ],
    tip: 'Give your eyes 20 minutes without a phone. The difference is startling.',
  }),
  sight({
    id: 'southern-cross',
    title: 'The Southern Cross',
    focus: 'star:60718',
    figures: ['Cru', 'Cen'],
    ra: 195,
    dec: -59,
    fov: 44,
    appeal: 10,
    minAlt: 16,
    text: () => [
      'The smallest constellation of all, and one of the best known. Four bright stars make the cross. A fainter fifth sits just off its centre.',
      'The south has no bright pole star, so people use this instead. Follow the long arm of the cross for four and a half times its length to reach the south pole of the sky.',
    ],
    tip: 'Two bright stars beside it, Rigil Kentaurus and Hadar, tell you that you have the real cross and not a lookalike.',
  }),
  sight({
    id: 'alpha-centauri',
    title: 'Our nearest neighbour',
    focus: 'star:71683',
    figures: ['Cen'],
    ra: 210,
    dec: -54,
    fov: 48,
    appeal: 7,
    minAlt: 16,
    text: () => [
      'Rigil Kentaurus, better known as Alpha Centauri, is the closest star system to our own at 4.4 light-years.',
      'Voyager 1, one of the fastest things we have ever launched, would need about 75,000 years to cover that distance.',
    ],
    tip: 'A small telescope splits it into two suns that orbit each other every 80 years.',
  }),
  sight({
    id: 'canopus',
    title: 'Canopus',
    focus: 'star:30438',
    figures: ['Car'],
    ra: 110,
    dec: -57,
    fov: 58,
    appeal: 6,
    minAlt: 15,
    text: () => [
      'The second-brightest star in the sky. Sirius beats it only by being close: Canopus is over 300 light-years away and vastly more powerful.',
      'Spacecraft use it to work out which way they are facing, because it is bright and far from the Sun’s path.',
    ],
    tip: 'Sirius and Canopus are easy to compare. They are about 36 degrees apart, close to four fists.',
  }),
  sight({
    id: 'magellanic',
    title: 'The Magellanic Clouds',
    figures: ['Dor', 'Hyi'],
    ra: 55,
    dec: -73,
    fov: 54,
    appeal: 9,
    minAlt: 25,
    needsDark: true,
    text: () => [
      'Two patches that look like torn-off pieces of the Milky Way. They are separate galaxies, companions to our own.',
      'The larger one is about 160,000 light-years away. In 1987 a star exploded there brightly enough to see without a telescope.',
    ],
    tip: 'If they do not move, they are not clouds. Check again in ten minutes.',
  }),
  sight({
    id: 'gemini',
    title: 'Gemini, the Twins',
    focus: 'star:37826',
    figures: ['Gem'],
    ra: 107,
    dec: 24,
    fov: 42,
    appeal: 6,
    text: () => [
      'Two bright stars side by side are the heads of the Twins, Castor and Pollux. Their bodies run back toward Orion in two rough lines.',
      'They are not really a pair. Pollux is an orange giant 34 light-years away. Castor is 51 light-years away and is six stars in one.',
    ],
    tip: 'Pollux is the slightly brighter, warmer one.',
  }),
  sight({
    id: 'pegasus',
    title: 'The Great Square of Pegasus',
    figures: ['Peg'],
    ra: 348,
    dec: 20,
    fov: 58,
    appeal: 5,
    minAlt: 28,
    text: () => [
      'Four stars mark out a huge, nearly empty square, the body of the winged horse.',
      'In 1995 astronomers found a planet circling 51 Pegasi, a faint star just outside the square. It was the first known around a star like the Sun.',
    ],
    tip: 'Count the stars you can see inside the square. More than five means you have a good dark sky.',
  }),
  sight({
    id: 'capella',
    title: 'Capella, the Little Goat',
    focus: 'star:24608',
    figures: ['Aur'],
    ra: 85,
    dec: 40,
    fov: 44,
    appeal: 5,
    minAlt: 25,
    text: () => [
      'Capella is the brightest corner of a large pentagon, the constellation Auriga. In the old stories the charioteer carries a goat on his shoulder.',
      'It has the same golden colour as the Sun, but it is two giant stars, each more than 70 times as luminous.',
    ],
    tip: 'Sweep binoculars through the pentagon to pick up three star clusters: M36, M37 and M38.',
  }),
  sight({
    id: 'hercules',
    title: 'The Hercules Cluster',
    focus: 'dso:M13',
    figures: ['Her'],
    ra: 256,
    dec: 32,
    fov: 48,
    appeal: 4,
    minAlt: 35,
    needsDark: true,
    text: () => [
      'Four stars form the Keystone, the torso of Hercules. On one side of it is M13, a ball of several hundred thousand stars.',
      'In 1974 the Arecibo telescope beamed a message to it. It should arrive in roughly 25,000 years.',
    ],
    tip: 'Binoculars show a fuzzy dot. A medium telescope breaks it into countless points.',
  }),
  sight({
    id: 'fomalhaut',
    title: 'Fomalhaut, the lonely star',
    focus: 'star:113368',
    figures: ['PsA'],
    ra: 344,
    dec: -26,
    fov: 48,
    appeal: 5,
    minAlt: 14,
    text: () => [
      'A single bright star in an empty stretch of sky. Its name comes from the Arabic for “mouth of the fish”.',
      'It is young, and wrapped in a wide ring of icy dust that telescopes have photographed.',
    ],
    tip: 'With so little around it, this is an easy one to identify: if it looks alone, it is Fomalhaut.',
  }),
  sight({
    id: 'achernar',
    title: 'Achernar, the river’s end',
    focus: 'star:7588',
    figures: ['Eri'],
    ra: 38,
    dec: -48,
    fov: 58,
    appeal: 5,
    minAlt: 20,
    text: () => [
      'Eridanus is a long, winding river of faint stars that starts beside Orion. Achernar is where it ends.',
      'It spins so fast that it is about a third to a half wider at its equator than from pole to pole, one of the flattest stars known.',
    ],
    tip: 'Try following the river back upstream to Rigel. It takes patience and a dark sky.',
  }),
]

export interface Shower {
  name: string
  /** Peak, as month and day. */
  peak: [number, number]
  /** Nights either side of the peak worth going out for. */
  spread: number
  ra: number
  dec: number
  /** Rough count per hour at the peak, under a perfect sky. */
  rate: number
  parent: string
}

export const SHOWERS: Shower[] = [
  {
    name: 'Quadrantids',
    peak: [1, 3],
    spread: 1,
    ra: 230,
    dec: 49,
    rate: 80,
    parent: 'asteroid 2003 EH1',
  },
  {
    name: 'Lyrids',
    peak: [4, 22],
    spread: 2,
    ra: 271,
    dec: 34,
    rate: 18,
    parent: 'Comet Thatcher',
  },
  {
    name: 'Eta Aquariids',
    peak: [5, 6],
    spread: 4,
    ra: 338,
    dec: -1,
    rate: 50,
    parent: 'Halley’s Comet',
  },
  {
    name: 'Delta Aquariids',
    peak: [7, 31],
    spread: 4,
    ra: 340,
    dec: -16,
    rate: 25,
    parent: 'probably Comet Machholz',
  },
  {
    name: 'Perseids',
    peak: [8, 12],
    spread: 4,
    ra: 48,
    dec: 58,
    rate: 100,
    parent: 'Comet Swift–Tuttle',
  },
  {
    name: 'Orionids',
    peak: [10, 21],
    spread: 3,
    ra: 95,
    dec: 16,
    rate: 20,
    parent: 'Halley’s Comet',
  },
  {
    name: 'Leonids',
    peak: [11, 17],
    spread: 2,
    ra: 152,
    dec: 22,
    rate: 10,
    parent: 'Comet Tempel–Tuttle',
  },
  {
    name: 'Geminids',
    peak: [12, 14],
    spread: 3,
    ra: 112,
    dec: 33,
    rate: 120,
    parent: 'asteroid Phaethon',
  },
  { name: 'Ursids', peak: [12, 22], spread: 2, ra: 217, dec: 76, rate: 10, parent: 'Comet Tuttle' },
]

export const ZODIAC_SIGNS = [
  { name: 'Aries', hindi: 'मेष', symbol: '♈', element: 'Fire', dates: 'Mar 21 – Apr 19' },
  { name: 'Taurus', hindi: 'वृषभ', symbol: '♉', element: 'Earth', dates: 'Apr 20 – May 20' },
  { name: 'Gemini', hindi: 'मिथुन', symbol: '♊', element: 'Air', dates: 'May 21 – Jun 20' },
  { name: 'Cancer', hindi: 'कर्क', symbol: '♋', element: 'Water', dates: 'Jun 21 – Jul 22' },
  { name: 'Leo', hindi: 'सिंह', symbol: '♌', element: 'Fire', dates: 'Jul 23 – Aug 22' },
  { name: 'Virgo', hindi: 'कन्या', symbol: '♍', element: 'Earth', dates: 'Aug 23 – Sep 22' },
  { name: 'Libra', hindi: 'तुला', symbol: '♎', element: 'Air', dates: 'Sep 23 – Oct 22' },
  { name: 'Scorpio', hindi: 'वृश्चिक', symbol: '♏', element: 'Water', dates: 'Oct 23 – Nov 21' },
  { name: 'Sagittarius', hindi: 'धनु', symbol: '♐', element: 'Fire', dates: 'Nov 22 – Dec 21' },
  { name: 'Capricorn', hindi: 'मकर', symbol: '♑', element: 'Earth', dates: 'Dec 22 – Jan 19' },
  { name: 'Aquarius', hindi: 'कुंभ', symbol: '♒', element: 'Air', dates: 'Jan 20 – Feb 18' },
  { name: 'Pisces', hindi: 'मीन', symbol: '♓', element: 'Water', dates: 'Feb 19 – Mar 20' },
] as const;

export const SPECIALIZATION_LABELS: Record<string, string> = {
  vedic: 'Vedic Astrology',
  numerology: 'Numerology',
  tarot: 'Tarot Reading',
  palmistry: 'Palmistry',
  vastu: 'Vastu Shastra',
  kundli: 'Kundli Making',
  prashna: 'Prashna Kundli',
  muhurta: 'Muhurta',
};

export const CONSULTATION_MODES = [
  { value: 'chat', label: 'Chat', icon: '💬' },
  { value: 'call', label: 'Voice Call', icon: '📞' },
  { value: 'video', label: 'Video Call', icon: '📹' },
] as const;

export function getZodiacByDate(month: number, day: number) {
  const ranges = [
    { sign: 'Capricorn', start: [1, 1], end: [1, 19] },
    { sign: 'Aquarius', start: [1, 20], end: [2, 18] },
    { sign: 'Pisces', start: [2, 19], end: [3, 20] },
    { sign: 'Aries', start: [3, 21], end: [4, 19] },
    { sign: 'Taurus', start: [4, 20], end: [5, 20] },
    { sign: 'Gemini', start: [5, 21], end: [6, 20] },
    { sign: 'Cancer', start: [6, 21], end: [7, 22] },
    { sign: 'Leo', start: [7, 23], end: [8, 22] },
    { sign: 'Virgo', start: [8, 23], end: [9, 22] },
    { sign: 'Libra', start: [9, 23], end: [10, 22] },
    { sign: 'Scorpio', start: [10, 23], end: [11, 21] },
    { sign: 'Sagittarius', start: [11, 22], end: [12, 21] },
    { sign: 'Capricorn', start: [12, 22], end: [12, 31] },
  ];
  for (const r of ranges) {
    const afterStart = month > r.start[0] || (month === r.start[0] && day >= r.start[1]);
    const beforeEnd = month < r.end[0] || (month === r.end[0] && day <= r.end[1]);
    if (afterStart && beforeEnd) return ZODIAC_SIGNS.find((z) => z.name === r.sign)!;
  }
  return ZODIAC_SIGNS[0];
}

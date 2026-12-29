import {locale} from "@preschool/i18n";

// Daty bez godzin trzymamy jako tekst RRRR-MM-DD: taki format mają <input type="date"> i backend,
// a do tego zwykłe porównanie tekstów ustawia je w kolejności.
export type DateRange = { from: string; to: string };

// Dzień według czasu lokalnego. toISOString dałoby dzień w UTC, czyli w nocy wczorajszy.
export const toDay = (date: Date) => date.toLocaleDateString("en-CA");

export const today = () => toDay(new Date());

const dayLength = 24 * 60 * 60 * 1000;

// Date.parse czyta sam dzień jako północ UTC, więc zmiana czasu nie psuje rachunków.
export const countDays = ({from, to}: DateRange) => (Date.parse(to) - Date.parse(from)) / dayLength + 1;

const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * dayLength).toISOString().slice(0, 10);

export const listDays = (range: DateRange) =>
  Array.from({length: countDays(range)}, (_, index) => addDays(range.from, index));

// Łączy sąsiednie dni w okresy. Daty muszą być posortowane.
export const toRanges = (dates: string[]) => dates.reduce<DateRange[]>((ranges, date) => {
  const last = ranges.at(-1);
  return last && addDays(last.to, 1) === date
    ? [...ranges.slice(0, -1), {from: last.from, to: date}]
    : [...ranges, {from: date, to: date}];
}, []);

const formatDay = (date: string) => new Date(date)
  .toLocaleDateString(locale, {weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC"});

export const formatRange = ({from, to}: DateRange) =>
  from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;

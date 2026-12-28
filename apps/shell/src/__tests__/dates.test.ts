import {countDays, formatRange, listDays, toRanges} from "../dates";

describe("dates", () => {
  it("lists both ends, also across months and the clock change", () => {
    expect(listDays({from: "2027-02-27", to: "2027-03-01"})).toEqual(["2027-02-27", "2027-02-28", "2027-03-01"]);
    // W Polsce w nocy z 27 na 28 marca 2027 zegary idą do przodu.
    expect(listDays({from: "2027-03-27", to: "2027-03-29"})).toEqual(["2027-03-27", "2027-03-28", "2027-03-29"]);
    expect(countDays({from: "2027-01-04", to: "2027-01-04"})).toBe(1);
  });

  it("joins neighbouring days into ranges", () => {
    expect(toRanges([])).toEqual([]);
    expect(toRanges(["2026-12-31", "2027-01-01", "2027-01-04"])).toEqual([
      {from: "2026-12-31", to: "2027-01-01"},
      {from: "2027-01-04", to: "2027-01-04"},
    ]);
  });

  it("shows one day without a range", () => {
    expect(formatRange({from: "2027-01-04", to: "2027-01-04"})).toMatch(/^Mon,? 4 Jan 2027$/);
    expect(formatRange({from: "2027-01-04", to: "2027-01-08"})).toMatch(/^Mon,? 4 Jan 2027 – Fri,? 8 Jan 2027$/);
  });
});

import {fireEvent, render, screen} from "@testing-library/react";
import AttendanceChart from "../AttendanceChart";

const week = [
  {date: "2025-01-13", present: 0, absent: 0},
  {date: "2025-01-14", present: 3, absent: 1},
  {date: "2025-01-15", present: 2, absent: 1},
  {date: "2025-01-16", present: 0, absent: 0},
  {date: "2025-01-17", present: 0, absent: 4},
];

describe("AttendanceChart", () => {
  beforeEach(() => {
    vi.useFakeTimers({now: new Date(2025, 0, 15)}); // środa
  });

  afterEach(() => vi.useRealTimers());

  const counts = () => screen.getAllByRole("listitem").map((item) => item.textContent);

  it("starts with today", () => {
    render(<AttendanceChart total={4} week={week}/>);
    expect(screen.getByRole("heading", {name: "Wednesday, 15 January"})).toBeInTheDocument();
    expect(screen.getByText("of 4 children present")).toBeInTheDocument();
    expect(counts()).toEqual(["Present2", "Absent1", "Not marked1"]);
  });

  it("shows Friday on a weekend", () => {
    vi.setSystemTime(new Date(2025, 0, 18)); // sobota
    render(<AttendanceChart total={4} week={week}/>);
    expect(screen.getByRole("heading", {name: "Friday, 17 January"})).toBeInTheDocument();
  });

  it("switches days and tells an unmarked day from an empty one", () => {
    render(<AttendanceChart total={4} week={week}/>);
    expect(screen.getByRole("button", {name: "Monday, not marked"})).toHaveTextContent("–Mon");
    expect(screen.getByRole("button", {name: "Friday, 0% present"})).toHaveTextContent("0%Fri");

    const tuesday = screen.getByRole("button", {name: "Tuesday, 75% present"});
    fireEvent.click(tuesday);
    expect(tuesday).toHaveAttribute("aria-pressed", "true");
    expect(counts()).toEqual(["Present3", "Absent1", "Not marked0"]);
  });

  it("explains that there are no children", () => {
    render(<AttendanceChart total={0} week={week}/>);
    expect(screen.getByText("There are no children in the groups yet.")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

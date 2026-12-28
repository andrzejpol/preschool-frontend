import {fireEvent, render, screen} from "@testing-library/react";
import AttendanceChart from "../AttendanceChart";

describe("AttendanceChart", () => {
  afterEach(() => vi.useRealTimers());

  it("starts with today and shows one block per child", () => {
    vi.useFakeTimers({now: new Date(2025, 0, 15)}); // środa
    render(<AttendanceChart/>);

    expect(screen.getByRole("heading", {name: "Wednesday"})).toBeInTheDocument();
    expect(screen.getByRole("img", {name: "91 children present, 12 absent"}).children).toHaveLength(103);
  });

  it("shows Friday on a weekend", () => {
    vi.useFakeTimers({now: new Date(2025, 0, 18)}); // sobota
    render(<AttendanceChart/>);

    expect(screen.getByRole("heading", {name: "Friday"})).toBeInTheDocument();
  });

  it("switches to the chosen day", () => {
    render(<AttendanceChart/>);
    const tuesday = screen.getByRole("button", {name: "Tuesday, 86% present"});
    fireEvent.click(tuesday);

    expect(tuesday).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img", {name: "89 children present, 14 absent"})).toBeInTheDocument();
  });
});

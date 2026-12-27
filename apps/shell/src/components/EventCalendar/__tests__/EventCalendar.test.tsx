import {render} from "@testing-library/react";
import EventCalendar from "../EventCalendar";

vi.mock("react-calendar", () => ({
  default: ({onChange, value}: { onChange: (date: Date) => void; value: Date }) => (
    <div>
      Mocked Calendar Component - Selected Date: {value.toDateString()}
      <button onClick={() => onChange(new Date())}>Change Date</button>
    </div>
  ),
}));

describe("EventCalendar Component", () => {
  // Stała data, bo kalendarz domyślnie zaznacza dzisiejszy dzień.
  beforeEach(() => {
    vi.useFakeTimers({now: new Date(2025, 0, 15)});
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("matches the snapshot", () => {
    const {asFragment} = render(<EventCalendar/>);

    // Snapshot assertion
    expect(asFragment()).toMatchSnapshot();
  });
});

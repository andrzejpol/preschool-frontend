import {fireEvent, render, screen, within} from "@testing-library/react";
import {apiClient} from "@preschool/auth";
import EventCalendar from "../EventCalendar";

const event = (eventId: number, title: string, eventDate: string, startTime = "10:00:00") =>
  ({eventId, title, eventDate, startTime, endTime: "13:00:00", group: "Motylki"});

describe("EventCalendar", () => {
  beforeEach(() => {
    // Podmieniamy sam zegar, żeby findBy dalej działało.
    vi.useFakeTimers({now: new Date(2025, 0, 15), toFake: ["Date"]});
    vi.spyOn(apiClient, "get").mockResolvedValue({data: [
      event(1, "Cinema", "2025-01-20"), event(2, "Zoo", "2025-01-15", "11:00:00"),
      event(3, "Breakfast", "2025-01-15", "08:30:00"), event(4, "Old trip", "2025-01-10"),
    ]});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const titles = async () => within(await screen.findByRole("list", {name: "Events"}))
    .getAllByRole("heading").map((heading) => heading.textContent);

  it("starts with the upcoming events in order", async () => {
    render(<EventCalendar/>);
    expect(await titles()).toEqual(["Breakfast", "Zoo", "Cinema"]);
    expect(screen.getByText("08:30–13:00, Motylki")).toBeInTheDocument();
    expect(screen.getAllByText("has events")).toHaveLength(3);
  });

  it("shows the events of the chosen day", async () => {
    render(<EventCalendar/>);
    await titles();
    const choose = (day: string) => fireEvent.click(screen.getByLabelText(day));

    choose("January 10, 2025");
    expect(screen.getByRole("heading", {name: "Events on 10 January"})).toBeInTheDocument();
    expect(await titles()).toEqual(["Old trip"]);
    choose("January 11, 2025");
    expect(screen.getByText("No events on this day.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", {name: "Show upcoming"}));
    expect(await titles()).toHaveLength(3);
  });

  it("explains an empty list and a failure", async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({data: []});
    const {unmount} = render(<EventCalendar/>);
    expect(await screen.findByText("No upcoming events.")).toBeInTheDocument();
    unmount();

    vi.mocked(apiClient.get).mockRejectedValueOnce(new Error("Network Error"));
    render(<EventCalendar/>);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the events");
  });
});

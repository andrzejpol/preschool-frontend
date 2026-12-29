import {fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import ChildrenPage from "../components/ChildrenPage";
import {today} from "../dates.ts";

// Język jest ustalany przy starcie, więc przeglądarka musi być polska jeszcze przed importami.
vi.hoisted(() => {
  Object.defineProperty(window.navigator, "languages", {value: ["pl-PL", "en-US"], configurable: true});
});

describe("Polish browser", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the app, plural forms, dates and shared components in Polish", async () => {
    const child = {id: 1, firstName: "Ola", lastName: "Lis", age: 4, status: "Approved", absences: ["2026-12-30"], hasCard: true};
    vi.spyOn(apiClient, "get").mockResolvedValue({data: [child, {...child, id: 2, firstName: "Jan", age: 5, status: "Pending"}]});
    render(<MemoryRouter><ChildrenPage/></MemoryRouter>);

    expect(await screen.findByRole("heading", {name: "Moje dzieci"})).toBeInTheDocument();
    expect(screen.getByText("4 lata")).toBeInTheDocument();
    expect(screen.getByText("5 lat")).toBeInTheDocument();
    expect(screen.getByText("Czeka na decyzję")).toBeInTheDocument();
    expect(screen.getByText(/30 gru 2026/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", {name: "Zgłoś nieobecność: Ola"}));
    expect(screen.getByLabelText("Pierwszy dzień")).toHaveValue(today());
    expect(screen.getByRole("button", {name: "Zamknij"})).toBeInTheDocument();
  });
});

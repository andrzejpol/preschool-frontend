import {render, screen, within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import {today} from "../../../dates.ts";
import Dashboard from "../Dashboard";
import type {DashboardData} from "../types.ts";

const forAdmin: DashboardData = {
  children: 5, childrenInGroups: 4, parents: 3, groups: 2, teachers: 1, withoutGroup: 1, applications: 2,
  week: ["13", "14", "15", "16", "17"].map((day) => ({date: `2025-01-${day}`, present: 0, absent: 0})),
};

const renderDashboard = () => render(<MemoryRouter><Dashboard/></MemoryRouter>);
const people = async () => within(await screen.findByRole("region", {name: "People"}));

describe("Dashboard", () => {
  let data: DashboardData;

  beforeEach(() => {
    data = forAdmin;
    vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({data: url === "/dashboard" ? data : []}));
  });

  afterEach(() => vi.restoreAllMocks());

  it("shows an admin the whole preschool and what is waiting for them", async () => {
    renderDashboard();
    const summary = await people();
    expect(summary.getAllByRole("heading").map((heading) => heading.parentElement!.textContent))
      .toEqual(["Children5", "Parents3", "Groups2", "Teachers1"]);
    expect(summary.getByRole("link", {name: "2 applications to review"})).toHaveAttribute("href", "/dashboard/students");
    expect(summary.getByRole("link", {name: "1 child without a group"})).toBeInTheDocument();
    expect(screen.getByText("of 4 children present")).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith("/dashboard", {params: {date: today()}});
  });

  it("shows a teacher only their groups", async () => {
    data = {...forAdmin, teachers: null, withoutGroup: null, applications: null};
    renderDashboard();
    const summary = await people();
    expect(summary.queryByText("Teachers")).not.toBeInTheDocument();
    expect(summary.queryByRole("list", {name: "To do"})).not.toBeInTheDocument();
  });

  it("keeps the events when the numbers cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockImplementation(async (url) => {
      if (url === "/dashboard") throw new Error("Network Error");
      return {data: []};
    });
    renderDashboard();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the numbers");
    expect(await screen.findByText("No upcoming events.")).toBeInTheDocument();
  });
});

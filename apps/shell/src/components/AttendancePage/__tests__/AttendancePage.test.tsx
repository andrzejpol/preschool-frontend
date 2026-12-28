import {act, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import {toast} from "react-toastify";
import configureStore from "redux-mock-store";
import {apiClient, type UserRole} from "@preschool/auth";
import {today} from "../../../dates.ts";
import AttendancePage from "../AttendancePage";

const ola = {id: 1, firstName: "Ola", lastName: "Lis", isPresent: null, absenceReported: false};
const jan = {id: 2, firstName: "Jan", lastName: "Wilk", isPresent: false, absenceReported: true};
const motylki = {id: 1, name: "Motylki", children: [ola, jan]};
const biedronki = {id: 2, name: "Biedronki", children: [ola]};

const renderPage = (userRole: UserRole = "Teacher") => render(
  <Provider store={configureStore([])({userData: {userRole}})}>
    <MemoryRouter><AttendancePage/></MemoryRouter>
  </Provider>
);

const group = (name: string) => within(screen.getByRole("region", {name}));
const button = (groupName: string, child: string, name: string) =>
  within(group(groupName).getByRole("group", {name: `Attendance of ${child}`})).getByRole("button", {name});

describe("AttendancePage", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: [motylki, biedronki]});
    vi.spyOn(apiClient, "put").mockResolvedValue({});
    vi.spyOn(toast, "error").mockReturnValue(1);
  });

  afterEach(() => vi.restoreAllMocks());

  it("shows today's attendance by group", async () => {
    renderPage();
    expect(await screen.findByText("0 of 2 present, 1 not marked")).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith(`/attendance/${today()}`);
    expect(button("Motylki", "Jan Wilk", "Absent")).toHaveAttribute("aria-pressed", "true");
    expect(button("Motylki", "Ola Lis", "Absent")).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByText("Parent reported absence")).toHaveLength(1);
    expect(screen.getByText("Jan Wilk").parentElement).toHaveTextContent("Parent reported absence");
    expect(button("Motylki", "Ola Lis", "Present")).toHaveAttribute("aria-pressed", "false");
  });

  it("marks a child in every group they belong to", async () => {
    renderPage();
    await screen.findByText("Motylki");
    fireEvent.click(button("Motylki", "Ola Lis", "Present"));

    expect(await screen.findByText("1 of 2 present")).toBeInTheDocument();
    expect(screen.getByText("1 of 1 present")).toBeInTheDocument();
    expect(button("Biedronki", "Ola Lis", "Present")).toHaveAttribute("aria-pressed", "true");
    expect(apiClient.put).toHaveBeenCalledWith(`/attendance/${today()}`, [{childId: 1, isPresent: true}]);
  });

  it("shows for a moment that the change was saved", async () => {
    renderPage();
    expect(await screen.findByText("Changes are saved automatically.")).toBeInTheDocument();
    await screen.findByText("Motylki");
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();

    vi.useFakeTimers();
    try {
      await act(async () => fireEvent.click(button("Motylki", "Jan Wilk", "Present")));
      expect(screen.getByText("Saved").closest("li")).toHaveTextContent("Jan Wilk");
      expect(screen.getByText("Jan Wilk: saved.")).toBeInTheDocument();

      // Ponowne kliknięcie odlicza czas od nowa.
      act(() => vi.advanceTimersByTime(2000));
      await act(async () => fireEvent.click(button("Motylki", "Jan Wilk", "Absent")));
      act(() => vi.advanceTimersByTime(2000));
      expect(screen.getByText("Saved")).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(1000));
      expect(screen.queryByText("Saved")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps the previous mark when saving fails", async () => {
    vi.mocked(apiClient.put).mockRejectedValue(new Error("Network Error"));
    renderPage();
    await screen.findByText("Motylki");
    fireEvent.click(button("Motylki", "Jan Wilk", "Present"));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Could not save the attendance of Jan Wilk."));
    await waitFor(() => expect(button("Motylki", "Jan Wilk", "Present")).toBeEnabled());
    expect(button("Motylki", "Jan Wilk", "Absent")).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Saved")).not.toBeInTheDocument();
  });

  it("ignores a late answer for another day and refuses future days", async () => {
    let answerToday: (response: unknown) => void = () => {};
    vi.mocked(apiClient.get).mockImplementation((url) => url === "/attendance/2026-01-15"
      ? Promise.resolve({data: [{...biedronki, name: "January"}]})
      : new Promise((resolve) => {
        answerToday = resolve;
      }));
    renderPage();
    fireEvent.change(screen.getByLabelText("Day"), {target: {value: "2026-01-15"}});
    expect(await screen.findByText("January")).toBeInTheDocument();

    answerToday({data: [motylki]});
    fireEvent.change(screen.getByLabelText("Day"), {target: {value: "2999-01-01"}});
    await waitFor(() => expect(screen.getByText("January")).toBeInTheDocument());
    expect(screen.queryByText("Motylki")).not.toBeInTheDocument();
    expect(apiClient.get).not.toHaveBeenCalledWith("/attendance/2999-01-01");
  });

  it("explains why there is nothing to mark", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({data: []});
    const {unmount} = renderPage();
    expect(await screen.findByText(/Ask an admin to assign you one/)).toBeInTheDocument();
    unmount();

    const admin = renderPage("Admin");
    expect(await screen.findByRole("link", {name: "Groups"})).toHaveAttribute("href", "/dashboard/groups");
    admin.unmount();

    vi.mocked(apiClient.get).mockResolvedValue({data: [{...motylki, children: []}]});
    renderPage();
    expect(await screen.findByText("No children in this group yet.")).toBeInTheDocument();
  });

  it("says when the attendance cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the attendance");
  });
});

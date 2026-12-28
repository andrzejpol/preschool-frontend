import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {toast} from "react-toastify";
import {apiClient} from "@preschool/auth";
import TeachersPage from "../TeachersPage";

const groups = [{id: 1, name: "Motylki"}, {id: 2, name: "Biedronki"}];
const teachers = [
  {id: 7, firstName: "Anna", lastName: "Kowal", email: "anna@example.test", groups: [groups[0]]},
  {id: 8, firstName: "Ewa", lastName: "Nowak", email: "ewa@example.test", groups: []},
];

const mockApi = (teachersData: unknown[], groupsData: unknown[] = groups) =>
  vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({data: url === "/teachers" ? teachersData : groupsData}));

const renderPage = () => render(<MemoryRouter><TeachersPage/></MemoryRouter>);
const card = (name: string) => screen.getByRole("heading", {name}).closest("li")!;

describe("TeachersPage", () => {
  beforeEach(() => {
    mockApi(teachers);
    vi.spyOn(toast, "success").mockReturnValue(1);
    vi.spyOn(toast, "error").mockReturnValue(1);
  });

  afterEach(() => vi.restoreAllMocks());

  it("shows teachers with their groups", async () => {
    renderPage();
    expect(screen.getByRole("status")).toHaveTextContent("Loading teachers...");

    await screen.findByText("anna@example.test");
    expect(within(card("Anna Kowal")).getByText("Motylki")).toBeInTheDocument();
    expect(within(card("Ewa Nowak")).getByText("No groups yet")).toBeInTheDocument();
  });

  it("saves the chosen groups", async () => {
    const put = vi.spyOn(apiClient, "put").mockResolvedValue({});
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Edit groups of Anna Kowal"}));

    expect(screen.getByLabelText("Motylki")).toBeChecked();
    fireEvent.click(screen.getByLabelText("Motylki"));
    fireEvent.click(screen.getByLabelText("Biedronki"));
    fireEvent.click(screen.getByRole("button", {name: "Save groups"}));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(put).toHaveBeenCalledWith("/teachers/7/groups", {groupIds: [2]});
    expect(within(card("Anna Kowal")).getByText("Biedronki")).toBeInTheDocument();
    expect(within(card("Anna Kowal")).queryByText("Motylki")).not.toBeInTheDocument();
  });

  it("keeps the dialog open when saving fails", async () => {
    vi.spyOn(apiClient, "put").mockRejectedValue(new Error("Network Error"));
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Assign groups of Ewa Nowak"}));
    fireEvent.click(screen.getByLabelText("Motylki"));
    fireEvent.click(screen.getByRole("button", {name: "Save groups"}));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByLabelText("Motylki")).toBeChecked();
    await waitFor(() => expect(screen.getByRole("button", {name: "Save groups"})).toBeEnabled());
  });

  it("finds a teacher by group", async () => {
    renderPage();
    fireEvent.change(await screen.findByLabelText("Search the list"), {target: {value: "motyl"}});

    expect(screen.getByRole("heading", {name: "Anna Kowal"})).toBeInTheDocument();
    expect(screen.queryByRole("heading", {name: "Ewa Nowak"})).not.toBeInTheDocument();
  });

  it("explains what to do when there are no teachers or groups", async () => {
    mockApi([]);
    const {unmount} = renderPage();
    expect(await screen.findByText("No one has the Teacher role yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "Users"})).toHaveAttribute("href", "/dashboard/users");
    unmount();

    mockApi(teachers, []);
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Assign groups of Ewa Nowak"}));
    expect(screen.getByRole("link", {name: "Groups"})).toHaveAttribute("href", "/dashboard/groups");
  });

  it("says when the list cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the teachers");
  });
});

import {fireEvent, render, screen, within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import ParentsPage from "../ParentsPage";

const parents = [
  {
    id: 3, firstName: "Maria", lastName: "Lis", email: "maria@example.test",
    children: [{id: 1, firstName: "Ola", lastName: "Lis", age: 4, status: "Approved"}, {id: 2, firstName: "Kuba", lastName: "Lis", age: 1, status: "Pending"}],
  },
  {id: 4, firstName: "Piotr", lastName: "Wilk", email: "piotr@example.test", children: []},
];

const renderPage = () => render(<MemoryRouter><ParentsPage/></MemoryRouter>);
const card = (name: string) => screen.getByRole("heading", {name}).closest("li")!;

describe("ParentsPage", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: parents});
  });

  afterEach(() => vi.restoreAllMocks());

  it("shows parents with their children", async () => {
    renderPage();
    expect(screen.getByRole("status")).toHaveTextContent("Loading parents...");

    await screen.findByText("maria@example.test");
    expect(apiClient.get).toHaveBeenCalledWith("/parents");
    expect(within(card("Maria Lis")).getAllByRole("listitem").map((child) => child.textContent))
      .toEqual(["Ola Lis4 years old", "Kuba Lis1 year oldWaiting for approval"]);
    expect(within(card("Piotr Wilk")).getByText("No children yet")).toBeInTheDocument();
  });

  it("finds a parent by a child's name", async () => {
    renderPage();
    const search = await screen.findByLabelText("Search the list");

    fireEvent.change(search, {target: {value: "kuba"}});
    expect(screen.getByRole("heading", {name: "Maria Lis"})).toBeInTheDocument();
    expect(screen.queryByRole("heading", {name: "Piotr Wilk"})).not.toBeInTheDocument();

    fireEvent.change(search, {target: {value: "nobody"}});
    expect(screen.getByText("Nothing matches your search.")).toBeInTheDocument();
  });

  it("explains how to add the first parent", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({data: []});
    renderPage();

    expect(await screen.findByText("No one has the Parent role yet.")).toBeInTheDocument();
    expect(screen.getByRole("link", {name: "Users"})).toHaveAttribute("href", "/dashboard/users");
  });

  it("says when the list cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    renderPage();

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the parents");
  });
});

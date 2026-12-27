import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {apiClient, type UserRole} from "@preschool/auth";
import GroupsApp from "../GroupsApp.tsx";

vi.mock("@preschool/auth", () => ({
  apiClient: {get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn()},
}));

const renderApp = (role: UserRole = "Admin") => render(
  <MemoryRouter>
    <GroupsApp role={role}/>
  </MemoryRouter>
);

describe("GroupsApp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(apiClient.get).mockResolvedValue({
      data: [{id: 1, name: "Motylki", supervisor: "Anna"}],
    });
  });

  // Store Groups żyje przez cały plik, więc ten test musi być przed pierwszym udanym pobraniem.
  it("says when the list cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    renderApp();

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the groups");
    expect(screen.queryByText("There is no data")).not.toBeInTheDocument();
  });

  it("shows a spinner, then groups from the API", async () => {
    renderApp();
    expect(screen.getByRole("status")).toHaveTextContent("Loading groups...");
    expect(await screen.findByText("Motylki")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith("/groups");
  });

  it("lets only an admin delete a group", async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({});
    const {unmount} = renderApp("Parent");
    const parentRow = (await screen.findByText("Motylki")).closest("tr")!;
    expect(parentRow.querySelector("button")).toBeNull();
    unmount();

    renderApp("Admin");
    const row = (await screen.findByText("Motylki")).closest("tr")!;
    fireEvent.click(row.querySelector("button")!);
    await waitFor(() => expect(screen.queryByText("Motylki")).not.toBeInTheDocument());
    expect(apiClient.delete).toHaveBeenCalledWith("/groups/1");
  });

  it("adds a group and closes the modal", async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {id: 2, name: "Biedronki", supervisor: "Ewa"},
    });
    renderApp();
    await screen.findByText("Motylki");

    fireEvent.click(screen.getByRole("button", {name: "Add group"}));
    fireEvent.change(screen.getByLabelText("Group name"), {target: {value: "Biedronki"}});
    fireEvent.click(screen.getByRole("button", {name: "Add"}));

    expect(await screen.findByText("Biedronki")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByLabelText("Group name")).not.toBeInTheDocument());
    expect(apiClient.post).toHaveBeenCalledWith("/groups", {
      id: expect.any(String),
      groupName: "Biedronki",
      supervisors: [],
    });
  });
});

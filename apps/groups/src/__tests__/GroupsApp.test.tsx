import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {apiClient} from "@preschool/auth";
import GroupsApp from "../GroupsApp.tsx";

vi.mock("@preschool/auth", () => ({
  apiClient: {get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn()},
}));

const renderApp = (role = "admin") => render(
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

  it("shows groups from the API", async () => {
    renderApp();
    expect(await screen.findByText("Motylki")).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith("/groups");
  });

  it("lets only an admin delete a group", async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({});
    const {unmount} = renderApp("parent");
    const parentRow = (await screen.findByText("Motylki")).closest("tr")!;
    expect(parentRow.querySelectorAll("button")).toHaveLength(1);
    unmount();

    renderApp("admin");
    const row = (await screen.findByText("Motylki")).closest("tr")!;
    fireEvent.click(row.querySelectorAll("button")[1]);
    await waitFor(() => expect(screen.queryByText("Motylki")).not.toBeInTheDocument());
    expect(apiClient.delete).toHaveBeenCalledWith("/groups/1");
  });

  it("adds a group and closes the modal", async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      data: {id: 2, name: "Biedronki", supervisor: "Ewa"},
    });
    renderApp();
    await screen.findByText("Motylki");

    fireEvent.click(screen.getByLabelText("Add group"));
    fireEvent.change(screen.getByLabelText("Group Name:"), {target: {value: "Biedronki"}});
    fireEvent.click(screen.getByRole("button", {name: "Add"}));

    expect(await screen.findByText("Biedronki")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByLabelText("Group Name:")).not.toBeInTheDocument());
    expect(apiClient.post).toHaveBeenCalledWith("/groups", {
      id: expect.any(String),
      groupName: "Biedronki",
      supervisors: [],
    });
  });
});

import {fireEvent, render, screen, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import {toast} from "react-toastify";
import configureStore from "redux-mock-store";
import {apiClient} from "@preschool/auth";
import UsersPage from "../UsersPage";

const users = [
  {id: 1, firstName: "Ewa", lastName: "Admin", email: "ewa@example.test", role: "Admin"},
  {id: 2, firstName: "Jan", lastName: "Nowy", email: "jan@example.test", role: "Guest"},
];

const renderPage = () => render(
  <Provider store={configureStore([])({userData: {userId: "1", userRole: "Admin"}})}>
    <UsersPage/>
  </Provider>
);

describe("UsersPage", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: users});
    vi.spyOn(toast, "success").mockReturnValue(1);
    vi.spyOn(toast, "error").mockReturnValue(1);
  });

  afterEach(() => vi.restoreAllMocks());

  it("lists guests first and locks the admin's own role", async () => {
    renderPage();
    expect(screen.getByRole("status")).toHaveTextContent("Loading users...");

    expect(await screen.findByLabelText("Role of Jan Nowy")).toBeEnabled();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Role of Ewa Admin")).toBeDisabled();
    expect(screen.getAllByRole("heading", {level: 3}).map((name) => name.textContent))
      .toEqual(["Jan Nowy", "Ewa Admin (you)"]);
  });

  it("saves the chosen role", async () => {
    const put = vi.spyOn(apiClient, "put").mockResolvedValue({});
    renderPage();

    fireEvent.change(await screen.findByLabelText("Role of Jan Nowy"), {target: {value: "Parent"}});

    await waitFor(() => expect(toast.success).toHaveBeenCalled());
    expect(put).toHaveBeenCalledWith("/users/2/role", {role: "Parent"});
    expect(screen.getByLabelText("Role of Jan Nowy")).toHaveValue("Parent");
  });

  it("keeps the old role when saving fails", async () => {
    vi.spyOn(apiClient, "put").mockRejectedValue(new Error("Network Error"));
    renderPage();

    fireEvent.change(await screen.findByLabelText("Role of Jan Nowy"), {target: {value: "Parent"}});

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(screen.getByLabelText("Role of Jan Nowy")).toHaveValue("Guest");
  });

  it("says when the list cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    renderPage();

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the users");
  });
});

import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {AxiosError, type AxiosResponse} from "axios";
import {Provider} from "react-redux";
import {toast} from "react-toastify";
import configureStore from "redux-mock-store";
import {apiClient} from "@preschool/auth";
import UsersPage from "../UsersPage";

const user = (id: number, firstName: string, role: string) => ({id, firstName, lastName: "Lis", email: `${id}@example.test`, role});
const child = (id: number, firstName: string, status: string) => ({id, firstName, lastName: "Lis", age: 4, status});

const responses: Record<string, unknown> = {
  "/users": [user(1, "Ewa", "Admin"), user(2, "Jan", "Guest"), user(3, "Anna", "Teacher"), user(4, "Maria", "Parent"), user(5, "Piotr", "Parent")],
  "/teachers": [{id: 3, groups: [{id: 1, name: "Motylki"}, {id: 2, name: "Biedronki"}]}],
  "/parents": [{id: 4, children: [child(1, "Ola", "Approved"), child(2, "Kuba", "Rejected")]}, {id: 5, children: [child(3, "Iga", "Rejected")]}],
};

const renderPage = () => render(
  <Provider store={configureStore([])({userData: {userId: "1", userRole: "Admin"}})}>
    <UsersPage/>
  </Provider>
);

const row = (name: string) => screen.getByRole("heading", {level: 3, name: new RegExp(name)}).closest("tr")!;
const open = async (name: string) => {
  fireEvent.click(await screen.findByRole("button", {name}));
  return within(screen.getByRole("dialog"));
};

describe("UsersPage", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({data: responses[url]}));
    vi.spyOn(apiClient, "put").mockResolvedValue({});
    vi.spyOn(toast, "success").mockReturnValue(1);
  });

  afterEach(() => vi.restoreAllMocks());

  it("lists guests first and does not offer changing the admin's own role", async () => {
    renderPage();
    expect(screen.getByRole("status")).toHaveTextContent("Loading users...");

    expect(await screen.findByRole("button", {name: "Assign role to Jan Lis"})).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getAllByRole("heading", {level: 3})[0]).toHaveTextContent("Jan Lis");
    expect(within(row("Ewa Lis \\(you\\)")).queryByRole("button")).not.toBeInTheDocument();
    expect(row("Ewa")).toHaveTextContent("Admin");
  });

  it("saves a role only after choosing and confirming it", async () => {
    renderPage();
    const dialog = await open("Assign role to Jan Lis");
    expect(dialog.getByRole("button", {name: "Change role"})).toBeDisabled();
    expect(dialog.queryByRole("radio", {name: /Guest/})).not.toBeInTheDocument();
    fireEvent.click(dialog.getByRole("radio", {name: /Parent/}));
    expect(apiClient.put).not.toHaveBeenCalled();
    fireEvent.click(dialog.getByRole("button", {name: "Change to Parent"}));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(apiClient.put).toHaveBeenCalledWith("/users/2/role", {role: "Parent"});
    expect(toast.success).toHaveBeenCalled();
    expect(row("Jan")).toHaveTextContent("Parent");
  });

  it("warns which groups a teacher will lose", async () => {
    renderPage();
    const dialog = await open("Change role of Anna Lis");
    expect(await dialog.findByText(/will lose these groups: Motylki, Biedronki/)).toBeInTheDocument();
  });

  it("blocks a parent with children, but not one with rejected applications", async () => {
    renderPage();
    let dialog = await open("Change role of Maria Lis");
    expect(await dialog.findByText("This role cannot be changed.")).toBeInTheDocument();
    expect(dialog.getByText(/is the parent of Ola Lis\./)).toBeInTheDocument();
    expect(dialog.queryByRole("radio")).not.toBeInTheDocument();
    fireEvent.click(dialog.getAllByRole("button", {name: "Close"})[0]);

    dialog = await open("Change role of Piotr Lis");
    expect(await dialog.findAllByRole("radio")).toHaveLength(3);
  });

  it("does not allow a change when the account cannot be checked", async () => {
    renderPage();
    await screen.findByText("Anna Lis");
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    const dialog = await open("Change role of Anna Lis");
    expect(await dialog.findByRole("alert")).toHaveTextContent("Could not check this account");
    expect(dialog.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("keeps the old role when saving fails", async () => {
    vi.mocked(apiClient.put)
      .mockRejectedValueOnce(new Error("Network Error"))
      .mockRejectedValueOnce(new AxiosError("Conflict", undefined, undefined, undefined, {status: 409} as AxiosResponse));
    renderPage();
    const dialog = await open("Assign role to Jan Lis");
    fireEvent.click(dialog.getByRole("radio", {name: /Teacher/}));
    fireEvent.click(dialog.getByRole("button", {name: "Change to Teacher"}));
    expect(await dialog.findByRole("alert")).toHaveTextContent("Could not change the role");
    fireEvent.click(dialog.getByRole("button", {name: "Change to Teacher"}));
    expect(await dialog.findByText(/has children in the preschool/)).toBeInTheDocument();
    expect(row("Jan")).toHaveTextContent("Guest");
  });

  it("says when the list cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the users");
  });
});

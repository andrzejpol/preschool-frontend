import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import configureStore from "redux-mock-store";
import {apiClient, type UserRole} from "@preschool/auth";
import StudentsPage from "../StudentsPage";

const groups = [{id: 1, name: "Motylki"}, {id: 2, name: "Biedronki"}];
const child = (studentId: number, firstName: string, status: string, parent = "Maria") => ({
  studentId, firstName, lastName: "Lis", dateOfBirth: "2022-03-10", age: 4, status,
  parent: {id: 3, firstName: parent, lastName: "Lis"}, groups: studentId === 1 ? [groups[0]] : [],
});

const renderPage = (userRole: UserRole = "Admin") => render(
  <Provider store={configureStore([])({userData: {userRole}})}>
    <MemoryRouter><StudentsPage/></MemoryRouter>
  </Provider>
);

const accepted = () => within(screen.getByRole("table")).queryAllByRole("link").map((link) => link.textContent);

describe("StudentsPage", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({
      data: url === "/groups" ? groups : [child(1, "Ola", "Approved"), child(2, "Kuba", "Pending"), child(3, "Iga", "Rejected"), child(4, "Jan", "Approved", "Piotr")],
    }));
    vi.spyOn(apiClient, "put").mockResolvedValue({});
  });

  afterEach(() => vi.restoreAllMocks());

  it("lists accepted children and finds them by the parent's name", async () => {
    renderPage();
    await screen.findByRole("table");
    expect(accepted()).toEqual(["Ola Lis", "Jan Lis"]);
    expect(screen.getByRole("link", {name: "Ola Lis"})).toHaveAttribute("href", "/dashboard/students/1");

    fireEvent.change(screen.getByLabelText("Search the list"), {target: {value: "piotr"}});
    expect(accepted()).toEqual(["Jan Lis"]);
    fireEvent.change(screen.getByLabelText("Search the list"), {target: {value: "motyl"}});
    expect(accepted()).toEqual(["Ola Lis"]);
  });

  it("saves the chosen groups", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Edit groups of Ola Lis"}));
    expect(screen.getByRole("dialog", {name: "Groups of Ola Lis"})).toBeInTheDocument();
    expect(screen.getByLabelText("Motylki")).toBeChecked();
    fireEvent.click(screen.getByLabelText("Motylki"));
    fireEvent.click(screen.getByLabelText("Biedronki"));
    fireEvent.click(screen.getByRole("button", {name: "Save groups"}));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(apiClient.put).toHaveBeenCalledWith("/students/1/groups", {groupIds: [2]});
    const row = screen.getByRole("link", {name: "Ola Lis"}).closest("tr")!;
    expect(within(row).getByRole("list", {name: "Groups"})).toHaveTextContent(/^Biedronki$/);
  });

  it("keeps the dialog open when saving the groups fails", async () => {
    vi.mocked(apiClient.put).mockRejectedValue(new Error("Network Error"));
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Assign groups of Jan Lis"}));
    fireEvent.click(screen.getByLabelText("Motylki"));
    const save = screen.getByRole("button", {name: "Save groups"});
    fireEvent.click(save);

    await waitFor(() => expect(save).toBeEnabled());
    expect(screen.getByLabelText("Motylki")).toBeChecked();
  });

  it("moves an accepted application to the list", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Accept Kuba Lis"}));

    await waitFor(() => expect(accepted()).toContain("Kuba Lis"));
    expect(apiClient.put).toHaveBeenCalledWith("/students/2/status", {status: "Approved"});
    expect(screen.queryByText(/Waiting for your decision/)).not.toBeInTheDocument();
  });

  it("lets the admin change their mind about a rejected child", async () => {
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Reject Kuba Lis"}));

    expect(await screen.findByText("Not accepted (2)")).toBeInTheDocument();
    expect(apiClient.put).toHaveBeenCalledWith("/students/2/status", {status: "Rejected"});
    expect(accepted()).not.toContain("Kuba Lis");
    expect(screen.getByRole("button", {name: "Accept Kuba Lis", hidden: true})).toBeInTheDocument();
  });

  it("keeps the application when saving fails", async () => {
    vi.mocked(apiClient.put).mockRejectedValue(new Error("Network Error"));
    renderPage();
    const accept = await screen.findByRole("button", {name: "Accept Kuba Lis"});
    fireEvent.click(accept);

    await waitFor(() => expect(accept).toBeEnabled());
    expect(screen.getByText("Waiting for your decision (1)")).toBeInTheDocument();
  });

  it("does not offer decisions or group changes to a teacher", async () => {
    renderPage("Teacher");
    await screen.findByRole("table");
    expect(screen.queryByText(/Waiting for your decision|Not accepted/)).not.toBeInTheDocument();
    expect(screen.getByText("Motylki")).toBeInTheDocument();
    expect(screen.queryByRole("button", {name: /groups of/})).not.toBeInTheDocument();
    expect(apiClient.get).not.toHaveBeenCalledWith("/groups");
  });

  it("says when the list cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the students");
  });
});

import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import configureStore from "redux-mock-store";
import {apiClient, type UserRole} from "@preschool/auth";
import StudentsPage from "../StudentsPage";

const child = (studentId: number, firstName: string, status: string, parent = "Maria") => ({
  studentId, firstName, lastName: "Lis", dateOfBirth: "2022-03-10", age: 4, status,
  parent: {id: 3, firstName: parent, lastName: "Lis"},
});

const renderPage = (userRole: UserRole = "Admin") => render(
  <Provider store={configureStore([])({userData: {userRole}})}>
    <MemoryRouter><StudentsPage/></MemoryRouter>
  </Provider>
);

const accepted = () => within(screen.getByRole("table")).queryAllByRole("link").map((link) => link.textContent);

describe("StudentsPage", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({
      data: [child(1, "Ola", "Approved"), child(2, "Kuba", "Pending"), child(3, "Iga", "Rejected"), child(4, "Jan", "Approved", "Piotr")],
    });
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

  it("does not offer decisions to a teacher", async () => {
    renderPage("Teacher");
    await screen.findByRole("table");
    expect(screen.queryByText(/Waiting for your decision|Not accepted/)).not.toBeInTheDocument();
  });

  it("says when the list cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Network Error"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the students");
  });
});

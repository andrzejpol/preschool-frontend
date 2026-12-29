import "regenerator-runtime/runtime";
import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {Provider} from "react-redux";
import configureStore from "redux-mock-store";
import {apiClient, type UserRole} from "@preschool/auth";
import StudentDetailPage from "../StudentDetailPage";

const student = {
  studentId: 7, firstName: "Ola", lastName: "Lis", dateOfBirth: "2022-03-10", age: 4, status: "Approved",
  parent: {id: 3, firstName: "Maria", lastName: "Lis"}, groups: [{id: 1, name: "Motylki"}],
};
const opinion = (id: number, content: string) => ({
  id, content, createdAt: "2026-12-20T12:00:00Z", author: {id: 2, firstName: "Anna", lastName: "Kowal"},
});

const card = {updatedAt: "2026-12-20T12:00:00Z", allergies: "Nuts", healthNotes: "", people: []};

const mockGet = (data: object) => vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({
  data: url === "/students/7" ? data : url === "/students/7/card" ? card : [opinion(1, "Shares toys")],
}));

const renderPage = (userId = "2", userRole: UserRole = "Teacher") => render(
  <Provider store={configureStore([])({userData: {userId, userRole}})}>
    <MemoryRouter initialEntries={["/students/7"]}>
      <Routes><Route path="/students/:id" element={<StudentDetailPage/>}/></Routes>
    </MemoryRouter>
  </Provider>
);

describe("StudentDetailPage", () => {
  beforeEach(() => {
    mockGet(student);
  });

  afterEach(() => vi.restoreAllMocks());

  it("shows the child and their opinions", async () => {
    renderPage();
    expect(await screen.findByRole("heading", {name: "Ola Lis"})).toBeInTheDocument();
    expect(screen.getByText("Parent: Maria Lis")).toBeInTheDocument();
    expect(screen.getByText("Motylki")).toBeInTheDocument();
    expect(screen.getByText("Shares toys")).toBeInTheDocument();
    expect(await screen.findByText("Nuts")).toBeInTheDocument();
    expect(screen.getByText("20/12/2026")).toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledWith("/reviews/student/7");
  });

  it("saves a new opinion and rejects an empty or too long one", async () => {
    vi.spyOn(apiClient, "post").mockResolvedValue({data: opinion(2, "Sings well")});
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Add opinion"}));
    expect(screen.getByText("The child's parent will be able to read it.")).toBeInTheDocument();
    const add = screen.getByRole("button", {name: "Add"});
    const type = (value: string) => fireEvent.change(screen.getByLabelText("Opinion"), {target: {value}});

    fireEvent.click(add);
    expect(screen.getByText("Write something first")).toBeInTheDocument();
    type("x".repeat(501));
    fireEvent.click(add);
    expect(screen.getByText(/Use up to 500 characters/)).toBeInTheDocument();
    expect(apiClient.post).not.toHaveBeenCalled();

    type("Sings well");
    fireEvent.click(add);
    expect(await screen.findByText("Sings well", {selector: "p"})).toBeInTheDocument();
    expect(apiClient.post).toHaveBeenCalledWith("/reviews", {studentId: 7, content: "Sings well"});
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("lets the author change their opinion", async () => {
    vi.spyOn(apiClient, "put").mockResolvedValue({});
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Edit opinion"}));
    fireEvent.change(screen.getByLabelText("Opinion"), {target: {value: "Shares everything"}});
    fireEvent.click(screen.getByRole("button", {name: "Save"}));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByText("Shares everything")).toBeInTheDocument();
    expect(screen.queryByText("Shares toys")).not.toBeInTheDocument();
  });

  it("deletes an opinion only after confirming", async () => {
    vi.spyOn(apiClient, "delete").mockRejectedValueOnce(new Error("Network Error")).mockResolvedValue({});
    renderPage();
    fireEvent.click(await screen.findByRole("button", {name: "Delete opinion"}));
    expect(apiClient.delete).not.toHaveBeenCalled();

    const confirm = within(screen.getByRole("dialog")).getByRole("button", {name: "Delete"});
    fireEvent.click(confirm);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete the opinion");
    fireEvent.click(confirm);
    expect(await screen.findByText("No opinions yet.")).toBeInTheDocument();
    expect(apiClient.delete).toHaveBeenLastCalledWith("/reviews/1");
  });

  it.each<[string, UserRole, number]>([["9", "Teacher", 0], ["1", "Admin", 1]])(
    "does not let user %s (%s) change someone else's opinion", async (userId, role, deleteButtons) => {
      renderPage(userId, role);
      expect(await screen.findByText("Shares toys")).toBeInTheDocument();
      expect(screen.queryByRole("button", {name: "Edit opinion"})).not.toBeInTheDocument();
      expect(screen.queryAllByRole("button", {name: "Delete opinion"})).toHaveLength(deleteButtons);
    });

  it("does not take opinions about a child who is not accepted", async () => {
    mockGet({...student, status: "Pending"});
    renderPage();
    expect(await screen.findByText("Waiting for approval")).toBeInTheDocument();
    expect(apiClient.get).not.toHaveBeenCalledWith("/students/7/card");
    expect(screen.queryByRole("button", {name: "Add opinion"})).not.toBeInTheDocument();
  });

  it("says when the child cannot be loaded", async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error("Request failed"));
    renderPage();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load this child");
  });
});

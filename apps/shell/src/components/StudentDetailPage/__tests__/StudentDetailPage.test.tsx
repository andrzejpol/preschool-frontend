import "regenerator-runtime/runtime";
import {fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import {apiClient} from "@preschool/auth";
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

const renderPage = () => render(
  <MemoryRouter initialEntries={["/students/7"]}>
    <Routes><Route path="/students/:id" element={<StudentDetailPage/>}/></Routes>
  </MemoryRouter>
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

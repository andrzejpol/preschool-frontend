// Tak jak w main.tsx: potrzebuje tego react-speech-recognition.
import "regenerator-runtime/runtime";
import {configureStore} from "@reduxjs/toolkit";
import {render, screen} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import {apiClient, type UserRole} from "@preschool/auth";
import App from "../App";
import store from "../store/store";

// Store czyta token już przy imporcie, więc zastępnik musi powstać przed importami.
const session = vi.hoisted(() => {
  const session = {token: null as string | null};
  vi.stubGlobal("localStorage", {getItem: () => session.token});
  return session;
});

vi.mock("groups/GroupsApp", () => ({default: () => <h1>All Groups</h1>}));

const encode = (value: object) => btoa(JSON.stringify(value));

const openPage = (path: string, role: UserRole | null) => {
  session.token = role && `${encode({alg: "none"})}.${encode({Id: "1", FirstName: "Ewa", Role: role})}.x`;
  const state = {...store.getState(), userData: {userId: "1", userFirstName: "Ewa", userRole: role ?? ""}};

  render(
    <Provider store={configureStore({reducer: () => state})}>
      <MemoryRouter initialEntries={[path]}>
        <App/>
      </MemoryRouter>
    </Provider>
  );
};

const forbidden = () => screen.queryByText("403 - Not Authorized");

const adminPages = [
  "/dashboard/teachers", "/dashboard/teachers/1",
  "/dashboard/parents", "/dashboard/parents/1",
  "/dashboard/groups", "/dashboard/attendance", "/dashboard/events",
  "/dashboard/users", "/dashboard/messages",
];
const studentPages = ["/dashboard/students", "/dashboard/students/1"];
const allPages = [...adminPages, ...studentPages, "/settings"];

describe("App routes", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: []});
  });

  afterEach(() => vi.restoreAllMocks());

  it.each(allPages)("opens %s for an admin", async (path) => {
    openPage(path, "Admin");
    // Users i Groups doczytują się po pierwszym renderze.
    await vi.waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());
    expect(forbidden()).not.toBeInTheDocument();
    expect(screen.queryByText(/404/)).not.toBeInTheDocument();
  });

  it.each([...studentPages, "/settings"])("opens %s for a teacher", (path) => {
    openPage(path, "Teacher");
    expect(forbidden()).not.toBeInTheDocument();
  });

  it.each(adminPages)("blocks %s for a teacher", (path) => {
    openPage(path, "Teacher");
    expect(forbidden()).toBeInTheDocument();
  });

  it.each([...adminPages, ...studentPages])("blocks %s for a parent", (path) => {
    openPage(path, "Parent");
    expect(forbidden()).toBeInTheDocument();
  });

  it("opens /settings for a parent", () => {
    openPage("/settings", "Parent");
    expect(forbidden()).not.toBeInTheDocument();
  });

  it.each(allPages)("shows a guest the waiting page instead of %s", (path) => {
    openPage(path, "Guest");
    expect(screen.getByText("Your account is waiting for a role")).toBeInTheDocument();
  });

  it.each(allPages)("sends %s to the login page without a session", (path) => {
    openPage(path, null);
    expect(screen.getByRole("button", {name: "Log In"})).toBeInTheDocument();
  });

  it("links a student to the parents page only for an admin", () => {
    openPage("/dashboard/students/1", "Teacher");
    expect(screen.getByText("Shortcuts")).toBeInTheDocument();
    expect(screen.queryByText("Student's Parents")).not.toBeInTheDocument();
  });
});

// Tak jak w main.tsx: potrzebuje tego react-speech-recognition.
import "regenerator-runtime/runtime";
import {configureStore} from "@reduxjs/toolkit";
import {fireEvent, render, screen} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import {apiClient, type UserRole} from "@preschool/auth";
// App ładuje mikrofrontendy leniwie. Wczytanie ich już tutaj nie zużywa limitu czasu pierwszego testu, który je otwiera.
import "groups/GroupsApp";
import "messages/MessagesApp";
import App from "../App";
import store from "../store/store";

// Testy nie łączą się z serwerem.
vi.mock("../liveConversations.ts", () => ({
  connectToConversations: () => () => {},
  subscribeToConversations: () => () => {},
}));

// Store czyta token już przy imporcie, więc zastępnik musi powstać przed importami.
const session = vi.hoisted(() => {
  const session = {token: null as string | null};
  vi.stubGlobal("localStorage", {getItem: () => session.token, removeItem: () => {}});
  return session;
});

const encode = (value: object) => btoa(JSON.stringify(value));

const openPage = (path: string, role: UserRole | null) => {
  session.token = role && `${encode({alg: "none"})}.${encode({Id: "1", FirstName: "Ewa", Role: role})}.x`;
  const state = {...store.getState(), userData: {userId: "1", userFirstName: "Ewa", userRole: role ?? ""}};

  return render(
    <Provider store={configureStore({reducer: () => state})}>
      <MemoryRouter initialEntries={[path]}>
        <App/>
      </MemoryRouter>
    </Provider>
  );
};

const loaded = () => vi.waitFor(() => expect(screen.queryByRole("status")).not.toBeInTheDocument());

const forbidden = () => screen.queryByText("403 - Not Authorized");

const adminPages = [
  "/dashboard/teachers",
  "/dashboard/parents",
  "/dashboard/groups", "/dashboard/events",
  "/dashboard/users",
];
const staffPages = ["/dashboard/students", "/dashboard/students/1", "/dashboard/attendance"];
const messagesPage = "/dashboard/messages";
const cardPage = "/dashboard/children/1/card";
const allPages = [...adminPages, ...staffPages, "/settings"];

describe("App routes", () => {
  beforeEach(() => {
    const student = {
      studentId: 1, firstName: "Ola", lastName: "Lis", dateOfBirth: "2022-03-10", age: 4, status: "Approved",
      parent: {id: 3, firstName: "Maria", lastName: "Lis"}, groups: [],
    };
    const responses: Record<string, unknown> = {
      "/groups": [{id: 1, name: "Motylki", supervisor: "Anna"}],
      "/students": [student],
      "/students/1": student,
      "/students/1/card": {updatedAt: null, allergies: null, healthNotes: "", people: []},
      "/children/1/card": {updatedAt: null, allergies: null, healthNotes: "", people: []},
      "/dashboard": {
        children: 1, childrenInGroups: 1, parents: 1, groups: 1, teachers: 1, withoutGroup: 0, applications: 1,
        week: [{date: "2026-12-28", present: 1, absent: 0}],
      },
    };
    vi.spyOn(apiClient, "get").mockImplementation(async (url) => ({data: responses[url] ?? []}));
  });

  afterEach(() => vi.restoreAllMocks());

  it.each<UserRole>(["Teacher", "Parent"])("opens messages for the role %s", async (role) => {
    openPage(messagesPage, role);
    expect(await screen.findByText(/There are no conversations yet/)).toBeInTheDocument();
  });

  it("opens only announcements for an admin", async () => {
    openPage(messagesPage, "Admin");
    expect(await screen.findByText("There are no announcements yet.")).toBeInTheDocument();
    expect(vi.mocked(apiClient.get).mock.calls.flat().join()).not.toContain("conversations");
  });

  it.each(allPages)("opens %s for an admin", async (path) => {
    openPage(path, "Admin");
    // Users i Groups doczytują się po pierwszym renderze.
    await loaded();
    expect(forbidden()).not.toBeInTheDocument();
    expect(screen.queryByText(/404/)).not.toBeInTheDocument();
  });

  it.each([...staffPages, "/settings"])("opens %s for a teacher", (path) => {
    openPage(path, "Teacher");
    expect(forbidden()).not.toBeInTheDocument();
  });

  it.each(adminPages)("blocks %s for a teacher", (path) => {
    openPage(path, "Teacher");
    expect(forbidden()).toBeInTheDocument();
  });

  it.each([...adminPages, ...staffPages])("blocks %s for a parent", (path) => {
    openPage(path, "Parent");
    expect(forbidden()).toBeInTheDocument();
  });

  it.each<UserRole>(["Admin", "Teacher"])("lets only a parent edit the card, not the role %s", async (role) => {
    const {unmount} = openPage(cardPage, role);
    expect(forbidden()).toBeInTheDocument();
    unmount();

    openPage(cardPage, "Parent");
    expect(screen.getByRole("heading", {name: "Child card"})).toBeInTheDocument();
    await loaded();
  });

  it("shows a parent their children on the home page", async () => {
    openPage("/dashboard", "Parent");
    expect(await screen.findByText("You have not added any children yet.")).toBeInTheDocument();
    expect(screen.queryByRole("heading", {name: "Dashboard"})).not.toBeInTheDocument();
  });

  it.each<UserRole>(["Admin", "Teacher"])("shows the statistics on the home page to the role %s", (role) => {
    openPage("/dashboard", role);
    expect(screen.getByRole("heading", {name: "Dashboard"})).toBeInTheDocument();
    expect(screen.queryByRole("heading", {name: "My children"})).not.toBeInTheDocument();
  });

  it("shows the public page at / and leads to the right place", () => {
    const link = (name: string) => screen.queryByRole("link", {name});
    const {unmount} = openPage("/", null);
    expect(screen.getByRole("heading", {level: 1})).toHaveTextContent("Staying home today?");
    expect(link("Log in")).toHaveAttribute("href", "/login");
    expect(link("Create an account")).toHaveAttribute("href", "/register");
    unmount();

    openPage("/", "Parent");
    expect(link("Go to your home page")).toHaveAttribute("href", "/dashboard");
    expect(link("Log in")).not.toBeInTheDocument();
    expect(link("Create an account")).not.toBeInTheDocument();
  });

  it("opens /settings for a parent", () => {
    openPage("/settings", "Parent");
    expect(screen.getByRole("heading", {name: "Settings"})).toBeInTheDocument();
  });

  it.each(allPages)("shows a guest the waiting page instead of %s", (path) => {
    openPage(path, "Guest");
    expect(screen.getByText("Your account is waiting for a role")).toBeInTheDocument();
  });

  it.each(allPages)("sends %s to the login page without a session", (path) => {
    openPage(path, null);
    expect(screen.getByRole("button", {name: "Log In"})).toBeInTheDocument();
  });

  // Przechodzi po linkach od strony głównej, więc nowy link donikąd od razu tu wyjdzie.
  it.each<UserRole>(["Admin", "Teacher", "Parent", "Guest"])("has no dead links for the role %s", async (role) => {
    const queue = ["/dashboard"];
    const seen = new Set(queue);
    const dead: string[] = [];

    for (const path of queue) {
      const {container, unmount} = openPage(path, role);
      await loaded();
      if (forbidden() || screen.queryByText(/404/)) dead.push(path);
      // Linki w menu konta są widoczne dopiero po jego otwarciu.
      screen.queryAllByRole("button", {name: /Account menu/}).forEach((button) => fireEvent.click(button));

      container.querySelectorAll('a[href^="/"]').forEach((link) => {
        // Wystarczy jedna strona szczegółów z każdej listy.
        const href = link.getAttribute("href")!;
        const pattern = href.replace(/\d+$/, ":id");
        if (seen.has(pattern)) return;
        seen.add(pattern);
        queue.push(href);
      });
      unmount();
    }

    expect(dead).toEqual([]);
    expect(queue.length).toBeGreaterThan(1);
  }, 20_000);
});

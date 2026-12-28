import {render, screen, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import configureStore from "redux-mock-store";
import {apiClient, type UserRole} from "@preschool/auth";
import {setUnreadMessages} from "../../../slices/unreadMessagesSlice.ts";
import Menu from "../Menu";

const renderMenu = (userRole: UserRole, unreadMessages = 0, store = configureStore([])({userData: {userRole}, unreadMessages})) => {
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Menu/>
      </MemoryRouter>
    </Provider>
  );

  return screen.getAllByRole("link").slice(1).map((link) => link.textContent);
};

const shared = ["Settings", "Logout"];

describe("Menu Component", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: {count: 3}});
  });

  afterEach(() => vi.restoreAllMocks());

  it("shows the number of unread messages, up to 99", () => {
    renderMenu("Parent", 3);
    expect(screen.getByRole("link", {name: /Messages/})).toHaveTextContent("3 unread");
    renderMenu("Parent", 120);
    expect(screen.getAllByRole("link", {name: /Messages/})[1]).toHaveTextContent("99+ unread");
  });

  it("asks for the number only when the role has messages", async () => {
    renderMenu("Admin");
    renderMenu("Guest");
    expect(apiClient.get).not.toHaveBeenCalled();

    const store = configureStore([])({userData: {userRole: "Teacher"}, unreadMessages: 0});
    renderMenu("Teacher", 0, store);
    await waitFor(() => expect(store.getActions()).toEqual([setUnreadMessages(3)]));
    expect(apiClient.get).toHaveBeenCalledExactlyOnceWith("/conversations/unread");
  });

  it("shows every section to an admin", () => {
    expect(renderMenu("Admin")).toEqual([
      "Home", "Teachers", "Students", "Parents", "Groups", "Attendance", "Events", "Users", ...shared,
    ]);
  });

  it("limits the menu for teachers", () => {
    expect(renderMenu("Teacher")).toEqual(["Home", "Students", "Attendance", "Messages", ...shared]);
  });

  it("limits the menu for parents", () => {
    expect(renderMenu("Parent")).toEqual(["Home", "Messages", ...shared]);
  });

  it("leaves guests a way to log out", () => {
    expect(renderMenu("Guest")).toEqual(["Home", "Logout"]);
  });
});

import {cleanup, render, screen, waitFor} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import configureStore from "redux-mock-store";
import {apiClient, type UserRole} from "@preschool/auth";
import {setUnreadMessages, type UnreadMessages} from "../../../slices/unreadMessagesSlice.ts";
import {connectToConversations, subscribeToConversations} from "../../../liveConversations.ts";
import Menu from "../Menu";

vi.mock("../../../liveConversations.ts", () => ({connectToConversations: vi.fn(), subscribeToConversations: vi.fn()}));

const none = {conversations: 0, announcements: 0};

const renderMenu = (userRole: UserRole, unreadMessages = none, store = configureStore([])({userData: {userRole}, unreadMessages})) => {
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
  const disconnect = vi.fn();

  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: {count: 3}});
    vi.mocked(connectToConversations).mockReturnValue(disconnect);
    vi.mocked(subscribeToConversations).mockReturnValue(() => {});
  });

  afterEach(() => vi.resetAllMocks());

  it("refreshes the number on every signal and disconnects when it goes away", async () => {
    const store = configureStore([])({userData: {userRole: "Parent"}, unreadMessages: none});
    renderMenu("Parent", none, store);
    await waitFor(() => expect(store.getActions()).toHaveLength(1));

    vi.mocked(subscribeToConversations).mock.calls[0][0](5);
    await waitFor(() => expect(store.getActions()).toHaveLength(2));
    expect(disconnect).not.toHaveBeenCalled();
    cleanup();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it("shows the number of unread messages, up to 99", () => {
    renderMenu("Parent", {conversations: 2, announcements: 1});
    expect(screen.getByRole("link", {name: /Messages/})).toHaveTextContent("3 unread");
    renderMenu("Parent", {conversations: 120, announcements: 0});
    expect(screen.getAllByRole("link", {name: /Messages/})[1]).toHaveTextContent("99+ unread");
  });

  it("does not connect guests", () => {
    renderMenu("Guest");
    expect(apiClient.get).not.toHaveBeenCalled();
    expect(connectToConversations).not.toHaveBeenCalled();
  });

  it.each<[UserRole, string[], UnreadMessages]>([
    ["Admin", [], none],
    ["Teacher", ["/conversations/unread"], {conversations: 3, announcements: 0}],
    ["Parent", ["/conversations/unread", "/announcements/unread"], {conversations: 3, announcements: 3}],
  ])("asks only for the numbers that concern the role %s", async (role, urls, unread) => {
    const store = configureStore([])({userData: {userRole: role}, unreadMessages: none});
    renderMenu(role, none, store);
    await waitFor(() => expect(store.getActions()).toEqual([setUnreadMessages(unread)]));
    expect(vi.mocked(apiClient.get).mock.calls.flat()).toEqual(urls);
    expect(connectToConversations).toHaveBeenCalledOnce();
  });

  it("shows every section to an admin", () => {
    expect(renderMenu("Admin")).toEqual([
      "Home", "Teachers", "Students", "Parents", "Groups", "Attendance", "Events", "Users", "Messages", ...shared,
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

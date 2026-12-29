import {render, screen} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import configureStore from "redux-mock-store";
import {apiClient, type UserRole} from "@preschool/auth";
import DashboardLayout from "../DashboardLayout";

vi.mock("../../../liveConversations.ts", () => ({
  connectToConversations: () => () => {},
  subscribeToConversations: () => () => {},
}));

const renderLayout = (userRole: UserRole) => render(
  <Provider store={configureStore([])({userData: {userFirstName: "Anna", userRole}, unreadMessages: {conversations: 0, announcements: 0}})}>
    <MemoryRouter initialEntries={["/dashboard/teachers"]}>
      <Routes>
        <Route path="/dashboard" element={<DashboardLayout/>}>
          <Route path="teachers" element={<p>Teachers list</p>}/>
        </Route>
      </Routes>
    </MemoryRouter>
  </Provider>
);

describe("DashboardLayout", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: {count: 0}});
  });

  afterEach(() => vi.restoreAllMocks());

  it("shows the page to users with a role", () => {
    renderLayout("Parent");
    expect(screen.getByText("Teachers list")).toBeInTheDocument();
  });

  it("shows guests only the waiting message, on every page", () => {
    renderLayout("Guest");
    expect(screen.getByText("Your account is waiting for a role")).toBeInTheDocument();
    expect(screen.queryByText("Teachers list")).not.toBeInTheDocument();
  });
});

import {render, screen} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import configureStore from "redux-mock-store";
import type {UserRole} from "@preschool/auth";
import Menu from "../Menu";

const renderMenu = (userRole: UserRole) => {
  render(
    <Provider store={configureStore([])({userData: {userRole}})}>
      <MemoryRouter>
        <Menu/>
      </MemoryRouter>
    </Provider>
  );

  return screen.getAllByRole("link").slice(1).map((link) => link.textContent);
};

const shared = ["Profile", "Settings", "Logout"];

describe("Menu Component", () => {
  it("shows every section to an admin", () => {
    expect(renderMenu("Admin")).toEqual([
      "Home", "Teachers", "Students", "Parents", "Groups", "Attendance", "Events", "Users", "Messages", ...shared,
    ]);
  });

  it("limits the menu for teachers", () => {
    expect(renderMenu("Teacher")).toEqual(["Home", "Students", "My Messages", ...shared]);
  });

  it("limits the menu for parents", () => {
    expect(renderMenu("Parent")).toEqual(["Home", "My kids", "My Messages", ...shared]);
  });

  it("leaves guests a way to log out", () => {
    expect(renderMenu("Guest")).toEqual(["Home", "Logout"]);
  });
});

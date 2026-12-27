import {render, screen} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import configureStore from "redux-mock-store";
import type {UserData} from "@preschool/auth";
import RoleBasedRoute from "../RoleBasedRoute";

const renderRoute = (userRole: UserData["userRole"]) => render(
  <Provider store={configureStore([])({userData: {userRole}})}>
    <MemoryRouter initialEntries={["/students"]}>
      <Routes>
        <Route path="/students" element={
          <RoleBasedRoute allowedRoles={["Admin", "Teacher"]}><p>Students</p></RoleBasedRoute>
        }/>
        <Route path="/dashboard/not-authorized" element={<p>403</p>}/>
      </Routes>
    </MemoryRouter>
  </Provider>
);

describe("RoleBasedRoute", () => {
  it("lets allowed roles in", () => {
    renderRoute("Teacher");
    expect(screen.getByText("Students")).toBeInTheDocument();
  });

  it.each(["Parent", ""] as const)("sends the role '%s' to the 403 page", (role) => {
    renderRoute(role);
    expect(screen.getByText("403")).toBeInTheDocument();
  });
});

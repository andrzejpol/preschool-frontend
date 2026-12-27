import {render, screen} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter, Route, Routes} from "react-router-dom";
import configureStore from "redux-mock-store";
import {clearUserData, logout} from "@preschool/auth";
import Logout from "../Logout";

vi.mock("@preschool/auth", () => ({
  logout: vi.fn(),
  clearUserData: () => ({type: "userData/clearUserData"}),
}));

describe("Logout Component", () => {
  it("removes the token and the user data, then opens the login page", () => {
    const store = configureStore([])({});

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/logout"]}>
          <Routes>
            <Route path="/logout" element={<Logout/>}/>
            <Route path="/login" element={<p>Login page</p>}/>
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(logout).toHaveBeenCalled();
    expect(store.getActions()).toEqual([clearUserData()]);
  });
});

import {fireEvent, render, screen} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import configureStore from "redux-mock-store";
import type {UserRole} from "@preschool/auth";
import Navbar from "../Navbar";

const renderNavbar = (userRole: UserRole) => {
  render(
    <Provider store={configureStore([])({userData: {userFirstName: "John", userRole}})}>
      <MemoryRouter><Navbar/></MemoryRouter>
    </Provider>
  );
  return screen.getByRole("button", {name: /Witaj, John.*Account menu/});
};
const links = () => screen.queryAllByRole("link").map((link) => `${link.textContent} ${link.getAttribute("href")}`);

describe("Navbar", () => {
  it("opens settings and logging out from the avatar", () => {
    const button = renderNavbar("Admin");
    expect(button).toHaveTextContent("Admin");
    expect(links()).toEqual([]);

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(links()).toEqual(["Settings /settings", "Log out /logout"]);
    fireEvent.click(button);
    expect(links()).toEqual([]);
  });

  it("closes on Escape, a click outside and after choosing", () => {
    const button = renderNavbar("Parent");
    const closers = [
      () => fireEvent.keyDown(document, {key: "Escape"}),
      () => fireEvent.pointerDown(document.body),
      () => fireEvent.click(screen.getByRole("link", {name: "Settings"})),
    ];
    closers.forEach((close) => {
      fireEvent.click(button);
      expect(links()).toHaveLength(2);
      close();
      expect(links()).toEqual([]);
    });
  });

  it("leaves guests only a way to log out", () => {
    fireEvent.click(renderNavbar("Guest"));
    expect(links()).toEqual(["Log out /logout"]);
  });
});

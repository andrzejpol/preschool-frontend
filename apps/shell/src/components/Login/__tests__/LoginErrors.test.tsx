import {fireEvent, render, screen} from "@testing-library/react";
import {Provider} from "react-redux";
import {MemoryRouter} from "react-router-dom";
import configureStore from "redux-mock-store";
import {login} from "@preschool/auth";
import Login from "../Login";

vi.mock("@preschool/auth", async (importOriginal) => ({
  ...await importOriginal<typeof import("@preschool/auth")>(),
  login: vi.fn(),
}));

describe("Login errors", () => {
  it.each([
    ["wrong credentials", {response: {status: 401}}, "Invalid email or password."],
    ["a server that does not answer", new Error("Network Error"), "Could not log in. Please try again later."],
  ])("explains %s", async (_name, error, message) => {
    vi.mocked(login).mockRejectedValueOnce(error);
    render(
      <Provider store={configureStore([])({})}>
        <MemoryRouter><Login/></MemoryRouter>
      </Provider>
    );

    fireEvent.change(screen.getByLabelText("Email"), {target: {value: "anna@example.test"}});
    fireEvent.change(screen.getByLabelText("Password"), {target: {value: "secret"}});
    fireEvent.click(screen.getByRole("button", {name: "Log In"}));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
  });
});

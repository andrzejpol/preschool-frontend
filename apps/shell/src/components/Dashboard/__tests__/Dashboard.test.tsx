import {render, screen} from "@testing-library/react";
import Dashboard from "../Dashboard";

describe("Dashboard Component", () => {
  it("shows attendance, people and events", () => {
    render(<Dashboard/>);

    expect(screen.getByText("of 103 children present")).toBeInTheDocument();
    ["Children", "Parents", "Teachers", "Events"].forEach((name) =>
      expect(screen.getByRole("heading", {name})).toBeInTheDocument()
    );
  });
});

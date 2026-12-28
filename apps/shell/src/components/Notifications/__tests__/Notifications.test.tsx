import {act, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {toast} from "react-toastify";
import Notifications from "../Notifications";

describe("Notifications", () => {
  it("tells success from failure and can be closed", async () => {
    render(<Notifications/>);
    act(() => {
      toast.success("Groups saved.");
      toast.error("Could not save the groups.");
    });

    const success = (await screen.findByText("Groups saved.")).closest(".Toastify__toast")!;
    const error = screen.getByText("Could not save the groups.").closest(".Toastify__toast")!;
    expect(success).toHaveClass("!bg-preschoolInk");
    expect(error).toHaveClass("!bg-preschoolDanger");

    fireEvent.click(within(success as HTMLElement).getByRole("button", {name: "Close notification"}));
    await waitFor(() => {
      // Biblioteka usuwa powiadomienie po animacji, której jsdom nie odtwarza.
      fireEvent.animationEnd(success);
      expect(screen.queryByText("Groups saved.")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Could not save the groups.")).toBeInTheDocument();
  });
});

import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {toast} from "react-toastify";
import {apiClient} from "@preschool/auth";
import {today} from "../../../today.ts";
import ChildrenPage from "../ChildrenPage";

const ola = {id: 1, firstName: "Ola", lastName: "Lis", age: 4, status: "Approved", absences: ["2998-05-04"]};
const kuba = {id: 2, firstName: "Kuba", lastName: "Lis", age: 1, status: "Pending", absences: []};

const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), {target: {value}});
const openForm = async () => fireEvent.click(await screen.findByRole("button", {name: "Add child"}));
const send = () => fireEvent.click(screen.getByRole("button", {name: "Send application"}));

describe("ChildrenPage", () => {
  beforeEach(() => {
    vi.spyOn(apiClient, "get").mockResolvedValue({data: [ola]});
    vi.spyOn(apiClient, "post").mockResolvedValue({data: kuba});
  });

  afterEach(() => vi.restoreAllMocks());

  it("sends an application and shows it as waiting", async () => {
    render(<ChildrenPage/>);
    await openForm();
    expect(screen.getByText("Accepted")).toBeInTheDocument();

    fill("First name", "Kuba");
    fill("Last name", "Lis");
    fill("Date of birth", "2025-06-01");
    send();

    expect(await screen.findByRole("heading", {name: "Kuba Lis"})).toBeInTheDocument();
    expect(screen.getByText("Waiting for approval")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(apiClient.post).toHaveBeenCalledWith("/children",
      {firstName: "Kuba", lastName: "Lis", dateOfBirth: "2025-06-01"});
  });

  it("does not send an incomplete form or a future date", async () => {
    render(<ChildrenPage/>);
    await openForm();
    fill("Date of birth", "2999-01-01");
    send();

    expect(await screen.findByText("First name is required")).toBeInTheDocument();
    expect(screen.getByText("Last name is required")).toBeInTheDocument();
    expect(screen.getByText("Date of birth cannot be in the future")).toBeInTheDocument();
    expect(apiClient.post).not.toHaveBeenCalled();
  });

  it("keeps the form open when sending fails", async () => {
    vi.mocked(apiClient.post).mockRejectedValue(new Error("Network Error"));
    render(<ChildrenPage/>);
    await openForm();
    fill("First name", "Kuba");
    fill("Last name", "Lis");
    fill("Date of birth", "2025-06-01");
    send();

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not send the application");
    expect(screen.getByLabelText("First name")).toHaveValue("Kuba");
  });

  const openAbsenceForm = async () => fireEvent.click(await screen.findByRole("button", {name: "Report absence of Ola"}));
  const report = () => fireEvent.click(screen.getByRole("button", {name: "Report"}));
  const reportedDays = () => within(screen.getByRole("list", {name: "Reported absences of Ola"}))
    .getAllByRole("listitem").map((item) => item.querySelector("span")!.textContent);

  it("reports an absence", async () => {
    const put = vi.spyOn(apiClient, "put").mockResolvedValue({});
    render(<ChildrenPage/>);
    await openAbsenceForm();
    expect(screen.getByLabelText("Day")).toHaveValue(today());
    fill("Day", "2998-01-02");
    report();

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(put).toHaveBeenCalledWith("/children/1/absences/2998-01-02");
    expect(reportedDays()).toEqual([expect.stringContaining("2 January 2998"), expect.stringContaining("4 May 2998")]);
  });

  it("refuses a past or an already reported day and shows a failure", async () => {
    const put = vi.spyOn(apiClient, "put").mockRejectedValue(new Error("Network Error"));
    render(<ChildrenPage/>);
    await openAbsenceForm();

    fill("Day", "2020-01-01");
    report();
    expect(screen.getByText("Choose today or a later day")).toBeInTheDocument();
    fill("Day", "2998-05-04");
    report();
    expect(screen.getByText("You have already reported this day")).toBeInTheDocument();
    expect(put).not.toHaveBeenCalled();

    fill("Day", "2998-05-05");
    report();
    expect(await screen.findByText(/Could not report the absence/)).toBeInTheDocument();
    expect(reportedDays()).toHaveLength(1);
  });

  it("withdraws an absence, and keeps it when that fails", async () => {
    const remove = vi.spyOn(apiClient, "delete").mockRejectedValueOnce(new Error("Network Error")).mockResolvedValue({});
    const error = vi.spyOn(toast, "error").mockReturnValue(1);
    render(<ChildrenPage/>);
    const withdraw = await screen.findByRole("button", {name: /Withdraw absence of Ola on .*4 May 2998/});

    fireEvent.click(withdraw);
    await waitFor(() => expect(error).toHaveBeenCalled());
    await waitFor(() => expect(withdraw).toBeEnabled());
    fireEvent.click(withdraw);
    await waitFor(() => expect(withdraw).not.toBeInTheDocument());
    expect(remove).toHaveBeenCalledWith("/children/1/absences/2998-05-04");
  });

  it("does not offer reporting for a child who is not accepted", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({data: [kuba]});
    render(<ChildrenPage/>);
    await screen.findByText("Waiting for approval");
    expect(screen.queryByRole("button", {name: /Report absence/})).not.toBeInTheDocument();
  });

  it("explains an empty list and a failure", async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({data: []});
    const {unmount} = render(<ChildrenPage/>);
    expect(await screen.findByText("You have not added any children yet.")).toBeInTheDocument();
    unmount();

    vi.mocked(apiClient.get).mockRejectedValueOnce(new Error("Network Error"));
    render(<ChildrenPage/>);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load your children");
  });
});

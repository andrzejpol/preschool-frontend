import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import {today} from "../../../dates.ts";
import ChildrenPage from "../ChildrenPage";

const ola = {id: 1, firstName: "Ola", lastName: "Lis", age: 4, status: "Approved", absences: ["2998-05-04", "2998-05-05", "2998-05-06"], hasCard: false};
const kuba = {id: 2, firstName: "Kuba", lastName: "Lis", age: 1, status: "Pending", absences: [], hasCard: false};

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
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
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

  it("asks for the card of an accepted child until it is filled in", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({data: [ola, kuba, {...ola, id: 3, firstName: "Ala", hasCard: true}]});
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
    expect(await screen.findByRole("link", {name: "Card of Ola"})).toHaveAttribute("href", "/dashboard/children/1/card");
    expect(screen.getByRole("link", {name: "Card of Ala"})).toBeInTheDocument();
    expect(screen.queryByRole("link", {name: "Card of Kuba"})).not.toBeInTheDocument();
    expect(screen.getAllByText(/Please fill in the card/)).toHaveLength(1);
  });

  it("does not send an incomplete form or a future date", async () => {
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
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
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
    await openForm();
    fill("First name", "Kuba");
    fill("Last name", "Lis");
    fill("Date of birth", "2025-06-01");
    send();

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not send the application");
    expect(screen.getByLabelText("First name")).toHaveValue("Kuba");
  });

  const openAbsenceForm = async () => fireEvent.click(await screen.findByRole("button", {name: "Report absence of Ola"}));
  const submit = (name: string) => fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", {name}));
  const chooseDays = (from: string, to: string) => {
    fill("First day", from);
    fill("Last day", to);
  };
  // Same liczby dni i miesiące, bo przecinek po dniu tygodnia zależy od wersji Node.
  const reported = () => within(screen.getByRole("list", {name: "Reported absences of Ola"}))
    .getAllByRole("listitem").map((item) => item.querySelector("span")!.textContent!.match(/\d+ [A-Z][a-z]+/g)!.join("-"));

  it("reports several days at once and joins them with the neighbouring ones", async () => {
    const put = vi.spyOn(apiClient, "put").mockResolvedValue({});
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
    await openAbsenceForm();
    expect(screen.getByLabelText("First day")).toHaveValue(today());
    expect(screen.getByLabelText("Last day")).toHaveValue(today());
    chooseDays("2998-04-30", "2998-05-04");
    submit("Report");

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(put).toHaveBeenCalledWith("/children/1/absences", {from: "2998-04-30", to: "2998-05-04"});
    expect(reported()).toEqual(["30 Apr-6 May"]);
  });

  it("refuses wrong days and shows a failure", async () => {
    const put = vi.spyOn(apiClient, "put").mockRejectedValue(new Error("Network Error"));
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
    await openAbsenceForm();

    for (const [from, to, message] of [
      ["", "2998-01-01", "Choose both days"],
      ["2998-01-02", "2998-01-01", "The last day cannot be before the first one"],
      ["2020-01-01", "2998-01-01", "Choose today or a later day"],
      ["2998-01-01", "2998-03-04", "Report up to 62 days at once"],
      ["2998-05-04", "2998-05-05", "You have already reported these days"],
    ]) {
      chooseDays(from, to);
      submit("Report");
      expect(screen.getByRole("alert")).toHaveTextContent(message);
    }
    expect(put).not.toHaveBeenCalled();

    chooseDays("2998-05-06", "2998-05-07");
    submit("Report");
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Could not save the change"));
    expect(reported()).toEqual(["4 May-6 May"]);
  });

  it("withdraws the whole period or a part of it", async () => {
    const remove = vi.spyOn(apiClient, "delete").mockResolvedValue({});
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
    const openWithdrawal = async () => fireEvent.click((await screen.findAllByRole("button", {name: /Withdraw absence of Ola/}))[0]);

    await openWithdrawal();
    chooseDays("2998-05-05", "2998-05-07");
    submit("Withdraw");
    expect(screen.getByRole("alert")).toHaveTextContent("Choose days within");
    expect(remove).not.toHaveBeenCalled();

    chooseDays("2998-05-05", "2998-05-05");
    submit("Withdraw");
    await waitFor(() => expect(reported()).toEqual(["4 May", "6 May"]));
    expect(remove).toHaveBeenCalledWith("/children/1/absences", {params: {from: "2998-05-05", to: "2998-05-05"}});

    // Okno od razu proponuje cały okres.
    await openWithdrawal();
    submit("Withdraw");
    await waitFor(() => expect(reported()).toEqual(["6 May"]));
  });

  it("shows a parent what the teachers wrote about the child", async () => {
    const opinion = {
      id: 1, content: "Shares toys", createdAt: "2026-12-20T12:00:00Z", author: {id: 2, firstName: "Anna", lastName: "Kowal"},
    };
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
    const button = await screen.findByRole("button", {name: "Opinions about Ola"});
    const open = (response: Promise<unknown>) => {
      vi.mocked(apiClient.get).mockReturnValueOnce(response as ReturnType<typeof apiClient.get>);
      fireEvent.click(button);
      return within(screen.getByRole("dialog", {name: "Opinions about Ola"}));
    };
    const close = () => fireEvent.click(screen.getByRole("button", {name: "Close"}));

    const item = await open(Promise.resolve({data: [opinion]})).findByRole("listitem");
    expect(item).toHaveTextContent(/Anna Kowal20\/12\/2026Shares toys/);
    expect(apiClient.get).toHaveBeenLastCalledWith("/reviews/student/1");
    close();

    expect(await open(Promise.resolve({data: []})).findByText(/not written any opinions about Ola yet/)).toBeInTheDocument();
    close();
    expect(await open(Promise.reject(new Error("Network Error"))).findByRole("alert"))
      .toHaveTextContent("Could not load the opinions");
  });

  it("does not offer reporting or opinions for a child who is not accepted", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({data: [kuba]});
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
    await screen.findByText("Waiting for approval");
    expect(screen.queryByRole("button", {name: /Report absence|Opinions/})).not.toBeInTheDocument();
  });

  it("explains an empty list and a failure", async () => {
    vi.mocked(apiClient.get).mockResolvedValueOnce({data: []});
    const {unmount} = render(<ChildrenPage/>, {wrapper: MemoryRouter});
    expect(await screen.findByText("You have not added any children yet.")).toBeInTheDocument();
    unmount();

    vi.mocked(apiClient.get).mockRejectedValueOnce(new Error("Network Error"));
    render(<ChildrenPage/>, {wrapper: MemoryRouter});
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load your children");
  });
});

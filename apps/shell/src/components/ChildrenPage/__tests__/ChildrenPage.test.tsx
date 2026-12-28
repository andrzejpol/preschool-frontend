import {fireEvent, render, screen} from "@testing-library/react";
import {apiClient} from "@preschool/auth";
import ChildrenPage from "../ChildrenPage";

const ola = {id: 1, firstName: "Ola", lastName: "Lis", age: 4, status: "Approved"};
const kuba = {id: 2, firstName: "Kuba", lastName: "Lis", age: 1, status: "Pending"};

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

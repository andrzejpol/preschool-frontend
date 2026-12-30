import {act, fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {apiClient, type UserRole} from "@preschool/auth";
import MessagesApp, {type LiveChange} from "../MessagesApp.tsx";

vi.mock("@preschool/auth", () => ({apiClient: {get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn()}}));

const forStaff = {
  id: 1, author: {id: 2, firstName: "Anna", lastName: "Kowal"}, group: "Motylki" as string | null, title: "Trip to the zoo",
  content: "Bring a cap", createdAt: "2026-12-29T09:00:00Z",
  isRead: null as boolean | null, readCount: 12 as number | null, parentCount: 18 as number | null,
};
const forParent = {...forStaff, isRead: false, readCount: null, parentCount: null};

describe("Announcements", () => {
  let responses: Record<string, unknown>;
  let listener: (change: LiveChange) => void;
  const onUnreadChange = vi.fn();
  const subscribe = (added: typeof listener) => {
    listener = added;
    return () => {};
  };

  beforeEach(() => {
    vi.clearAllMocks();
    responses = {
      "/announcements": [forStaff],
      "/announcements/groups": [{id: 4, name: "Motylki"}],
      "/conversations": [],
    };
    vi.mocked(apiClient.get).mockImplementation(async (url) => {
      if (!(url in responses)) throw new Error("Network Error");
      return {data: responses[url]};
    });
  });

  const renderApp = (role: UserRole, path = "/?tab=announcements") => render(
    <MemoryRouter initialEntries={[path]}>
      <MessagesApp userId="2" role={role} unread={{conversations: 0, announcements: 1}}
                   onUnreadChange={onUnreadChange} subscribe={subscribe}/>
    </MemoryRouter>
  );
  const items = async () => within(await screen.findByRole("list", {name: "Announcements"})).getAllByRole("listitem");
  const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), {target: {value}});

  it("leads a parent from the tab to the content only after saving that it was read", async () => {
    responses["/announcements"] = [forParent];
    vi.mocked(apiClient.put).mockRejectedValueOnce(new Error("Network Error")).mockResolvedValue({});
    renderApp("Parent", "/");
    const tab = await screen.findByRole("link", {name: "Announcements 1 unread"});
    fireEvent.click(tab);
    expect(tab).toHaveAttribute("aria-current", "page");
    expect((await items())[0]).toHaveTextContent("Trip to the zoo New");
    expect(screen.queryByText("Bring a cap")).not.toBeInTheDocument();
    expect(screen.queryByText(/Read by/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", {name: "New announcement"})).not.toBeInTheDocument();

    const read = () => fireEvent.click(screen.getByRole("button", {name: "Read: Trip to the zoo"}));
    read();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not open the announcement");
    expect(onUnreadChange).not.toHaveBeenCalled();
    read();
    expect(await screen.findByText("Bring a cap")).toBeInTheDocument();
    expect(apiClient.put).toHaveBeenLastCalledWith("/announcements/1/read");
    expect(onUnreadChange).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the staff how many parents have read it, live", async () => {
    renderApp("Teacher");
    expect((await items())[0]).toHaveTextContent(/Motylki, Anna Kowal.*Bring a cap.*Read by 12 of 18 parents/);

    responses["/announcements"] = [{...forStaff, readCount: 13}, {...forStaff, id: 2, group: null, parentCount: 0}];
    await act(async () => listener(5));
    expect(await items()).toHaveLength(1);
    await act(async () => listener("announcements"));
    const [first, second] = await items();
    expect(first).toHaveTextContent("Read by 13 of 18 parents");
    expect(second).toHaveTextContent(/Whole preschool.*There are no parents to read it yet/);
  });

  it("shows a teacher what is new and opens it like for a parent", async () => {
    responses["/announcements"] = [{...forStaff, isRead: false}, {...forStaff, id: 2, title: "Photos", content: "In the hall", isRead: true}];
    vi.mocked(apiClient.put).mockResolvedValue({});
    renderApp("Teacher");
    const [first, second] = await items();
    expect(first).toHaveTextContent(/Trip to the zoo New.*Read by 12 of 18 parents/);
    expect(first).not.toHaveTextContent("Bring a cap");
    expect(second).toHaveTextContent("In the hall");

    fireEvent.click(screen.getByRole("button", {name: "Read: Trip to the zoo"}));
    expect(await screen.findByText("Bring a cap")).toBeInTheDocument();
    expect(onUnreadChange).toHaveBeenCalledOnce();
  });

  it("publishes to the chosen group", async () => {
    vi.mocked(apiClient.post).mockRejectedValueOnce(new Error("Network Error"))
      .mockResolvedValue({data: {...forStaff, id: 9, title: "Photos", readCount: 0}});
    renderApp("Teacher");
    await items();
    fireEvent.click(screen.getByRole("button", {name: "New announcement"}));
    const select = await screen.findByLabelText("Who is it for");
    expect(within(select).getAllByRole("option").map((option) => option.textContent)).toEqual(["Choose the recipients", "Motylki"]);

    fill("Who is it for", "4");
    fill("Title", "Photos");
    fill("Message", " ");
    const publish = () => fireEvent.submit(select.closest("form")!);
    publish();
    expect(screen.getByRole("alert")).toHaveTextContent("Write a title and a message.");
    expect(apiClient.post).not.toHaveBeenCalled();

    fill("Message", "Tomorrow");
    publish();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Could not publish"));
    expect(screen.getByLabelText("Message")).toHaveValue("Tomorrow");
    publish();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(apiClient.post).toHaveBeenLastCalledWith("/announcements", {groupId: 4, title: "Photos", content: "Tomorrow"});
    expect((await items())[0]).toHaveTextContent("Photos");
  });

  it("gives an admin only announcements, also for the whole preschool", async () => {
    vi.mocked(apiClient.post).mockResolvedValue({data: {...forStaff, id: 9, group: null}});
    renderApp("Admin", "/?child=1");
    await items();
    expect(screen.queryByRole("link", {name: /Conversations/})).not.toBeInTheDocument();
    expect(apiClient.get).toHaveBeenCalledExactlyOnceWith("/announcements");

    fireEvent.click(screen.getByRole("button", {name: "New announcement"}));
    await screen.findByLabelText("Who is it for");
    fill("Who is it for", "all");
    fill("Title", "Closed");
    fill("Message", "On Friday");
    fireEvent.click(screen.getByRole("button", {name: "Publish"}));
    await waitFor(() => expect(apiClient.post).toHaveBeenCalledWith(
      "/announcements", {groupId: null, title: "Closed", content: "On Friday"}));
  });

  it("lets the author delete an announcement after confirming", async () => {
    responses["/announcements"] = [forStaff, {...forStaff, id: 3, title: "Closed", author: {...forStaff.author, id: 7}}];
    vi.mocked(apiClient.delete).mockRejectedValueOnce(new Error("Network Error")).mockResolvedValue({});
    renderApp("Teacher");
    await items();
    expect(screen.getAllByRole("button", {name: /^Delete/})).toHaveLength(1);

    const open = () => fireEvent.click(screen.getByRole("button", {name: "Delete: Trip to the zoo"}));
    const press = (name: string) => fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", {name}));
    open();
    press("Cancel");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(apiClient.delete).not.toHaveBeenCalled();

    open();
    press("Delete");
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete the announcement");
    press("Delete");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(apiClient.delete).toHaveBeenLastCalledWith("/announcements/1");
    expect(await items()).toHaveLength(1);
    expect(screen.queryByText("Trip to the zoo")).not.toBeInTheDocument();
  });

  it("lets an admin delete every announcement and a parent none", async () => {
    responses["/announcements"] = [{...forStaff, author: {...forStaff.author, id: 7}}];
    const {unmount} = renderApp("Admin");
    await items();
    expect(screen.getByRole("button", {name: "Delete: Trip to the zoo"})).toBeInTheDocument();
    unmount();

    responses["/announcements"] = [forParent];
    renderApp("Parent");
    await items();
    expect(screen.queryByRole("button", {name: /^Delete/})).not.toBeInTheDocument();
  });

  it("explains an empty list, a missing group and a failure", async () => {
    responses["/announcements"] = [];
    responses["/announcements/groups"] = [];
    const {unmount} = renderApp("Teacher");
    expect(await screen.findByText("There are no announcements yet.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", {name: "New announcement"}));
    expect(await screen.findByText(/when the preschool assigns you to a group/)).toBeInTheDocument();
    unmount();

    delete responses["/announcements"];
    renderApp("Teacher");
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the announcements");
  });
});

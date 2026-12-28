import {fireEvent, render, screen, waitFor, within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {beforeEach, describe, expect, it, vi} from "vitest";
import {apiClient} from "@preschool/auth";
import MessagesApp from "../MessagesApp.tsx";

vi.mock("@preschool/auth", () => ({apiClient: {get: vi.fn(), post: vi.fn(), put: vi.fn()}}));

const maria = {id: 3, firstName: "Maria", lastName: "Lis"};
const anna = {id: 2, firstName: "Anna", lastName: "Kowal"};
const message = (id: number, author: typeof maria, content: string) => ({id, author, content, sentAt: "2026-12-28T08:12:00Z"});
const slept = message(7, maria, "Ola slept badly");

const ola = {
  childId: 1, firstName: "Ola", lastName: "Lis", groups: ["Motylki"], parent: maria, teachers: [anna],
  lastMessage: slept, unreadCount: 2,
};
const jan = {...ola, childId: 5, firstName: "Jan", lastName: "Wilk", groups: [], teachers: [], lastMessage: null, unreadCount: 0};

describe("MessagesApp", () => {
  let responses: Record<string, unknown>;
  const onUnreadChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    responses = {
      "/conversations": [jan, ola],
      "/conversations/1/messages": [message(6, anna, "Good morning"), slept],
      "/conversations/5/messages": [],
    };
    vi.mocked(apiClient.get).mockImplementation(async (url) => {
      if (!(url in responses)) throw new Error("Network Error");
      return {data: responses[url]};
    });
    vi.mocked(apiClient.put).mockResolvedValue({});
  });

  // Domyślnie patrzy Anna, nauczycielka.
  const renderApp = (path = "/", userId = "2") => render(
    <MemoryRouter initialEntries={[path]}>
      <MessagesApp userId={userId} onUnreadChange={onUnreadChange}/>
    </MemoryRouter>
  );
  const list = () => screen.findByRole("list", {name: "Conversations"});
  const shownMessages = async () => within(await screen.findByRole("list", {name: "Messages"}))
    .getAllByRole("listitem").map((item) => item.textContent!.replace(/, \d.*\d\d:\d\d/, ": "));
  const type = (text: string) => fireEvent.change(screen.getByLabelText("Message"), {target: {value: text}});

  it("lists conversations with the last message and the number of unread ones", async () => {
    renderApp();
    const [janItem, olaItem] = within(await list()).getAllByRole("listitem");
    expect(janItem).toHaveTextContent("No messages yet");
    expect(janItem).not.toHaveTextContent("unread");
    expect(olaItem).toHaveTextContent("Ola slept badly");
    expect(olaItem).toHaveTextContent("2 unread");
    expect(apiClient.get).toHaveBeenCalledTimes(1);
  });

  it("opens a conversation, says who can read it and marks it as read", async () => {
    renderApp();
    fireEvent.click(within(await list()).getByRole("link", {name: /Ola Lis/}));

    expect(await shownMessages()).toEqual(["You: Good morning", "Maria Lis (parent): Ola slept badly"]);
    expect(screen.getByText("Visible to: Maria Lis, Anna Kowal")).toBeInTheDocument();
    await waitFor(() => expect(onUnreadChange).toHaveBeenCalled());
    expect(apiClient.put).toHaveBeenCalledWith("/conversations/1/read", {lastMessageId: 7});
    expect(await list()).not.toHaveTextContent("unread");
  });

  it("keeps the unread number when marking as read fails", async () => {
    vi.mocked(apiClient.put).mockRejectedValue(new Error("Network Error"));
    renderApp("/?child=1");
    await shownMessages();
    await waitFor(() => expect(apiClient.put).toHaveBeenCalled());
    expect(await list()).toHaveTextContent("2 unread");
    expect(onUnreadChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("sends with Enter and moves the conversation to the top", async () => {
    vi.mocked(apiClient.post).mockResolvedValue({data: message(8, anna, "We will let her rest")});
    renderApp("/?child=1");
    await shownMessages();

    type("  ");
    fireEvent.click(screen.getByRole("button", {name: "Send"}));
    type("We will let her rest");
    fireEvent.keyDown(screen.getByLabelText("Message"), {key: "Enter", shiftKey: true});
    expect(apiClient.post).not.toHaveBeenCalled();

    fireEvent.keyDown(screen.getByLabelText("Message"), {key: "Enter"});
    await waitFor(async () => expect(await shownMessages()).toHaveLength(3));
    expect(apiClient.post).toHaveBeenCalledExactlyOnceWith("/conversations/1/messages", {content: "We will let her rest"});
    expect(screen.getByLabelText("Message")).toHaveValue("");
    expect(within(await list()).getAllByRole("listitem")[0]).toHaveTextContent("You: We will let her rest");
  });

  it("keeps the text when sending fails", async () => {
    vi.mocked(apiClient.post).mockRejectedValue(new Error("Network Error"));
    renderApp("/?child=1");
    await shownMessages();
    type("Hello");
    fireEvent.click(screen.getByRole("button", {name: "Send"}));

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not send the message");
    expect(screen.getByLabelText("Message")).toHaveValue("Hello");
  });

  it("does not let a parent write when the child has no teacher", async () => {
    renderApp("/?child=5", "3");
    expect(await screen.findByText(/when the preschool assigns a teacher to Jan's group/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Message")).not.toBeInTheDocument();
    await screen.findByText("No messages yet.");
    expect(apiClient.put).not.toHaveBeenCalled();
  });

  it("loads earlier messages until the first one", async () => {
    responses["/conversations/1/messages"] = Array.from({length: 50}, (_, i) => message(i + 10, maria, `M${i + 10}`));
    renderApp("/?child=1");
    expect(await shownMessages()).toHaveLength(50);

    responses["/conversations/1/messages"] = [message(9, maria, "First")];
    fireEvent.click(screen.getByRole("button", {name: "Show earlier messages"}));
    await waitFor(async () => expect((await shownMessages())[0]).toContain("First"));
    expect(apiClient.get).toHaveBeenLastCalledWith("/conversations/1/messages", {params: {before: 10}});
    expect(screen.queryByRole("button", {name: "Show earlier messages"})).not.toBeInTheDocument();
  });

  it("explains an empty list and a failure", async () => {
    responses["/conversations"] = [];
    const {unmount} = renderApp();
    expect(await screen.findByText(/There are no conversations yet/)).toBeInTheDocument();
    unmount();

    delete responses["/conversations"];
    renderApp();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the conversations");
  });
});

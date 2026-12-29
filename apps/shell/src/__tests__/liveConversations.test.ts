import {connectToConversations, subscribeToConversations} from "../liveConversations";

const fake = vi.hoisted(() => ({
  start: vi.fn(), stop: vi.fn(), withUrl: vi.fn(),
  handlers: {} as Record<string, (childId?: number) => void>,
  close: () => {},
  user: {} as object | null,
}));

vi.mock("@microsoft/signalr", () => ({
  LogLevel: {None: 6},
  HubConnectionBuilder: class {
    withUrl(...args: unknown[]) {
      fake.withUrl(...args);
      return this;
    }
    configureLogging() {
      return this;
    }
    build() {
      return {
        start: fake.start, stop: fake.stop,
        on: (name: string, handler: () => void) => { fake.handlers[name] = handler; },
        onclose: (handler: typeof fake.close) => { fake.close = handler; },
      };
    }
  },
}));
vi.mock("@preschool/auth", () => ({
  apiClient: {defaults: {baseURL: "http://api.test/api"}},
  getToken: () => "token",
  getCurrentUser: () => fake.user,
}));

describe("live conversations", () => {
  const listener = vi.fn();
  let unsubscribe: () => void;
  let disconnect: () => void;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    fake.user = {};
    fake.start.mockResolvedValue(undefined);
    unsubscribe = subscribeToConversations(listener);
  });

  afterEach(() => {
    unsubscribe();
    disconnect();
    vi.useRealTimers();
  });

  it("passes the signals on until someone unsubscribes", async () => {
    disconnect = connectToConversations();
    await vi.advanceTimersByTimeAsync(0);
    expect(fake.withUrl).toHaveBeenCalledWith("http://api.test/api/hubs/messages", expect.anything());
    expect(listener).toHaveBeenLastCalledWith(null);

    fake.handlers.ConversationChanged(5);
    expect(listener).toHaveBeenLastCalledWith(5);
    fake.handlers.AnnouncementsChanged();
    expect(listener).toHaveBeenLastCalledWith("announcements");
    unsubscribe();
    fake.handlers.ConversationChanged(6);
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it("tries again after a failed start and after losing the connection", async () => {
    fake.start.mockRejectedValueOnce(new Error("offline"));
    disconnect = connectToConversations();
    await vi.advanceTimersByTimeAsync(0);
    expect(listener).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(5000);
    expect(listener).toHaveBeenCalledTimes(1);

    fake.close();
    await vi.advanceTimersByTimeAsync(5000);
    expect(fake.start).toHaveBeenCalledTimes(3);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("does not come back after closing or when the session is over", async () => {
    disconnect = connectToConversations();
    await vi.advanceTimersByTimeAsync(0);
    fake.user = null;
    fake.close();
    await vi.advanceTimersByTimeAsync(5000);
    fake.user = {};
    disconnect();
    fake.close();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fake.start).toHaveBeenCalledTimes(1);
    expect(fake.stop).toHaveBeenCalled();
  });
});

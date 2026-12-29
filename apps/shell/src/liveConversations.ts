import {HubConnectionBuilder, LogLevel} from "@microsoft/signalr";
import {apiClient, getCurrentUser, getToken} from "@preschool/auth";

type Change = number | "announcements" | null;
type Listener = (change: Change) => void;

const listeners = new Set<Listener>();
const notify = (change: Change) => listeners.forEach((listener) => listener(change));

export const subscribeToConversations = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const retryDelay = 5000;

export const connectToConversations = () => {
  let isStopped = false;
  let retryTimer: ReturnType<typeof setTimeout>;

  const connection = new HubConnectionBuilder()
    .withUrl(`${apiClient.defaults.baseURL}/hubs/messages`, {
      accessTokenFactory: () => getToken() ?? "",
      withCredentials: false,
    })
    .configureLogging(LogLevel.None)
    .build();

  const start = async () => {
    if (isStopped || !getCurrentUser()) return;
    try {
      await connection.start();
      if (!isStopped) notify(null);
    } catch {
      retry();
    }
  };

  const retry = () => {
    if (!isStopped) retryTimer = setTimeout(start, retryDelay);
  };

  connection.on("ConversationChanged", notify);
  connection.on("AnnouncementsChanged", () => notify("announcements"));
  connection.onclose(retry);
  start();

  return () => {
    isStopped = true;
    clearTimeout(retryTimer);
    connection.stop();
  };
};

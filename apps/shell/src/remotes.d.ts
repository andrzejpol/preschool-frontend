// Kod mikrofrontendów powstaje w osobnych buildach, więc TypeScript nie zna ich typów.
// Te kontrakty muszą zgadzać się z GroupsAppProps w apps/groups i MessagesAppProps w apps/messages.
declare module "groups/GroupsApp" {
  import type {UserData} from "@preschool/auth";
  import type {ComponentType} from "react";

  const GroupsApp: ComponentType<{ role: UserData["userRole"] }>;
  export default GroupsApp;
}

declare module "messages/MessagesApp" {
  import type {UserData} from "@preschool/auth";
  import type {ComponentType} from "react";

  const MessagesApp: ComponentType<{
    userId: string;
    role: UserData["userRole"];
    unread: { conversations: number; announcements: number };
    onUnreadChange: () => void;
    subscribe: (listener: (change: number | "announcements" | null) => void) => () => void;
  }>;
  export default MessagesApp;
}

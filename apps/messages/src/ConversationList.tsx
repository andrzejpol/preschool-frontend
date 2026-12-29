import {Avatar} from "@preschool/ui";
import {Link} from "react-router-dom";
import {type Conversation, formatTime, fullName} from "./conversations.ts";
import {t, tn} from "./translations.ts";

type ConversationListProps = {
  conversations: Conversation[];
  selectedId: number | null;
  userId: string;
};

const ConversationList = ({conversations, selectedId, userId}: ConversationListProps) => (
  <ul aria-label={t("Conversations")} className="divide-y divide-preschoolLine">
    {conversations.map(({childId, lastMessage, unreadCount, groups, ...child}) => (
      <li key={childId}>
        {/* Rozmowa jest w adresie, więc działa przycisk Wstecz i odświeżenie strony. */}
        <Link to={{search: `?child=${childId}`}} aria-current={childId === selectedId || undefined}
              className={`flex items-center gap-3 px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-preschoolDeep ${
                childId === selectedId ? "bg-preschoolTint" : "hover:bg-preschoolMist"}`}>
          <Avatar name={fullName(child)}/>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className="truncate font-bold">{fullName(child)}</span>
              {lastMessage && (
                <span className="shrink-0 text-xs text-preschoolMuted">{formatTime(lastMessage.sentAt)}</span>
              )}
            </span>
            <span className="block truncate text-xs text-preschoolMuted">{groups.join(", ") || t("No group yet")}</span>
            <span className="flex items-center justify-between gap-2">
              <span className={`truncate text-sm ${unreadCount > 0 ? "font-bold" : "text-preschoolMuted"}`}>
                {lastMessage
                  ? `${String(lastMessage.author.id) === userId ? `${t("You")}: ` : ""}${lastMessage.content}`
                  : t("No messages yet")}
              </span>
              {unreadCount > 0 && (
                <span className="shrink-0 rounded-full bg-preschoolDeep px-2 py-0.5 text-xs font-bold text-white">
                  {unreadCount}<span className="sr-only"> {tn(unreadCount, "unread", "unread")}</span>
                </span>
              )}
            </span>
          </span>
        </Link>
      </li>
    ))}
  </ul>
);

export default ConversationList;

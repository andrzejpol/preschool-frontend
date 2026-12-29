import {Link, useSearchParams} from "react-router-dom";
import AnnouncementsTab from "./AnnouncementsTab.tsx";
import ConversationsTab from "./ConversationsTab.tsx";
import type {MessagesAppProps} from "./MessagesApp.tsx";
import {t, tn} from "./translations.ts";

const MessagesPage = (props: MessagesAppProps) => {
  const {role, unread} = props;
  const [searchParams] = useSearchParams();
  // Dyrekcja nie czyta rozmów, więc ma tylko ogłoszenia.
  const hasConversations = role !== "Admin";
  const showsAnnouncements = !hasConversations || searchParams.get("tab") === "announcements";

  const tabs = [
    {label: t("Conversations"), search: "", isCurrent: !showsAnnouncements, count: unread.conversations},
    {label: t("Announcements"), search: "?tab=announcements", isCurrent: showsAnnouncements, count: unread.announcements},
  ];

  return (
    <section className="p-4 text-preschoolInk lg:p-8 lg:pt-4">
      {/* Na telefonie otwarta rozmowa zajmuje cały ekran i ma własny nagłówek. */}
      <div className={`mb-5 flex-wrap items-center gap-x-6 gap-y-3 ${
        !showsAnnouncements && searchParams.has("child") ? "hidden lg:flex" : "flex"}`}>
        <h1 className="text-2xl font-extrabold">{hasConversations ? t("Messages") : t("Announcements")}</h1>
        {hasConversations && (
          <nav aria-label={t("Messages")} className="flex gap-1">
            {tabs.map(({label, search, isCurrent, count}) => (
              <Link key={label} to={{search}} aria-current={isCurrent ? "page" : undefined}
                    className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep ${
                      isCurrent ? "bg-preschoolTint text-preschoolDeep" : "text-preschoolMuted hover:text-preschoolInk"}`}>
                {label}
                {count > 0 && (
                  <span className="rounded-full bg-preschoolDeep px-1.5 py-0.5 text-[11px] leading-none text-white">
                    {count}<span className="sr-only"> {tn(count, "unread", "unread")}</span>
                  </span>
                )}
              </Link>
            ))}
          </nav>
        )}
      </div>
      {showsAnnouncements ? <AnnouncementsTab {...props}/> : <ConversationsTab {...props}/>}
    </section>
  );
};

export default MessagesPage;

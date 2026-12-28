import {useCallback, useEffect, useState} from "react";
import {useSearchParams} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import {Spinner} from "@preschool/ui";
import ConversationList from "./ConversationList.tsx";
import ConversationView from "./ConversationView.tsx";
import type {Conversation, Message} from "./conversations.ts";
import type {MessagesAppProps} from "./MessagesApp.tsx";

const MessagesPage = ({userId, onUnreadChange}: MessagesAppProps) => {
  const [conversations, setConversations] = useState<Conversation[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [searchParams] = useSearchParams();
  const selected = conversations?.find(({childId}) => String(childId) === searchParams.get("child"));

  useEffect(() => {
    apiClient.get<Conversation[]>("/conversations")
      .then(({data}) => setConversations(data), () => setHasFailed(true));
  }, []);

  const handleRead = useCallback((childId: number) => {
    setConversations((current) => current!.map((item) => item.childId === childId ? {...item, unreadCount: 0} : item));
    onUnreadChange();
  }, [onUnreadChange]);

  // Rozmowa z nową wiadomością idzie na początek, tak jak ułoży ją backend.
  const handleSent = (childId: number, lastMessage: Message) => setConversations((current) => [
    ...current!.filter((item) => item.childId === childId).map((item) => ({...item, lastMessage})),
    ...current!.filter((item) => item.childId !== childId),
  ]);

  return (
    <section className="p-4 text-preschoolInk lg:p-8 lg:pt-4">
      {/* Na telefonie otwarta rozmowa zajmuje cały ekran i ma własny nagłówek. */}
      <h1 className={`mb-5 text-2xl font-extrabold ${selected ? "hidden lg:block" : ""}`}>Messages</h1>
      <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-preschoolLine">
        {hasFailed && (
          <p role="alert" className="p-5 text-sm font-semibold text-preschoolDanger">
            Could not load the conversations. Please try again later.
          </p>
        )}
        {!conversations && !hasFailed && <Spinner label="Loading conversations..."/>}
        {conversations?.length === 0 && (
          <p className="p-5 text-sm text-preschoolMuted">
            There are no conversations yet. They appear when the preschool accepts a child.
          </p>
        )}
        {conversations && conversations.length > 0 && (
          <div className={`lg:grid lg:h-[calc(100dvh-11rem)] lg:min-h-96 lg:grid-cols-[20rem_minmax(0,1fr)] ${
            selected ? "h-[calc(100dvh-6.5rem)] min-h-80" : ""}`}>
            <div className={`min-h-0 overflow-y-auto border-preschoolLine lg:block lg:border-r ${selected ? "hidden" : ""}`}>
              <ConversationList conversations={conversations} selectedId={selected?.childId ?? null} userId={userId}/>
            </div>
            {selected
              ? <ConversationView key={selected.childId} conversation={selected} userId={userId}
                                  onRead={handleRead} onSent={handleSent}/>
              : <p className="hidden place-self-center text-sm text-preschoolMuted lg:block">Choose a conversation.</p>}
          </div>
        )}
      </div>
    </section>
  );
};

export default MessagesPage;

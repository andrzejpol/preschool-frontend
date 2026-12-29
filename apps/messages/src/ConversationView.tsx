import {type FormEvent, type KeyboardEvent, useEffect, useState} from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faArrowLeft} from "@fortawesome/free-solid-svg-icons";
import {Link} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import {Button, inputClass, Spinner} from "@preschool/ui";
import {type Conversation, formatTime, fullName, mergeMessages, type Message} from "./conversations.ts";
import type {MessagesAppProps} from "./MessagesApp.tsx";
import {t} from "./translations.ts";

// Tyle samo wiadomości naraz zwraca backend. Niepełna strona oznacza początek rozmowy.
const pageSize = 50;
const maxLength = 2000;

type ConversationViewProps = {
  conversation: Conversation;
  userId: string;
  onRead: (childId: number) => void;
  onSent: (childId: number, message: Message) => void;
  subscribe: MessagesAppProps["subscribe"];
};

const ConversationView = ({conversation, userId, onRead, onSent, subscribe}: ConversationViewProps) => {
  const {childId, parent, teachers} = conversation;
  const [messages, setMessages] = useState<Message[] | null>(null);
  // Pierwsza wiadomość całej rozmowy, gdy już ją znamy.
  const [firstId, setFirstId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState("");
  const [text, setText] = useState("");
  const [sendError, setSendError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const url = `/conversations/${childId}`;
  const hasOlder = !!messages?.length && messages[0].id !== firstId;

  useEffect(() => {
    let isCurrent = true;
    let lastReadId = 0;

    const load = async () => {
      try {
        const {data} = await apiClient.get<Message[]>(`${url}/messages`);
        if (!isCurrent) return;
        setLoadError("");
        setMessages((current) => mergeMessages(current ?? [], data, pageSize));
        if (data.length > 0 && data.length < pageSize) setFirstId(data[0].id);

        // Za przeczytane uznajemy tylko to, co naprawdę jest na ekranie. Gdy się nie uda, licznik po prostu zostanie.
        const newestId = data.at(-1)?.id ?? 0;
        if (newestId <= lastReadId || document.visibilityState === "hidden") return;
        lastReadId = newestId;
        await apiClient.put(`${url}/read`, {lastMessageId: newestId}).then(() => onRead(childId), () => {
          lastReadId = 0;
        });
      } catch {
        if (isCurrent) setLoadError(t("Could not load the messages. Please try again later."));
      }
    };

    load();
    const unsubscribe = subscribe((changedId) => {
      if (changedId === null || changedId === childId) load();
    });
    // Po powrocie do karty widać wiadomości, które przyszły w tle.
    const loadWhenVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", loadWhenVisible);

    return () => {
      isCurrent = false;
      unsubscribe();
      document.removeEventListener("visibilitychange", loadWhenVisible);
    };
  }, [url, childId, onRead, subscribe]);

  const loadOlder = async () => {
    setLoadError("");
    try {
      const {data} = await apiClient.get<Message[]>(`${url}/messages`, {params: {before: messages![0].id}});
      setMessages((current) => mergeMessages(data, current!, Infinity));
      if (data.length < pageSize) setFirstId((data[0] ?? messages![0]).id);
    } catch {
      setLoadError(t("Could not load earlier messages. Please try again later."));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim() || isSending) return;

    setIsSending(true);
    setSendError("");
    try {
      const {data} = await apiClient.post<Message>(`${url}/messages`, {content: text});
      // Sygnał na żywo mógł być szybszy i ta wiadomość już tu jest.
      setMessages((current) => mergeMessages(current!, [data], pageSize));
      if (messages!.length === 0) setFirstId(data.id);
      // Ktoś mógł już zacząć pisać następną wiadomość.
      setText((current) => current === text ? "" : current);
      onSent(childId, data);
    } catch {
      // Tekst zostaje w polu, żeby nie trzeba było pisać od nowa.
      setSendError(t("Could not send the message. Please try again."));
    } finally {
      setIsSending(false);
    }
  };

  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form!.requestSubmit();
  };

  const renderMessage = ({id, author, content, sentAt}: Message) => {
    const isMine = String(author.id) === userId;
    return (
      <li key={id} className={`flex max-w-[85%] flex-col ${isMine ? "items-end self-end" : "items-start self-start"}`}>
        <p className="mb-1 text-xs text-preschoolMuted">
          {isMine ? t("You") : `${fullName(author)}${author.id === parent.id ? ` (${t("parent")})` : ""}`}, {formatTime(sentAt)}
        </p>
        <p className={`whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm [overflow-wrap:anywhere] ${
          isMine ? "bg-preschoolDeep text-white" : "bg-preschoolMist"}`}>
          {content}
        </p>
      </li>
    );
  };

  return (
    <section aria-label={t("Conversation about {name}", {name: fullName(conversation)})} className="flex h-full flex-col">
      <header className="flex items-center gap-2 border-b border-preschoolLine px-4 py-3">
        <Link to={{search: ""}} aria-label={t("Back to conversations")}
              className="-ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-preschoolMist lg:hidden">
          <FontAwesomeIcon icon={faArrowLeft}/>
        </Link>
        <div className="min-w-0">
          <h2 className="font-extrabold">{fullName(conversation)}</h2>
          <p className="text-xs text-preschoolMuted">{t("Visible to: {people}", {people: [parent, ...teachers].map(fullName).join(", ")})}</p>
        </div>
      </header>

      {/* Odwrócona kolumna zaczyna przewijanie od dołu i nie skacze po dodaniu starszych wiadomości u góry. */}
      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto p-4">
        <div>
          {loadError && <p role="alert" className="mb-4 text-sm font-semibold text-preschoolDanger">{loadError}</p>}
          {!messages && !loadError && <Spinner label={t("Loading messages...")}/>}
          {messages?.length === 0 && (
            <p className="py-10 text-center text-sm text-preschoolMuted">{t("No messages yet.")}</p>
          )}
          {hasOlder && (
            <div className="mb-4 text-center">
              <Button variant="secondary" onClick={loadOlder}>{t("Show earlier messages")}</Button>
            </div>
          )}
          {messages && <ol aria-label={t("Messages")} className="flex flex-col gap-4">{messages.map(renderMessage)}</ol>}
        </div>
      </div>

      {teachers.length === 0 ? (
        <p className="border-t border-preschoolLine p-4 text-sm text-preschoolMuted">
          {t("You will be able to write when the preschool assigns a teacher to {firstName}'s group.", {firstName: conversation.firstName})}
        </p>
      ) : messages && (
        <form onSubmit={handleSubmit} className="border-t border-preschoolLine p-3">
          {sendError && <p role="alert" className="mb-2 text-sm font-semibold text-preschoolDanger">{sendError}</p>}
          <div className="flex items-end gap-2">
            <textarea aria-label={t("Message")} placeholder={t("Write a message")} rows={2} maxLength={maxLength} value={text}
                      onChange={(e) => setText(e.target.value)} onKeyDown={sendOnEnter}
                      className={`${inputClass} resize-none`}/>
            <Button type="submit" disabled={isSending}>{t("Send")}</Button>
          </div>
        </form>
      )}
    </section>
  );
};

export default ConversationView;

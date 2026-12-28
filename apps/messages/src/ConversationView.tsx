import {type FormEvent, type KeyboardEvent, useEffect, useState} from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faArrowLeft} from "@fortawesome/free-solid-svg-icons";
import {Link} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import {Button, inputClass, Spinner} from "@preschool/ui";
import {type Conversation, formatTime, fullName, type Message} from "./conversations.ts";

// Tyle samo wiadomości naraz zwraca backend. Niepełna strona oznacza początek rozmowy.
const pageSize = 50;
const maxLength = 2000;

type ConversationViewProps = {
  conversation: Conversation;
  userId: string;
  onRead: (childId: number) => void;
  onSent: (childId: number, message: Message) => void;
};

const ConversationView = ({conversation, userId, onRead, onSent}: ConversationViewProps) => {
  const {childId, parent, teachers} = conversation;
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [hasOlder, setHasOlder] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [text, setText] = useState("");
  const [sendError, setSendError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const url = `/conversations/${childId}`;

  useEffect(() => {
    let isCurrent = true;

    const load = async () => {
      try {
        const {data} = await apiClient.get<Message[]>(`${url}/messages`);
        if (!isCurrent) return;
        setMessages(data);
        setHasOlder(data.length === pageSize);

        const last = data.at(-1);
        if (!last) return;
        // Oznaczamy to, co naprawdę jest na ekranie. Gdy się nie uda, licznik po prostu zostanie.
        await apiClient.put(`${url}/read`, {lastMessageId: last.id}).then(() => onRead(childId), () => {});
      } catch {
        if (isCurrent) setLoadError("Could not load the messages. Please try again later.");
      }
    };
    load();

    return () => {
      isCurrent = false;
    };
  }, [url, childId, onRead]);

  const loadOlder = async () => {
    setLoadError("");
    try {
      const {data} = await apiClient.get<Message[]>(`${url}/messages`, {params: {before: messages![0].id}});
      setMessages((current) => [...data, ...current!]);
      setHasOlder(data.length === pageSize);
    } catch {
      setLoadError("Could not load earlier messages. Please try again later.");
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim() || isSending) return;

    setIsSending(true);
    setSendError("");
    try {
      const {data} = await apiClient.post<Message>(`${url}/messages`, {content: text});
      setMessages((current) => [...current!, data]);
      // Ktoś mógł już zacząć pisać następną wiadomość.
      setText((current) => current === text ? "" : current);
      onSent(childId, data);
    } catch {
      // Tekst zostaje w polu, żeby nie trzeba było pisać od nowa.
      setSendError("Could not send the message. Please try again.");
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
          {isMine ? "You" : `${fullName(author)}${author.id === parent.id ? " (parent)" : ""}`}, {formatTime(sentAt)}
        </p>
        <p className={`whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm [overflow-wrap:anywhere] ${
          isMine ? "bg-preschoolDeep text-white" : "bg-preschoolMist"}`}>
          {content}
        </p>
      </li>
    );
  };

  return (
    <section aria-label={`Conversation about ${fullName(conversation)}`} className="flex h-full flex-col">
      <header className="flex items-center gap-2 border-b border-preschoolLine px-4 py-3">
        <Link to={{search: ""}} aria-label="Back to conversations"
              className="-ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-preschoolMist lg:hidden">
          <FontAwesomeIcon icon={faArrowLeft}/>
        </Link>
        <div className="min-w-0">
          <h2 className="font-extrabold">{fullName(conversation)}</h2>
          <p className="text-xs text-preschoolMuted">Visible to: {[parent, ...teachers].map(fullName).join(", ")}</p>
        </div>
      </header>

      {/* Odwrócona kolumna zaczyna przewijanie od dołu i nie skacze po dodaniu starszych wiadomości u góry. */}
      <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto p-4">
        <div>
          {loadError && <p role="alert" className="mb-4 text-sm font-semibold text-preschoolDanger">{loadError}</p>}
          {!messages && !loadError && <Spinner label="Loading messages..."/>}
          {messages?.length === 0 && (
            <p className="py-10 text-center text-sm text-preschoolMuted">No messages yet.</p>
          )}
          {hasOlder && (
            <div className="mb-4 text-center">
              <Button variant="secondary" onClick={loadOlder}>Show earlier messages</Button>
            </div>
          )}
          {messages && <ol aria-label="Messages" className="flex flex-col gap-4">{messages.map(renderMessage)}</ol>}
        </div>
      </div>

      {teachers.length === 0 ? (
        <p className="border-t border-preschoolLine p-4 text-sm text-preschoolMuted">
          You will be able to write when the preschool assigns a teacher to {conversation.firstName}&apos;s group.
        </p>
      ) : messages && (
        <form onSubmit={handleSubmit} className="border-t border-preschoolLine p-3">
          {sendError && <p role="alert" className="mb-2 text-sm font-semibold text-preschoolDanger">{sendError}</p>}
          <div className="flex items-end gap-2">
            <textarea aria-label="Message" placeholder="Write a message" rows={2} maxLength={maxLength} value={text}
                      onChange={(e) => setText(e.target.value)} onKeyDown={sendOnEnter}
                      className={`${inputClass} resize-none`}/>
            <Button type="submit" disabled={isSending}>Send</Button>
          </div>
        </form>
      )}
    </section>
  );
};

export default ConversationView;

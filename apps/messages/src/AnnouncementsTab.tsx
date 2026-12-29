import {useState} from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faTrash} from "@fortawesome/free-solid-svg-icons";
import {Link} from "react-router-dom";
import {apiClient} from "@preschool/auth";
import {Button, dangerActionClass, Spinner} from "@preschool/ui";
import AddAnnouncementModal from "./AddAnnouncementModal.tsx";
import {type Announcement, wholePreschool} from "./announcements.ts";
import DeleteAnnouncementModal from "./DeleteAnnouncementModal.tsx";
import {formatTime, fullName} from "./conversations.ts";
import type {LiveChange, MessagesAppProps} from "./MessagesApp.tsx";
import {useLiveList} from "./useLiveList.ts";
import {t, tn} from "./translations.ts";

const concernsAnnouncements = (change: LiveChange) => change === null || change === "announcements";

const AnnouncementsTab = ({userId, role, onUnreadChange, subscribe}: MessagesAppProps) => {
  const {items: announcements, setItems: setAnnouncements, hasFailed} =
    useLiveList<Announcement>("/announcements", subscribe, concernsAnnouncements);
  const [isAdding, setIsAdding] = useState(false);
  const [deleted, setDeleted] = useState<Announcement | null>(null);
  const [failedId, setFailedId] = useState<number | null>(null);
  const isParent = role === "Parent";

  // Treść pokazujemy dopiero po zapisaniu odczytu, żeby liczba u autora była prawdziwa.
  const read = async (id: number) => {
    setFailedId(null);
    try {
      await apiClient.put(`/announcements/${id}/read`);
      setAnnouncements((current) => current!.map((item) => item.id === id ? {...item, isRead: true} : item));
      onUnreadChange();
    } catch {
      setFailedId(id);
    }
  };

  const handleAdded = (added: Announcement) => {
    // Sygnał na żywo mógł być szybszy i to ogłoszenie już tu jest.
    setAnnouncements((current) => [added, ...(current ?? []).filter(({id}) => id !== added.id)]);
    setIsAdding(false);
  };

  const handleDeleted = (deletedId: number) => {
    setAnnouncements((current) => current!.filter(({id}) => id !== deletedId));
    setDeleted(null);
  };

  const renderAnnouncement = (announcement: Announcement) => {
    const {id, author, group, title, content, createdAt, isRead, readCount, parentCount} = announcement;
    // Ta sama zasada co w backendzie: autor usuwa swoje, a dyrekcja każde.
    const canDelete = role === "Admin" || (role === "Teacher" && String(author.id) === userId);
    return (
      <li key={id} className="rounded-2xl bg-white p-5 ring-1 ring-preschoolLine">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs text-preschoolMuted">
            {group ?? wholePreschool}, {fullName(author)}, {formatTime(createdAt)}
          </p>
          {canDelete && (
            <button type="button" title={t("Delete")} aria-label={t("Delete: {title}", {title})} onClick={() => setDeleted(announcement)}
                    className={`${dangerActionClass} -mr-2 -mt-2 shrink-0`}>
              <FontAwesomeIcon icon={faTrash}/>
            </button>
          )}
        </div>
        <h2 className="mt-1 text-lg font-extrabold [overflow-wrap:anywhere]">
          {title}{" "}
          {isRead === false && (
            <span className="inline-block rounded-full bg-preschoolDeep px-2 py-0.5 align-middle text-xs text-white">{t("New")}</span>
          )}
        </h2>
        {isRead === false ? (
          <>
            <Button className="mt-3" aria-label={t("Read: {title}", {title})} onClick={() => read(id)}>{t("Read")}</Button>
            {failedId === id && (
              <p role="alert" className="mt-2 text-sm font-semibold text-preschoolDanger">
                {t("Could not open the announcement. Please try again.")}
              </p>
            )}
          </>
        ) : <p className="mt-2 whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">{content}</p>}
        {parentCount !== null && (
          <p className="mt-3 border-t border-preschoolLine pt-3 text-sm font-bold text-preschoolDeep">
            {parentCount === 0
              ? t("There are no parents to read it yet")
              : tn(parentCount, "Read by {readCount} of {count} parent", "Read by {readCount} of {count} parents", {readCount: readCount ?? 0})}
          </p>
        )}
      </li>
    );
  };

  return (
    <div className="max-w-2xl">
      {isParent ? (
        <p className="mb-4 text-sm text-preschoolMuted">
          {t("To reply, write in")} <Link to={{search: ""}} className="font-bold text-preschoolDeep underline">{t("your child's conversation")}</Link>.
        </p>
      ) : <Button className="mb-4" onClick={() => setIsAdding(true)}>{t("New announcement")}</Button>}

      {hasFailed && (
        <p role="alert" className="text-sm font-semibold text-preschoolDanger">
          {t("Could not load the announcements. Please try again later.")}
        </p>
      )}
      {!announcements && !hasFailed && <Spinner label={t("Loading announcements...")}/>}
      {announcements?.length === 0 && <p className="text-sm text-preschoolMuted">{t("There are no announcements yet.")}</p>}
      {announcements && announcements.length > 0 && (
        <ul aria-label={t("Announcements")} className="flex flex-col gap-4">{announcements.map(renderAnnouncement)}</ul>
      )}
      {deleted && (
        <DeleteAnnouncementModal announcement={deleted} onDeleted={handleDeleted} onClose={() => setDeleted(null)}/>
      )}
      {isAdding && (
        <AddAnnouncementModal canWriteToAll={role === "Admin"} onAdded={handleAdded} onClose={() => setIsAdding(false)}/>
      )}
    </div>
  );
};

export default AnnouncementsTab;

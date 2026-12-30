import {type FormEvent, useEffect, useState} from "react";
import {apiClient} from "@preschool/auth";
import {Button, Field, inputClass, Modal, Spinner, selectClass} from "@preschool/ui";
import {type Announcement, type AnnouncementGroup, wholePreschool} from "./announcements.ts";
import {t} from "./translations.ts";

type AddAnnouncementModalProps = {
  canWriteToAll: boolean;
  onAdded: (announcement: Announcement) => void;
  onClose: () => void;
};

const all = "all";

const AddAnnouncementModal = ({canWriteToAll, onAdded, onClose}: AddAnnouncementModalProps) => {
  const [groups, setGroups] = useState<AnnouncementGroup[] | null>(null);
  // Bez wartości domyślnej, żeby nikt przypadkiem nie napisał do niewłaściwych rodziców.
  const [groupId, setGroupId] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    // Backend zwraca tylko grupy, do których ta osoba może pisać.
    apiClient.get<AnnouncementGroup[]>("/announcements/groups")
      .then(({data}) => setGroups(data), () => setError(t("Could not load the groups. Please try again later.")));
  }, []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSending) return;
    if (!title.trim() || !content.trim()) {
      setError(t("Write a title and a message."));
      return;
    }

    setIsSending(true);
    setError("");
    try {
      const {data} = await apiClient.post<Announcement>("/announcements", {
        groupId: groupId === all ? null : Number(groupId), title, content,
      });
      onAdded(data);
    } catch {
      setError(t("Could not publish the announcement. Please try again."));
      setIsSending(false);
    }
  };

  return (
    <Modal title={t("New announcement")} onClose={onClose}>
      {!groups && !error && <Spinner label={t("Loading groups...")}/>}
      {groups?.length === 0 && !canWriteToAll ? (
        <p className="text-sm text-preschoolMuted">
          {t("You can write announcements when the preschool assigns you to a group.")}
        </p>
      ) : groups && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field id="announcement-group" label={t("Who is it for")}>
            <select id="announcement-group" required value={groupId} onChange={(e) => setGroupId(e.target.value)}
                    className={selectClass}>
              <option value="" disabled>{t("Choose the recipients")}</option>
              {canWriteToAll && <option value={all}>{wholePreschool}</option>}
              {groups.map(({id, name}) => <option key={id} value={id}>{name}</option>)}
            </select>
            <p className="mt-1.5 text-sm text-preschoolMuted">{t("Parents and teachers will see it.")}</p>
          </Field>
          <Field id="announcement-title" label={t("Title")}>
            <input id="announcement-title" required maxLength={100} value={title}
                   onChange={(e) => setTitle(e.target.value)} className={inputClass}/>
          </Field>
          <Field id="announcement-content" label={t("Message")}>
            <textarea id="announcement-content" required rows={5} maxLength={2000} value={content}
                      onChange={(e) => setContent(e.target.value)} className={inputClass}/>
          </Field>
          <Button type="submit" disabled={isSending} className="self-end">{t("Publish")}</Button>
        </form>
      )}
      {error && <p role="alert" className="mt-4 text-sm font-semibold text-preschoolDanger">{error}</p>}
    </Modal>
  );
};

export default AddAnnouncementModal;

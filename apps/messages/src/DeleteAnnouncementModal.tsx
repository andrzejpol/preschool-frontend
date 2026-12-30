import {useState} from "react";
import {apiClient} from "@preschool/auth";
import {Button, Modal} from "@preschool/ui";
import type {Announcement} from "./announcements.ts";
import {t} from "./translations.ts";

type DeleteAnnouncementModalProps = {
  announcement: Announcement;
  onDeleted: (id: number) => void;
  onClose: () => void;
};

const DeleteAnnouncementModal = ({announcement: {id, title}, onDeleted, onClose}: DeleteAnnouncementModalProps) => {
  const [hasFailed, setHasFailed] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setHasFailed(false);
    setIsDeleting(true);
    try {
      await apiClient.delete(`/announcements/${id}`);
      onDeleted(id);
    } catch {
      setHasFailed(true);
      setIsDeleting(false);
    }
  };

  return (
    <Modal title={t("Delete this announcement?")} onClose={onClose}>
      <p className="font-bold [overflow-wrap:anywhere]">{title}</p>
      <p className="mb-6 mt-2 text-sm text-preschoolMuted">
        {t("It will disappear for everyone, also for the parents who have already read it. This cannot be undone.")}
      </p>
      {hasFailed && (
        <p role="alert" className="mb-4 text-sm font-semibold text-preschoolDanger">
          {t("Could not delete the announcement. Please try again.")}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>{t("Cancel")}</Button>
        <Button variant="danger" onClick={handleDelete} disabled={isDeleting}>{t("Delete")}</Button>
      </div>
    </Modal>
  );
};

export default DeleteAnnouncementModal;

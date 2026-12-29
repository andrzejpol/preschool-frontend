import {useState} from "react";
import {apiClient} from "@preschool/auth";
import {Button, Modal} from "@preschool/ui";
import type {Opinion} from "../OpinionList";
import {t} from "../../translations.ts";

type DeleteOpinionModalProps = {
  opinion: Opinion;
  onDeleted: (id: number) => void;
  onClose: () => void;
};

const DeleteOpinionModal = ({opinion: {id, content}, onDeleted, onClose}: DeleteOpinionModalProps) => {
  const [hasFailed, setHasFailed] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setHasFailed(false);
    setIsDeleting(true);
    try {
      await apiClient.delete(`/reviews/${id}`);
      onDeleted(id);
    } catch {
      setHasFailed(true);
      setIsDeleting(false);
    }
  };

  return (
    <Modal title={t("Delete this opinion?")} onClose={onClose}>
      <p className="line-clamp-3 font-bold [overflow-wrap:anywhere]">{content}</p>
      <p className="mb-6 mt-2 text-sm text-preschoolMuted">
        {t("It will also disappear for the child's parent. This cannot be undone.")}
      </p>
      {hasFailed && (
        <p role="alert" className="mb-4 text-sm font-semibold text-preschoolDanger">
          {t("Could not delete the opinion. Please try again.")}
        </p>
      )}
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>{t("Cancel")}</Button>
        <Button variant="danger" onClick={handleDelete} disabled={isDeleting}>{t("Delete")}</Button>
      </div>
    </Modal>
  );
};

export default DeleteOpinionModal;

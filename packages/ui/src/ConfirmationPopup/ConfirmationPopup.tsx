import Button from "../Button/Button.tsx";
import Modal from "../Modal/Modal.tsx";

interface ConfirmationPopupProps {
  action: string;
  onConfirm: () => void;
  onClose: () => void;
}

const ConfirmationPopup = ({action, onConfirm, onClose}: ConfirmationPopupProps) => (
  <Modal title={`Czy na pewno chcesz ${action} tego użytkownika?`} onClose={onClose}>
    <p className="mb-6 text-preschoolMuted">Tej operacji nie będzie można cofnąć.</p>
    <div className="flex justify-end gap-3">
      <Button variant="secondary" onClick={onClose}>Anuluj</Button>
      <Button variant="danger" onClick={onConfirm}>Potwierdź</Button>
    </div>
  </Modal>
);

export default ConfirmationPopup;

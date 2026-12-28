import {type FormEvent, useState} from "react";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import type {DateRange} from "../../dates.ts";

type AbsenceModalProps = {
  title: string;
  note: string;
  submitLabel: string;
  initial: DateRange;
  min: string;
  max?: string;
  // Zwraca komunikat o błędzie albo pusty tekst.
  validate: (range: DateRange) => string;
  onSubmit: (range: DateRange) => Promise<void>;
  onClose: () => void;
};

// Wybór dni od–do. Służy i do zgłaszania nieobecności, i do odwoływania.
const AbsenceModal = ({title, note, submitLabel, initial, min, max, validate, onSubmit, onClose}: AbsenceModalProps) => {
  const [{from, to}, setRange] = useState(initial);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = !from || !to ? "Choose both days"
      : to < from ? "The last day cannot be before the first one"
        : validate({from, to});
    setError(problem);
    if (problem) return;

    setIsSaving(true);
    try {
      await onSubmit({from, to});
    } catch {
      setError("Could not save the change. Please try again later.");
      setIsSaving(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="absenceFrom" label="First day">
            <input type="date" id="absenceFrom" value={from} min={min} max={max} className={inputClass}
                   onChange={(e) => setRange({from: e.target.value, to})}/>
          </Field>
          <Field id="absenceTo" label="Last day">
            <input type="date" id="absenceTo" value={to} min={from || min} max={max} className={inputClass}
                   onChange={(e) => setRange({from, to: e.target.value})}/>
          </Field>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-preschoolDanger">{error}</p>}
        <p className="mt-3 text-sm text-preschoolMuted">{note}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isSaving}>{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AbsenceModal;

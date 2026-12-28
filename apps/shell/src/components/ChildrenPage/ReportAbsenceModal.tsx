import {type FormEvent, useState} from "react";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import {today} from "../../today.ts";

type ReportAbsenceModalProps = {
  childName: string;
  reportedDates: string[];
  onReport: (date: string) => Promise<void>;
  onClose: () => void;
};

const ReportAbsenceModal = ({childName, reportedDates, onReport, onClose}: ReportAbsenceModalProps) => {
  const [date, setDate] = useState(today);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!date) return setError("Choose a day");
    if (date < today()) return setError("Choose today or a later day");
    if (reportedDates.includes(date)) return setError("You have already reported this day");

    setError("");
    setIsSaving(true);
    try {
      await onReport(date);
    } catch {
      setError("Could not report the absence. Please try again later.");
      setIsSaving(false);
    }
  };

  return (
    <Modal title={`Report absence of ${childName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <Field id="absenceDate" label="Day" error={error}>
          <input type="date" id="absenceDate" value={date} min={today()} className={inputClass}
                 onChange={(e) => setDate(e.target.value)}/>
        </Field>
        <p className="mt-3 text-sm text-preschoolMuted">The teacher will see it in the attendance list. You can withdraw it later.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isSaving}>Report</Button>
        </div>
      </form>
    </Modal>
  );
};

export default ReportAbsenceModal;

import {type FormEvent, useEffect, useState} from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faMicrophone} from "@fortawesome/free-solid-svg-icons";
import SpeechRecognition, {useSpeechRecognition} from "react-speech-recognition";
import {apiClient} from "@preschool/auth";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import type {Opinion} from "../OpinionList";
import "./recordIndicator.css";

type AddOpinionModalProps = {
  studentId: number;
  onAdded: (opinion: Opinion) => void;
  onClose: () => void;
};

// Tyle samo dopuszcza backend.
const maxLength = 500;

const AddOpinionModal = ({studentId, onAdded, onClose}: AddOpinionModalProps) => {
  const [written, setWritten] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const {transcript, listening, resetTranscript, browserSupportsSpeechRecognition} = useSpeechRecognition();
  const text = [written, transcript].filter(Boolean).join(" ");

  // Zamknięcie okna wyłącza mikrofon.
  useEffect(() => () => {
    SpeechRecognition.abortListening();
  }, []);

  // Podyktowany tekst staje się zwykłym tekstem, więc można go dalej poprawiać.
  const keepText = (value: string) => {
    setWritten(value);
    resetTranscript();
  };

  const toggleDictation = () => {
    keepText(text);
    if (listening) SpeechRecognition.stopListening();
    else SpeechRecognition.startListening({continuous: true});
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const content = text.trim();
    if (!content) return setError("Write something first");
    if (content.length > maxLength) return setError(`Use up to ${maxLength} characters (now ${content.length})`);

    setError("");
    setIsSaving(true);
    try {
      const {data} = await apiClient.post<Opinion>("/reviews", {studentId, content});
      onAdded(data);
    } catch {
      setError("Could not save the opinion. Please try again later.");
      setIsSaving(false);
    }
  };

  return (
    <Modal title="Add new opinion" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <Field id="content" label="Opinion" error={error}>
          <textarea id="content" rows={5} value={text} onChange={(e) => keepText(e.target.value)}
                    className={`${inputClass} resize-y`} placeholder="How is the child doing?"/>
        </Field>
        <p className="mt-3 text-sm text-preschoolMuted">The child&apos;s parent will be able to read it.</p>
        <div className="mt-5 flex items-center gap-3">
          {browserSupportsSpeechRecognition && (
            <Button variant="secondary" onClick={toggleDictation} aria-pressed={listening}>
              <FontAwesomeIcon icon={faMicrophone}/>
              {listening ? "Stop" : "Dictate"}
            </Button>
          )}
          {listening && <span className="recording-indicator"></span>}
          <Button type="submit" disabled={isSaving} className="ml-auto">Add</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddOpinionModal;

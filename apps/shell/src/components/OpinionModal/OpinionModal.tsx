import {type FormEvent, useEffect, useState} from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faMicrophone} from "@fortawesome/free-solid-svg-icons";
import SpeechRecognition, {useSpeechRecognition} from "react-speech-recognition";
import {apiClient} from "@preschool/auth";
import {locale} from "@preschool/i18n";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import type {Opinion} from "../OpinionList";
import "./recordIndicator.css";
import {t} from "../../translations.ts";

type OpinionModalProps = {
  studentId: number;
  // Bez opinii okno dodaje nową.
  opinion?: Opinion;
  onSaved: (opinion: Opinion) => void;
  onClose: () => void;
};

// Tyle samo dopuszcza backend.
const maxLength = 500;

const OpinionModal = ({studentId, opinion, onSaved, onClose}: OpinionModalProps) => {
  const [written, setWritten] = useState(opinion?.content ?? "");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const {transcript, listening, resetTranscript, browserSupportsSpeechRecognition} = useSpeechRecognition();
  const text = [written, transcript].filter(Boolean).join(" ");

  // Biblioteka pamięta ostatnie słowa z poprzedniego okna, a mogły dotyczyć innego dziecka.
  // Zamknięcie okna wyłącza mikrofon.
  useEffect(() => {
    resetTranscript();
    return () => {
      SpeechRecognition.abortListening();
    };
  }, [resetTranscript]);

  // Podyktowany tekst staje się zwykłym tekstem, więc można go dalej poprawiać.
  // Kolejność jest ważna: resetTranscript w trakcie nagrywania włącza mikrofon od nowa.
  const keepText = (value: string) => {
    SpeechRecognition.abortListening();
    setWritten(value);
    resetTranscript();
  };

  const toggleDictation = () => {
    // Po zatrzymaniu mogą jeszcze dojść ostatnie słowa, więc tu nie czyścimy tekstu.
    if (listening) return SpeechRecognition.stopListening();
    keepText(text);
    SpeechRecognition.startListening({continuous: true, language: locale});
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    keepText(text);
    const content = text.trim();
    if (!content) return setError(t("Write something first"));
    if (content.length > maxLength) return setError(t("Use up to {maxLength} characters (now {length})", {maxLength, length: content.length}));

    setError("");
    setIsSaving(true);
    try {
      if (opinion) {
        await apiClient.put(`/reviews/${opinion.id}`, {content});
        onSaved({...opinion, content});
      } else {
        const {data} = await apiClient.post<Opinion>("/reviews", {studentId, content});
        onSaved(data);
      }
    } catch {
      setError(t("Could not save the opinion. Please try again later."));
      setIsSaving(false);
    }
  };

  return (
    <Modal title={opinion ? t("Edit opinion") : t("Add new opinion")} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <Field id="content" label={t("Opinion")} error={error}>
          <textarea id="content" rows={5} value={text} onChange={(e) => keepText(e.target.value)}
                    className={`${inputClass} resize-y`} placeholder={t("How is the child doing?")}/>
        </Field>
        <p className="mt-3 text-sm text-preschoolMuted">{t("The child's parent will be able to read it.")}</p>
        <div className="mt-5 flex items-center gap-3">
          {browserSupportsSpeechRecognition && (
            <Button variant="secondary" onClick={toggleDictation} aria-pressed={listening}>
              <FontAwesomeIcon icon={faMicrophone}/>
              {listening ? t("Stop") : t("Dictate")}
            </Button>
          )}
          {listening && <span className="recording-indicator"></span>}
          <Button type="submit" disabled={isSaving} className="ml-auto">{opinion ? t("Save") : t("Add")}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default OpinionModal;

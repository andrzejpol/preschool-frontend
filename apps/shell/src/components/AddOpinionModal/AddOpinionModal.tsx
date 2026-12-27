import React, {useEffect, useState} from "react";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import {useDispatch} from "react-redux";
import * as yup from "yup";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import {v4 as uuidv4} from "uuid";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faMicrophone} from "@fortawesome/free-solid-svg-icons";
import {closeModal} from "../../slices/modalsSlice.ts";
import SpeechRecognition, {useSpeechRecognition} from "react-speech-recognition";
import "./recordIndicator.css";

const AddOpinionModal = ({onClose}: { onClose: () => void }) => {
  const dispatch = useDispatch();
  const [savedTranscript, setSavedTranscript] = useState("");
  const {transcript, listening, resetTranscript, browserSupportsSpeechRecognition} =
    useSpeechRecognition();

  const schema = yup.object({
    id: yup.string().required(),
    description: yup.string().required("Description is required"),
  });

  const handleRecord = () => {
    if (listening) {
      SpeechRecognition.stopListening();
      setSavedTranscript((prev) => prev + " " + transcript);
      resetTranscript();
    } else {
      SpeechRecognition.startListening({continuous: true});
    }
  };

  const {
    handleSubmit,
    setValue,
    register,
    reset,
    formState: {errors},
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      id: uuidv4(),
      description: "",
    },
  });

  const onSubmit = (data: any) => {
    // dispatch(addEvent(data));
    // reset();
    // dispatch(closeModal({modalName: 'addEventModal'}));
    alert("Modal ")
  };

  if (!browserSupportsSpeechRecognition) {
    alert("Your browser does not support speech recognition");
  }

  return (
    <Modal title="Add new opinion" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Field id="description" label="Description" error={errors.description?.message}>
          <textarea
            id="description"
            {...register("description")}
            className={`${inputClass} resize-y`}
            rows={5}
            placeholder="Write your message here..."
            value={`${savedTranscript} ${transcript}`.trim()}
            onChange={(e) => setValue("description", e.target.value)}
          />
        </Field>
        <div className="mt-5 flex items-center gap-3">
          <Button variant="secondary" onClick={handleRecord} aria-pressed={listening}>
            <FontAwesomeIcon icon={faMicrophone}/>
            {listening ? "Stop" : "Dictate"}
          </Button>
          {listening && <span className="recording-indicator"></span>}
          <Button type="submit" className="ml-auto">Add</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddOpinionModal;

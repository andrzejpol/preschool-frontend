import React from "react";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import {useDispatch} from "react-redux";
import * as yup from "yup";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import {v4 as uuidv4} from "uuid";
import {closeModal} from "../../slices/modalsSlice.ts";

const AddEventModal = ({onClose}: { onClose: () => void }) => {
  const dispatch = useDispatch();

  const schema = yup.object({
    id: yup.string().required(),
    title: yup.string().required("Title is required"),
    group: yup.string().required("Group is required"),
    date: yup.date().required("Date is required"),
    startTime: yup.string().required("Start time is required"),
    endTime: yup.string().required("End time is required"),
  });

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
      title: "",
      group: "",
      date: new Date(),
      startTime: "",
      endTime: "",
    },
  });

  const onSubmit = (data: any) => {
    // dispatch(addEvent(data));
    // reset();
    // dispatch(closeModal({modalName: 'addEventModal'}));
    alert("Modal ")
  };

  return (
    <Modal title="Add event" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-2 gap-4">
          <Field id="title" label="Title" error={errors.title?.message} className="col-span-2">
            <input type="text" id="title" {...register("title")} className={inputClass}/>
          </Field>
          <Field id="group" label="Group" error={errors.group?.message} className="col-span-2 sm:col-span-1">
            <select id="group" {...register("group")} className={inputClass}>
              <option value="" disabled>Select a group</option>
              <option value="Group 1">Group 1</option>
              <option value="Group 2">Group 2</option>
              <option value="Group 3">Group 3</option>
            </select>
          </Field>
          <Field id="date" label="Date" error={errors.date?.message} className="col-span-2 sm:col-span-1">
            <input type="date" id="date" {...register("date")} className={inputClass}/>
          </Field>
          <Field id="startTime" label="Start time" error={errors.startTime?.message}>
            <input type="time" id="startTime" {...register("startTime")} className={inputClass}/>
          </Field>
          <Field id="endTime" label="End time" error={errors.endTime?.message}>
            <input type="time" id="endTime" {...register("endTime")} className={inputClass}/>
          </Field>
          <div className="col-span-2 mt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit">Add</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default AddEventModal;

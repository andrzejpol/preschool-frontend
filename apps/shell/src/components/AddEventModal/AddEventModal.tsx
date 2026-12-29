import {Button, Field, inputClass, Modal, selectClass} from "@preschool/ui";
import * as yup from "yup";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import {v4 as uuidv4} from "uuid";
import {t} from "../../translations.ts";

const AddEventModal = ({onClose}: { onClose: () => void }) => {
  const schema = yup.object({
    id: yup.string().required(),
    title: yup.string().required(t("{label} is required", {label: t("Title")})),
    group: yup.string().required(t("{label} is required", {label: t("Group")})),
    date: yup.date().required(t("{label} is required", {label: t("Date")})),
    startTime: yup.string().required(t("{label} is required", {label: t("Start time")})),
    endTime: yup.string().required(t("{label} is required", {label: t("End time")})),
  });

  const {
    handleSubmit,
    register,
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

  const onSubmit = () => {
    // dispatch(addEvent(data));
    // reset();
    // dispatch(closeModal({modalName: 'addEventModal'}));
    alert("Modal ")
  };

  return (
    <Modal title={t("Add event")} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-2 gap-4">
          <Field id="title" label={t("Title")} error={errors.title?.message} className="col-span-2">
            <input type="text" id="title" {...register("title")} className={inputClass}/>
          </Field>
          <Field id="group" label={t("Group")} error={errors.group?.message} className="col-span-2 sm:col-span-1">
            <select id="group" {...register("group")} className={selectClass}>
              <option value="" disabled>{t("Select a group")}</option>
              <option value="Group 1">{t("Group")} 1</option>
              <option value="Group 2">{t("Group")} 2</option>
              <option value="Group 3">{t("Group")} 3</option>
            </select>
          </Field>
          <Field id="date" label={t("Date")} error={errors.date?.message} className="col-span-2 sm:col-span-1">
            <input type="date" id="date" {...register("date")} className={inputClass}/>
          </Field>
          <Field id="startTime" label={t("Start time")} error={errors.startTime?.message}>
            <input type="time" id="startTime" {...register("startTime")} className={inputClass}/>
          </Field>
          <Field id="endTime" label={t("End time")} error={errors.endTime?.message}>
            <input type="time" id="endTime" {...register("endTime")} className={inputClass}/>
          </Field>
          <div className="col-span-2 mt-2 flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>{t("Cancel")}</Button>
            <Button type="submit">{t("Add")}</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default AddEventModal;

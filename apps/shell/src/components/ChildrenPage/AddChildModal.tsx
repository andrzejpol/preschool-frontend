import {useState} from "react";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as yup from "yup";
import {apiClient} from "@preschool/auth";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import type {MyChild} from "../../children.ts";
import {today} from "../../dates.ts";
import {t} from "../../translations.ts";

type AddChildModalProps = {
  onAdded: (child: MyChild) => void;
  onClose: () => void;
};

const schema = yup.object({
  firstName: yup.string().trim().required(t("{label} is required", {label: t("First name")})).max(50, t("Use up to {max} characters", {max: 50})),
  lastName: yup.string().trim().required(t("{label} is required", {label: t("Last name")})).max(50, t("Use up to {max} characters", {max: 50})),
  dateOfBirth: yup.string().required(t("{label} is required", {label: t("Date of birth")}))
    .test("past", t("Date of birth cannot be in the future"), (value) => !value || value <= today()),
});

const AddChildModal = ({onAdded, onClose}: AddChildModalProps) => {
  const [failed, setFailed] = useState(false);
  const {handleSubmit, register, formState: {errors, isSubmitting}} = useForm({
    resolver: yupResolver(schema),
    defaultValues: {firstName: "", lastName: "", dateOfBirth: ""},
  });

  const onSubmit = async (values: yup.InferType<typeof schema>) => {
    setFailed(false);
    try {
      const {data} = await apiClient.post<MyChild>("/children", values);
      onAdded(data);
    } catch {
      setFailed(true);
    }
  };

  return (
    <Modal title={t("Add your child")} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field id="firstName" label={t("First name")} error={errors.firstName?.message}>
          <input type="text" id="firstName" {...register("firstName")} className={inputClass}/>
        </Field>
        <Field id="lastName" label={t("Last name")} error={errors.lastName?.message}>
          <input type="text" id="lastName" {...register("lastName")} className={inputClass}/>
        </Field>
        <Field id="dateOfBirth" label={t("Date of birth")} error={errors.dateOfBirth?.message}>
          <input type="date" id="dateOfBirth" max={today()} {...register("dateOfBirth")} className={inputClass}/>
        </Field>
        {failed && (
          <p role="alert" className="text-sm font-semibold text-preschoolDanger">
            {t("Could not send the application. Please try again later.")}
          </p>
        )}
        <div className="mt-2 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>{t("Cancel")}</Button>
          <Button type="submit" disabled={isSubmitting}>{t("Send application")}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddChildModal;

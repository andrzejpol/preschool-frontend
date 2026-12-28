import {useState} from "react";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as yup from "yup";
import {apiClient} from "@preschool/auth";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import type {Child} from "../../children.ts";

type AddChildModalProps = {
  onAdded: (child: Child) => void;
  onClose: () => void;
};

// Format "en-CA" to RRRR-MM-DD, czyli taki, jakiego używa <input type="date">.
const today = () => new Date().toLocaleDateString("en-CA");

const schema = yup.object({
  firstName: yup.string().trim().required("First name is required").max(50, "Use up to 50 characters"),
  lastName: yup.string().trim().required("Last name is required").max(50, "Use up to 50 characters"),
  dateOfBirth: yup.string().required("Date of birth is required")
    .test("past", "Date of birth cannot be in the future", (value) => !value || value <= today()),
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
      const {data} = await apiClient.post<Child>("/children", values);
      onAdded(data);
    } catch {
      setFailed(true);
    }
  };

  return (
    <Modal title="Add your child" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <Field id="firstName" label="First name" error={errors.firstName?.message}>
          <input type="text" id="firstName" {...register("firstName")} className={inputClass}/>
        </Field>
        <Field id="lastName" label="Last name" error={errors.lastName?.message}>
          <input type="text" id="lastName" {...register("lastName")} className={inputClass}/>
        </Field>
        <Field id="dateOfBirth" label="Date of birth" error={errors.dateOfBirth?.message}>
          <input type="date" id="dateOfBirth" max={today()} {...register("dateOfBirth")} className={inputClass}/>
        </Field>
        {failed && (
          <p role="alert" className="text-sm font-semibold text-preschoolDanger">
            Could not send the application. Please try again later.
          </p>
        )}
        <div className="mt-2 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={isSubmitting}>Send application</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddChildModal;

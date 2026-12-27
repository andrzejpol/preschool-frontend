import type {ChangeEvent} from "react";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as yup from "yup";
import {v4 as uuidv4} from "uuid";
import {Button, Field, inputClass, Modal} from "@preschool/ui";
import {useAppDispatch} from "../../store/hooks.ts";
import {addTeacher, type Teacher} from "../../slices/allTeachersSlice.ts";
import {closeModal} from "../../slices/modalsSlice.ts";

const AddTeacherModal = ({onClose}: { onClose: () => void }) => {
  const dispatch = useAppDispatch();

  const schema = yup.object({
    // photo: yup
    //   .mixed()
    //   .nullable()
    //   .test("required", "The photo is required.", (value) => value instanceof File),
    id: yup.string().required(),
    photo: yup.string().defined(),
    firstName: yup.string().min(2, "The first name must have at least 2 characters.").required("First name is required."),
    lastName: yup.string().min(2, "The last name must have at least 2 characters.").required("Last name is required."),
    email: yup.string().email("Please provide a valid email address.").required("Email is required."),
    phone: yup
      .string()
      .matches(/^\d{9}$/, "The phone number must contain exactly 9 digits.")
      .required("The phone number is required"),
    subjects: yup
      .array()
      .of(yup.string().required("Each subject must be a text."))
      .min(1, "At least one subject must be assigned.")
      .required(),
    classes: yup
      .array()
      .of(yup.string().required("Each class must be a text."))
      .min(1, "At least one class must be assigned.")
      .required(),
    address: yup.string().required("Address is required"),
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
      photo: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      subjects: [],
      classes: [],
      address: ""
    },
  });

  const onSubmit = (data: Teacher) => {
    dispatch(addTeacher(data));
    reset();
    dispatch(closeModal({modalName: 'addTeacherModal'}));
  };

  const handleSubjectsChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const subjectsArray = value.split(",").map((subject) => subject.trim());
    setValue("subjects", subjectsArray);
  };

  const handleClassesChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const subjectsArray = value.split(",").map((subject) => subject.trim());
    setValue("classes", subjectsArray);
  };

  return (
    <Modal title="Add teacher" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-2 gap-4">
          <Field id="firstName" label="First name" error={errors.firstName?.message} className="col-span-2 sm:col-span-1">
            <input type="text" id="firstName" {...register("firstName")} className={inputClass}/>
          </Field>
          <Field id="lastName" label="Last name" error={errors.lastName?.message} className="col-span-2 sm:col-span-1">
            <input type="text" id="lastName" {...register("lastName")} className={inputClass}/>
          </Field>
          <Field id="email" label="Email" error={errors.email?.message} className="col-span-2 sm:col-span-1">
            <input type="text" id="email" {...register("email")} className={inputClass}/>
          </Field>
          <Field id="phone" label="Phone" error={errors.phone?.message} className="col-span-2 sm:col-span-1">
            <input type="text" id="phone" {...register("phone")} className={inputClass}/>
          </Field>
          <Field id="subjects" label="Subjects" error={errors.subjects?.message} className="col-span-2 sm:col-span-1">
            <input type="text" id="subjects" placeholder="Separate with commas" onChange={handleSubjectsChange}
                   className={inputClass}/>
          </Field>
          <Field id="classes" label="Classes" error={errors.classes?.message} className="col-span-2 sm:col-span-1">
            <input type="text" id="classes" placeholder="Separate with commas" onChange={handleClassesChange}
                   className={inputClass}/>
          </Field>
          <Field id="address" label="Address" error={errors.address?.message} className="col-span-2">
            <input type="text" id="address" {...register("address")} className={inputClass}/>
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

export default AddTeacherModal;

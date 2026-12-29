import {Button, Field, inputClass, Modal} from "@preschool/ui";
import {useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as yup from "yup";
import {v4 as uuidv4} from "uuid";
import {addGroupAsync, type NewGroup} from "./groupsSlice.ts";
import {useAppDispatch} from "./store.ts";
import {t} from "./translations.ts";

const schema = yup.object({
  id: yup.string().required(),
  groupName: yup.string().min(2, t("The group name must have at least 2 characters.")).required(t("Group name is required.")),
  supervisors: yup.array().of(yup.string().required()).required(),
});

const AddGroupModal = ({onClose}: { onClose: () => void }) => {
  const dispatch = useAppDispatch();

  const {
    handleSubmit,
    register,
    reset,
    formState: {errors},
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      id: uuidv4(),
      groupName: "",
      supervisors: [],
    },
  });

  const onSubmit = async (data: NewGroup) => {
    try {
      await dispatch(addGroupAsync(data)).unwrap();
      reset();
      onClose();
    } catch (err) {
      console.error('Failed to add group:', err);
    }
  };

  return (
    <Modal title={t("Add group")} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Field id="groupName" label={t("Group name")} error={errors.groupName?.message}>
          <input type="text" id="groupName" {...register("groupName")} className={inputClass}/>
        </Field>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>{t("Cancel")}</Button>
          <Button type="submit">{t("Add")}</Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddGroupModal;

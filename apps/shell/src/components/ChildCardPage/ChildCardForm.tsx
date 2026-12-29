import {useState} from "react";
import {useFieldArray, useForm} from "react-hook-form";
import {yupResolver} from "@hookform/resolvers/yup";
import * as yup from "yup";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faArrowUp, faPlus} from "@fortawesome/free-solid-svg-icons";
import {Button, Field, inputClass} from "@preschool/ui";
import type {ChildCard} from "../../childCard.ts";
import {t} from "../../translations.ts";

const maxPeople = 10;

const text = (label: string, max: number) =>
  yup.string().trim().required(t("{label} is required", {label})).max(max, t("Use up to {max} characters", {max}));

// Te same zasady sprawdza backend.
const schema = yup.object({
  hasNoAllergies: yup.boolean().required(),
  allergies: yup.string().defined().when("hasNoAllergies", {
    is: false,
    then: (field) => field.trim().max(500, t("Use up to {max} characters", {max: 500}))
      .required(t("Describe the allergies or confirm that there are none")),
  }),
  healthNotes: yup.string().trim().defined().max(1000, t("Use up to {max} characters", {max: 1000})),
  people: yup.array().required().of(yup.object({
    fullName: text(t("Full name"), 100),
    relation: text(t("Relation"), 50),
    phone: text(t("Phone"), 30).matches(/^\+?([ ()-]*[0-9]){7,15}$/, t("Enter a valid phone number")),
    isEmergencyContact: yup.boolean().required(),
    canPickUp: yup.boolean().required()
      .test("purpose", t("Choose at least one"), (value, {parent}) => value || parent.isEmergencyContact),
  })).test("contact", t("Add at least one emergency contact"),
    (people) => people.some((person) => person.isEmergencyContact)),
});

export type CardValues = yup.InferType<typeof schema>;

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";
const checkboxClass = "h-5 w-5 shrink-0 accent-preschoolDeep";
const errorClass = "text-sm text-preschoolDanger";

const newPerson = {fullName: "", relation: "", phone: "", isEmergencyContact: false, canPickUp: false};

type ChildCardFormProps = {
  card: ChildCard;
  onSave: (values: CardValues) => Promise<void>;
};

const ChildCardForm = ({card, onSave}: ChildCardFormProps) => {
  const [hasFailed, setHasFailed] = useState(false);
  const {control, handleSubmit, register, watch, formState: {errors, isSubmitting}} = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      hasNoAllergies: card.allergies === "",
      allergies: card.allergies ?? "",
      healthNotes: card.healthNotes,
      people: card.updatedAt ? card.people : [{...newPerson, isEmergencyContact: true}],
    },
  });
  const {fields, append, move, remove} = useFieldArray({control, name: "people"});
  const peopleError = errors.people?.root?.message ?? errors.people?.message;

  const submit = async (values: CardValues) => {
    setHasFailed(false);
    try {
      await onSave(values);
    } catch {
      setHasFailed(true);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-6">
      <section className={`${panelClass} flex flex-col gap-4`}>
        <h2 className="text-lg font-extrabold">{t("Health")}</h2>
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" {...register("hasNoAllergies")} className={checkboxClass}/>
          {t("My child has no allergies")}
        </label>
        {!watch("hasNoAllergies") && (
          <Field id="allergies" label={t("Allergies")} error={errors.allergies?.message}>
            <textarea id="allergies" rows={2} placeholder={t("For example nuts, bee stings")} {...register("allergies")} className={inputClass}/>
          </Field>
        )}
        <Field id="healthNotes" label={t("Other important information (optional)")} error={errors.healthNotes?.message}>
          <textarea id="healthNotes" rows={3} {...register("healthNotes")} className={inputClass}/>
        </Field>
      </section>

      <section className={panelClass}>
        <h2 className="text-lg font-extrabold">{t("Contacts and pick-up")}</h2>
        <p className="mt-1 text-sm text-preschoolMuted">
          {t("We call the emergency contacts in this order, so add yourself too. You can always pick up your child.")}
        </p>
        <ul className="mt-5 flex flex-col gap-4">
          {fields.map((field, index) => {
            const personErrors = errors.people?.[index];
            const inputId = (name: string) => `people-${index}-${name}`;

            return (
              <li key={field.id}>
                <fieldset className="rounded-2xl bg-preschoolMist p-4">
                  <legend className="sr-only">{t("Person")} {index + 1}</legend>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field id={inputId("fullName")} label={t("Full name")} error={personErrors?.fullName?.message}>
                      <input type="text" id={inputId("fullName")} {...register(`people.${index}.fullName`)} className={inputClass}/>
                    </Field>
                    <Field id={inputId("relation")} label={t("Relation")} error={personErrors?.relation?.message}>
                      <input type="text" id={inputId("relation")} placeholder={t("For example grandmother")}
                             {...register(`people.${index}.relation`)} className={inputClass}/>
                    </Field>
                    <Field id={inputId("phone")} label={t("Phone")} error={personErrors?.phone?.message}>
                      <input type="tel" id={inputId("phone")} {...register(`people.${index}.phone`)} className={inputClass}/>
                    </Field>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold">
                    <label className="flex items-center gap-3">
                      <input type="checkbox" {...register(`people.${index}.isEmergencyContact`)} className={checkboxClass}/>
                      {t("Emergency contact")}
                    </label>
                    <label className="flex items-center gap-3">
                      <input type="checkbox" {...register(`people.${index}.canPickUp`)} className={checkboxClass}/>
                      {t("Can pick up")}
                    </label>
                    <div className="flex gap-3 sm:ml-auto">
                      {index > 0 && (
                        <Button variant="secondary" onClick={() => move(index, index - 1)} aria-label={t("Move person {number} up", {number: index + 1})}>
                          <FontAwesomeIcon icon={faArrowUp}/>
                        </Button>
                      )}
                      <Button variant="secondary" onClick={() => remove(index)} aria-label={t("Remove person {number}", {number: index + 1})}>
                        {t("Remove")}
                      </Button>
                    </div>
                  </div>
                  {personErrors?.canPickUp && <p className={`${errorClass} mt-3`}>{personErrors.canPickUp.message}</p>}
                </fieldset>
              </li>
            );
          })}
        </ul>
        {peopleError && <p className={`${errorClass} mt-4`}>{peopleError}</p>}
        {fields.length < maxPeople && (
          <Button variant="secondary" onClick={() => append(newPerson)} className="mt-4">
            <FontAwesomeIcon icon={faPlus}/>
            {t("Add person")}
          </Button>
        )}
      </section>

      {hasFailed && (
        <p role="alert" className="text-sm font-semibold text-preschoolDanger">
          {t("Could not save the card. Please try again later.")}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="self-end">{t("Save card")}</Button>
    </form>
  );
};

export default ChildCardForm;

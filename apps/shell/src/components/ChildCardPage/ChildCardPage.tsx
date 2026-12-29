import {useEffect, useState} from "react";
import {Link, useNavigate, useParams} from "react-router-dom";
import {toast} from "react-toastify";
import {apiClient} from "@preschool/auth";
import {Spinner} from "@preschool/ui";
import type {ChildCard} from "../../childCard.ts";
import type {MyChild} from "../../children.ts";
import type {LoadStatus} from "../PeopleList";
import ChildCardForm, {type CardValues} from "./ChildCardForm.tsx";
import {t} from "../../translations.ts";

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const ChildCardPage = () => {
  const {id} = useParams();
  const navigate = useNavigate();
  const [card, setCard] = useState<ChildCard | null>(null);
  const [child, setChild] = useState<MyChild | undefined>();
  const [status, setStatus] = useState<LoadStatus>("loading");

  useEffect(() => {
    Promise.all([
      apiClient.get<MyChild[]>("/children"),
      apiClient.get<ChildCard>(`/children/${id}/card`),
    ])
      .then(([childrenResponse, cardResponse]) => {
        setChild(childrenResponse.data.find((item) => item.id === Number(id)));
        setCard(cardResponse.data);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, [id]);

  const save = async (values: CardValues) => {
    await apiClient.put(`/children/${id}/card`, {
      ...values,
      allergies: values.hasNoAllergies ? "" : values.allergies,
    });
    toast.success(t("The card of {firstName} has been saved.", {firstName: child?.firstName ?? ""}));
    navigate("/dashboard");
  };

  return (
    <section className="max-w-3xl p-4 lg:p-8 lg:pt-4">
      <Link to="/dashboard" className="text-sm font-bold text-preschoolDeep underline-offset-4 hover:underline">
        {t("Back to my children")}
      </Link>
      <h1 className="mt-3 text-2xl font-extrabold">{child ? t("Card of {firstName} {lastName}", {firstName: child.firstName, lastName: child.lastName}) : t("Child card")}</h1>
      <p className="mb-5 mt-1 text-sm text-preschoolMuted">
        {t("Only the teachers of your child's groups and the head of the preschool can read it.")}
      </p>

      {status === "loading" && <div className={panelClass}><Spinner label={t("Loading the card...")}/></div>}
      {status === "failed" && (
        <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
          {t("Could not load the card. Please go back and try again.")}
        </p>
      )}
      {status === "ready" && card && <ChildCardForm card={card} onSave={save}/>}
    </section>
  );
};

export default ChildCardPage;

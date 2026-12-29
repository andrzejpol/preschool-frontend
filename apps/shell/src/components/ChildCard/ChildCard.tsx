import {useEffect, useState} from "react";
import {isAxiosError} from "axios";
import {apiClient} from "@preschool/auth";
import {Spinner} from "@preschool/ui";
import type {CardPerson, ChildCard as Card} from "../../childCard.ts";
import type {LoadStatus} from "../PeopleList";

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const People = ({title, people}: { title: string; people: CardPerson[] }) => (
  <section aria-label={title}>
    <h3 className="mb-2 font-bold">{title}</h3>
    <ol className="flex flex-col gap-3">
      {people.map(({fullName, relation, phone}, index) => (
        <li key={index}>
          <p className="font-semibold [overflow-wrap:anywhere]">{fullName} <span className="font-normal text-preschoolMuted">({relation})</span></p>
          {phone && (
            <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="text-sm font-bold text-preschoolDeep underline underline-offset-4">
              {phone}
            </a>
          )}
        </li>
      ))}
    </ol>
  </section>
);

type ChildCardProps = {
  studentId: number;
  parentName: string;
};

const ChildCard = ({studentId, parentName}: ChildCardProps) => {
  const [card, setCard] = useState<Card | null>(null);
  const [status, setStatus] = useState<LoadStatus | "forbidden">("loading");

  useEffect(() => {
    apiClient.get<Card>(`/students/${studentId}/card`)
      .then(({data}) => {
        setCard(data);
        setStatus("ready");
      })
      .catch((error) => setStatus(isAxiosError(error) && error.response?.status === 403 ? "forbidden" : "failed"));
  }, [studentId]);

  // Rodzic może odebrać dziecko zawsze, więc nie wpisuje siebie na listę.
  const parent = {fullName: parentName, relation: "parent", phone: "", isEmergencyContact: false, canPickUp: true};

  return (
    <section aria-label="Child card" className={`${panelClass} mt-6`}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-lg font-extrabold">Child card</h2>
        {card?.updatedAt && (
          <p className="text-sm text-preschoolMuted">Updated by the parent on {new Date(card.updatedAt).toLocaleDateString("en-GB")}</p>
        )}
      </div>
      {status === "loading" && <Spinner label="Loading the card..."/>}
      {status === "failed" && (
        <p role="alert" className="text-sm font-semibold text-preschoolDanger">Could not load the card. Please try again later.</p>
      )}
      {status === "forbidden" && (
        <p className="text-preschoolMuted">Only the teachers of this child's groups can see the card.</p>
      )}
      {card && !card.updatedAt && (
        <p className="text-preschoolMuted">The parent has not filled in the card yet, so ask them about allergies and pick-up.</p>
      )}
      {card?.updatedAt && (
        <div className="grid gap-6 sm:grid-cols-2">
          <div className={`rounded-2xl p-4 sm:col-span-2 ${card.allergies ? "bg-preschoolDangerTint text-preschoolDanger" : "bg-preschoolMist"}`}>
            <h3 className="font-bold">Allergies</h3>
            <p className="whitespace-pre-line font-semibold [overflow-wrap:anywhere]">{card.allergies || "No allergies"}</p>
          </div>
          {card.healthNotes && (
            <div className="sm:col-span-2">
              <h3 className="font-bold">Other important information</h3>
              <p className="whitespace-pre-line [overflow-wrap:anywhere]">{card.healthNotes}</p>
            </div>
          )}
          <People title="Emergency contacts" people={card.people.filter((person) => person.isEmergencyContact)}/>
          <People title="Can pick up" people={[parent, ...card.people.filter((person) => person.canPickUp)]}/>
        </div>
      )}
    </section>
  );
};

export default ChildCard;

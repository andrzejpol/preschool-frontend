import {useEffect, useState} from "react";
import {toast} from "react-toastify";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faPlus} from "@fortawesome/free-solid-svg-icons";
import {apiClient} from "@preschool/auth";
import {Avatar, Button, Spinner} from "@preschool/ui";
import {type Child, formatAge} from "../../children.ts";
import type {LoadStatus} from "../PeopleList";
import StatusBadge from "../StatusBadge";
import AddChildModal from "./AddChildModal.tsx";

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

// Strona rodzica: jego dzieci i zgłaszanie kolejnych. Decyzję podejmuje admin w Students.
const ChildrenPage = () => {
  const [children, setChildren] = useState<Child[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    apiClient.get<Child[]>("/children")
      .then(({data}) => {
        setChildren(data);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, []);

  const handleAdded = (child: Child) => {
    setChildren((current) => [...current, child]);
    setIsAdding(false);
    toast.success(`The application for ${child.firstName} has been sent.`);
  };

  return (
    <section className="p-4 lg:p-8 lg:pt-4">
      <div className="mb-5 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">My children</h1>
          <p className="mt-1 text-sm text-preschoolMuted">Add your child and the preschool will review the application.</p>
        </div>
        {status === "ready" && (
          <Button onClick={() => setIsAdding(true)} className="shrink-0">
            <FontAwesomeIcon icon={faPlus}/>
            Add child
          </Button>
        )}
      </div>

      {status === "loading" && <div className={panelClass}><Spinner label="Loading your children..."/></div>}
      {status === "failed" && (
        <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
          Could not load your children. Please try again later.
        </p>
      )}
      {status === "ready" && children.length === 0 && (
        <p className={`${panelClass} text-preschoolMuted`}>You have not added any children yet.</p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {children.map((child) => (
          <li key={child.id} className={`${panelClass} flex items-start gap-4`}>
            <Avatar name={`${child.firstName} ${child.lastName}`} className="h-14 w-14 text-lg"/>
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold leading-snug">{child.firstName} {child.lastName}</h2>
              <p className="mb-3 text-sm text-preschoolMuted">{formatAge(child.age)}</p>
              <StatusBadge status={child.status}/>
            </div>
          </li>
        ))}
      </ul>
      {isAdding && <AddChildModal onAdded={handleAdded} onClose={() => setIsAdding(false)}/>}
    </section>
  );
};

export default ChildrenPage;

import {useEffect, useState} from "react";
import {toast} from "react-toastify";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faPlus} from "@fortawesome/free-solid-svg-icons";
import {apiClient} from "@preschool/auth";
import {Avatar, Button, Spinner} from "@preschool/ui";
import {formatAge, type MyChild} from "../../children.ts";
import type {LoadStatus} from "../PeopleList";
import StatusBadge from "../StatusBadge";
import AddChildModal from "./AddChildModal.tsx";
import ReportAbsenceModal from "./ReportAbsenceModal.tsx";

const formatDay = (date: string) => new Date(`${date}T00:00`)
  .toLocaleDateString("en-GB", {weekday: "long", day: "numeric", month: "long", year: "numeric"});

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const ChildrenPage = () => {
  const [children, setChildren] = useState<MyChild[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [isAdding, setIsAdding] = useState(false);
  const [absentChild, setAbsentChild] = useState<MyChild | null>(null);
  // Klucz "dziecko/dzień" zgłoszenia, które właśnie jest odwoływane.
  const [withdrawing, setWithdrawing] = useState("");

  useEffect(() => {
    apiClient.get<MyChild[]>("/children")
      .then(({data}) => {
        setChildren(data);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, []);

  const handleAdded = (child: MyChild) => {
    setChildren((current) => [...current, child]);
    setIsAdding(false);
    toast.success(`The application for ${child.firstName} has been sent.`);
  };

  const updateAbsences = (childId: number, change: (absences: string[]) => string[]) =>
    setChildren((current) => current.map((child) =>
      child.id === childId ? {...child, absences: change(child.absences)} : child));

  const reportAbsence = async (child: MyChild, date: string) => {
    await apiClient.put(`/children/${child.id}/absences/${date}`);
    updateAbsences(child.id, (absences) => [...absences, date].sort());
    setAbsentChild(null);
    toast.success(`Absence of ${child.firstName} reported.`);
  };

  const withdrawAbsence = async (child: MyChild, date: string) => {
    setWithdrawing(`${child.id}/${date}`);
    try {
      await apiClient.delete(`/children/${child.id}/absences/${date}`);
      updateAbsences(child.id, (absences) => absences.filter((item) => item !== date));
      toast.success(`Absence of ${child.firstName} withdrawn.`);
    } catch {
      toast.error("Could not withdraw the absence. Please try again later.");
    } finally {
      setWithdrawing("");
    }
  };

  const renderAbsences = (child: MyChild) => (
    <div className="mt-5 border-t border-preschoolLine pt-4">
      {child.absences.length > 0 && <h3 className="mb-2 text-sm font-bold text-preschoolMuted">Reported absences</h3>}
      {child.absences.length > 0 && (
        <ul aria-label={`Reported absences of ${child.firstName}`} className="mb-4 flex flex-col gap-2">
          {child.absences.map((date) => (
            <li key={date} className="flex items-center justify-between gap-3 rounded-xl bg-preschoolMist px-4 py-2 text-sm">
              <span className="font-bold">{formatDay(date)}</span>
              <button type="button" disabled={withdrawing === `${child.id}/${date}`} onClick={() => withdrawAbsence(child, date)}
                      aria-label={`Withdraw absence of ${child.firstName} on ${formatDay(date)}`}
                      className="shrink-0 rounded-lg py-1 font-bold text-preschoolDeep underline-offset-4 hover:underline disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
                Withdraw
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button variant="secondary" onClick={() => setAbsentChild(child)} aria-label={`Report absence of ${child.firstName}`}>
        Report absence
      </Button>
    </div>
  );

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

      <ul className="grid items-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {children.map((child) => (
          <li key={child.id} className={panelClass}>
            <div className="flex items-start gap-4">
              <Avatar name={`${child.firstName} ${child.lastName}`} className="h-14 w-14 text-lg"/>
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold leading-snug">{child.firstName} {child.lastName}</h2>
                <p className="mb-3 text-sm text-preschoolMuted">{formatAge(child.age)}</p>
                <StatusBadge status={child.status}/>
              </div>
            </div>
            {child.status === "Approved" && renderAbsences(child)}
          </li>
        ))}
      </ul>
      {isAdding && <AddChildModal onAdded={handleAdded} onClose={() => setIsAdding(false)}/>}
      {absentChild && (
        <ReportAbsenceModal
          childName={absentChild.firstName}
          reportedDates={absentChild.absences}
          onReport={(date) => reportAbsence(absentChild, date)}
          onClose={() => setAbsentChild(null)}
        />
      )}
    </section>
  );
};

export default ChildrenPage;

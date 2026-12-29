import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {toast} from "react-toastify";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faPlus} from "@fortawesome/free-solid-svg-icons";
import {apiClient} from "@preschool/auth";
import {Avatar, Button, Spinner} from "@preschool/ui";
import {formatAge, type MyChild} from "../../children.ts";
import {countDays, type DateRange, formatRange, listDays, today, toRanges} from "../../dates.ts";
import type {LoadStatus} from "../PeopleList";
import StatusBadge from "../StatusBadge";
import AbsenceModal from "./AbsenceModal.tsx";
import AddChildModal from "./AddChildModal.tsx";
import OpinionsModal from "./OpinionsModal.tsx";

// Tyle samo dopuszcza backend.
const maxDaysAtOnce = 62;

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const ChildrenPage = () => {
  const [children, setChildren] = useState<MyChild[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [isAdding, setIsAdding] = useState(false);
  const [readChild, setReadChild] = useState<MyChild | null>(null);
  const [reportingChild, setReportingChild] = useState<MyChild | null>(null);
  const [withdrawal, setWithdrawal] = useState<{ child: MyChild; range: DateRange } | null>(null);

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

  const reportAbsence = async (child: MyChild, range: DateRange) => {
    await apiClient.put(`/children/${child.id}/absences`, range);
    updateAbsences(child.id, (absences) => [...new Set([...absences, ...listDays(range)])].sort());
    setReportingChild(null);
    toast.success(`Absence of ${child.firstName} reported.`);
  };

  const validateReport = (child: MyChild, range: DateRange) => {
    if (range.from < today()) return "Choose today or a later day";
    if (countDays(range) > maxDaysAtOnce) return `Report up to ${maxDaysAtOnce} days at once`;
    return listDays(range).every((date) => child.absences.includes(date)) ? "You have already reported these days" : "";
  };

  const withdrawAbsence = async (child: MyChild, range: DateRange) => {
    await apiClient.delete(`/children/${child.id}/absences`, {params: range});
    updateAbsences(child.id, (absences) => absences.filter((date) => date < range.from || date > range.to));
    setWithdrawal(null);
    toast.success(`Absence of ${child.firstName} withdrawn.`);
  };

  const renderActions = (child: MyChild) => (
    <div className="mt-5 border-t border-preschoolLine pt-4">
      {child.absences.length > 0 && <h3 className="mb-2 text-sm font-bold text-preschoolMuted">Reported absences</h3>}
      {child.absences.length > 0 && (
        <ul aria-label={`Reported absences of ${child.firstName}`} className="mb-4 flex flex-col gap-2">
          {toRanges(child.absences).map((range) => (
            <li key={range.from} className="flex items-center justify-between gap-3 rounded-xl bg-preschoolMist px-4 py-2 text-sm">
              <span className="font-bold">{formatRange(range)}</span>
              <button type="button" onClick={() => setWithdrawal({child, range})}
                      aria-label={`Withdraw absence of ${child.firstName}: ${formatRange(range)}`}
                      className="shrink-0 rounded-lg py-1 font-bold text-preschoolDeep underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
                Withdraw
              </button>
            </li>
          ))}
        </ul>
      )}
      {!child.hasCard && (
        <p className="mb-4 rounded-xl bg-preschoolTint px-4 py-3 text-sm font-semibold text-preschoolDeep">
          Please fill in the card, so the teachers know about allergies and who can pick up {child.firstName}.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Link to={`/dashboard/children/${child.id}/card`} aria-label={`Card of ${child.firstName}`}
              className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-preschoolInk ring-1 ring-inset ring-preschoolLine transition hover:bg-preschoolMist focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-preschoolDeep">
          Child card
        </Link>
        <Button variant="secondary" onClick={() => setReportingChild(child)} aria-label={`Report absence of ${child.firstName}`}>
          Report absence
        </Button>
        <Button variant="secondary" onClick={() => setReadChild(child)} aria-label={`Opinions about ${child.firstName}`}>
          Opinions
        </Button>
      </div>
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
            {child.status === "Approved" && renderActions(child)}
          </li>
        ))}
      </ul>
      {isAdding && <AddChildModal onAdded={handleAdded} onClose={() => setIsAdding(false)}/>}
      {readChild && <OpinionsModal child={readChild} onClose={() => setReadChild(null)}/>}
      {reportingChild && (
        <AbsenceModal
          title={`Report absence of ${reportingChild.firstName}`}
          note="The teacher will see it in the attendance list. You can withdraw it later."
          submitLabel="Report"
          initial={{from: today(), to: today()}}
          min={today()}
          validate={(range) => validateReport(reportingChild, range)}
          onSubmit={(range) => reportAbsence(reportingChild, range)}
          onClose={() => setReportingChild(null)}
        />
      )}
      {withdrawal && (
        <AbsenceModal
          title={`Withdraw absence of ${withdrawal.child.firstName}`}
          note="Choose the days when your child will come after all."
          submitLabel="Withdraw"
          initial={withdrawal.range}
          min={withdrawal.range.from}
          max={withdrawal.range.to}
          validate={({from, to}) => from < withdrawal.range.from || to > withdrawal.range.to
            ? `Choose days within ${formatRange(withdrawal.range)}` : ""}
          onSubmit={(range) => withdrawAbsence(withdrawal.child, range)}
          onClose={() => setWithdrawal(null)}
        />
      )}
    </section>
  );
};

export default ChildrenPage;

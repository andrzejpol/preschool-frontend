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
import {t} from "../../translations.ts";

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
    toast.success(t("The application for {firstName} has been sent.", {firstName: child.firstName}));
  };

  const updateAbsences = (childId: number, change: (absences: string[]) => string[]) =>
    setChildren((current) => current.map((child) =>
      child.id === childId ? {...child, absences: change(child.absences)} : child));

  const reportAbsence = async (child: MyChild, range: DateRange) => {
    await apiClient.put(`/children/${child.id}/absences`, range);
    updateAbsences(child.id, (absences) => [...new Set([...absences, ...listDays(range)])].sort());
    setReportingChild(null);
    toast.success(t("Absence of {firstName} reported.", {firstName: child.firstName}));
  };

  const validateReport = (child: MyChild, range: DateRange) => {
    if (range.from < today()) return t("Choose today or a later day");
    if (countDays(range) > maxDaysAtOnce) return t("Report up to {maxDaysAtOnce} days at once", {maxDaysAtOnce});
    return listDays(range).every((date) => child.absences.includes(date)) ? t("You have already reported these days") : "";
  };

  const withdrawAbsence = async (child: MyChild, range: DateRange) => {
    await apiClient.delete(`/children/${child.id}/absences`, {params: range});
    updateAbsences(child.id, (absences) => absences.filter((date) => date < range.from || date > range.to));
    setWithdrawal(null);
    toast.success(t("Absence of {firstName} withdrawn.", {firstName: child.firstName}));
  };

  const renderActions = (child: MyChild) => (
    <div className="mt-5 border-t border-preschoolLine pt-4">
      {child.absences.length > 0 && <h3 className="mb-2 text-sm font-bold text-preschoolMuted">{t("Reported absences")}</h3>}
      {child.absences.length > 0 && (
        <ul aria-label={t("Reported absences of {firstName}", {firstName: child.firstName})} className="mb-4 flex flex-col gap-2">
          {toRanges(child.absences).map((range) => (
            <li key={range.from} className="flex items-center justify-between gap-3 rounded-xl bg-preschoolMist px-4 py-2 text-sm">
              <span className="font-bold">{formatRange(range)}</span>
              <button type="button" onClick={() => setWithdrawal({child, range})}
                      aria-label={t("Withdraw absence of {firstName}: {days}", {firstName: child.firstName, days: formatRange(range)})}
                      className="shrink-0 rounded-lg py-1 font-bold text-preschoolDeep underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
                {t("Withdraw")}
              </button>
            </li>
          ))}
        </ul>
      )}
      {!child.hasCard && (
        <p className="mb-4 rounded-xl bg-preschoolTint px-4 py-3 text-sm font-semibold text-preschoolDeep">
          {t("Please fill in the card, so the teachers know about allergies and who can pick up {firstName}.", {firstName: child.firstName})}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Link to={`/dashboard/children/${child.id}/card`} aria-label={t("Card of {firstName}", {firstName: child.firstName})}
              className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-preschoolInk ring-1 ring-inset ring-preschoolLine transition hover:bg-preschoolMist focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-preschoolDeep">
          {t("Child card")}
        </Link>
        <Button variant="secondary" onClick={() => setReportingChild(child)} aria-label={t("Report absence of {firstName}", {firstName: child.firstName})}>
          {t("Report absence")}
        </Button>
        <Button variant="secondary" onClick={() => setReadChild(child)} aria-label={t("Opinions about {firstName}", {firstName: child.firstName})}>
          {t("Opinions")}
        </Button>
      </div>
    </div>
  );

  return (
    <section className="p-4 lg:p-8 lg:pt-4">
      <div className="mb-5 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">{t("My children")}</h1>
          <p className="mt-1 text-sm text-preschoolMuted">{t("Add your child and the preschool will review the application.")}</p>
        </div>
        {status === "ready" && (
          <Button onClick={() => setIsAdding(true)} className="shrink-0">
            <FontAwesomeIcon icon={faPlus}/>
            {t("Add child")}
          </Button>
        )}
      </div>

      {status === "loading" && <div className={panelClass}><Spinner label={t("Loading your children...")}/></div>}
      {status === "failed" && (
        <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
          {t("Could not load your children. Please try again later.")}
        </p>
      )}
      {status === "ready" && children.length === 0 && (
        <p className={`${panelClass} text-preschoolMuted`}>{t("You have not added any children yet.")}</p>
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
          title={t("Report absence of {firstName}", {firstName: reportingChild.firstName})}
          note={t("The teacher will see it in the attendance list. You can withdraw it later.")}
          submitLabel={t("Report")}
          initial={{from: today(), to: today()}}
          min={today()}
          validate={(range) => validateReport(reportingChild, range)}
          onSubmit={(range) => reportAbsence(reportingChild, range)}
          onClose={() => setReportingChild(null)}
        />
      )}
      {withdrawal && (
        <AbsenceModal
          title={t("Withdraw absence of {firstName}", {firstName: withdrawal.child.firstName})}
          note={t("Choose the days when your child will come after all.")}
          submitLabel={t("Withdraw")}
          initial={withdrawal.range}
          min={withdrawal.range.from}
          max={withdrawal.range.to}
          validate={({from, to}) => from < withdrawal.range.from || to > withdrawal.range.to
            ? t("Choose days within {days}", {days: formatRange(withdrawal.range)}) : ""}
          onSubmit={(range) => withdrawAbsence(withdrawal.child, range)}
          onClose={() => setWithdrawal(null)}
        />
      )}
    </section>
  );
};

export default ChildrenPage;

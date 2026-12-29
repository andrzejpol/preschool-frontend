import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {toast} from "react-toastify";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faCheck, faCircleCheck, faXmark} from "@fortawesome/free-solid-svg-icons";
import {apiClient} from "@preschool/auth";
import {Avatar, inputClass, Spinner} from "@preschool/ui";
import {useUserRole} from "../../store/hooks.ts";
import {today} from "../../dates.ts";
import {t} from "../../translations.ts";

type Child = {
  id: number;
  firstName: string;
  lastName: string;
  // null: tego dnia nikt jeszcze nie zaznaczył dziecka.
  isPresent: boolean | null;
  // Rodzic uprzedził, że dziecka nie będzie. Obecność i tak zaznacza nauczyciel.
  absenceReported: boolean;
};

type AttendanceGroup = {
  id: number;
  name: string;
  children: Child[];
};

// Jak długo przy dziecku widać "Saved".
const savedNoticeTime = 3000;

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const options = [
  {value: true, label: t("Present"), icon: faCheck, activeClass: "bg-preschoolDeep text-white"},
  {value: false, label: t("Absent"), icon: faXmark, activeClass: "bg-preschoolDangerTint text-preschoolDanger ring-1 ring-inset ring-preschoolDanger"},
];

const summary = (children: Child[]) => {
  const present = children.filter((child) => child.isPresent).length;
  const unmarked = children.filter((child) => child.isPresent === null).length;
  const text = t("{present} of {total} present", {present, total: children.length});
  return unmarked ? `${text}, ${t("{unmarked} not marked", {unmarked})}` : text;
};

const AttendancePage = () => {
  const isAdmin = useUserRole() === "Admin";
  const [date, setDate] = useState(today);
  // Wynik pamięta swój dzień, więc spóźniona odpowiedź nie podmieni innej daty.
  const [loaded, setLoaded] = useState<{ date: string; groups: AttendanceGroup[] } | null>(null);
  const [failedDate, setFailedDate] = useState("");
  const [savingIds, setSavingIds] = useState<number[]>([]);
  // Świeżo zapisane wpisy. Pamiętają dzień, żeby "Saved" nie przeszło na inną datę.
  const [saved, setSaved] = useState<{ childId: number; date: string; name: string }[]>([]);

  useEffect(() => {
    let isCurrent = true;
    apiClient.get<AttendanceGroup[]>(`/attendance/${date}`)
      .then(({data}) => {
        if (!isCurrent) return;
        setLoaded({date, groups: data});
        setFailedDate("");
      })
      .catch(() => {
        if (isCurrent) setFailedDate(date);
      });
    return () => {
      isCurrent = false;
    };
  }, [date]);

  const groups = loaded?.date === date ? loaded.groups : null;
  const hasFailed = !groups && failedDate === date;

  const mark = async (child: Child, isPresent: boolean) => {
    const notice = {childId: child.id, date, name: `${child.firstName} ${child.lastName}`};

    setSavingIds((current) => [...current, child.id]);
    setSaved((current) => current.filter((item) => item.childId !== child.id));
    try {
      await apiClient.put(`/attendance/${date}`, [{childId: child.id, isPresent}]);
      // Dziecko może być w kilku grupach, a obecność ma jedną.
      setLoaded((current) => current?.date !== date ? current : {
        date,
        groups: current.groups.map((group) => ({
          ...group,
          children: group.children.map((item) => item.id === child.id ? {...item, isPresent} : item),
        })),
      });
      setSaved((current) => [...current, notice]);
      setTimeout(() => setSaved((current) => current.filter((item) => item !== notice)), savedNoticeTime);
    } catch {
      toast.error(t("Could not save the attendance of {name}.", {name: notice.name}));
    } finally {
      setSavingIds((current) => current.filter((id) => id !== child.id));
    }
  };

  const savedToday = saved.filter((item) => item.date === date);

  const renderChild = (child: Child) => {
    const name = `${child.firstName} ${child.lastName}`;

    return (
      <li key={child.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <Avatar name={name}/>
          <div>
            <p className="font-bold">{name}</p>
            {child.absenceReported && <p className="text-sm font-semibold text-preschoolDanger">{t("Parent reported absence")}</p>}
          </div>
          {savedToday.some((item) => item.childId === child.id) && (
            <span aria-hidden="true" className="ml-auto flex shrink-0 items-center gap-1.5 text-sm font-bold text-preschoolDeep">
              <FontAwesomeIcon icon={faCircleCheck}/>
              {t("Saved")}
            </span>
          )}
        </div>
        <div role="group" aria-label={t("Attendance of {name}", {name})} className="flex shrink-0 gap-2">
          {options.map(({value, label, icon, activeClass}) => (
            <button key={label} type="button" aria-pressed={child.isPresent === value}
                    disabled={savingIds.includes(child.id)} onClick={() => mark(child, value)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-preschoolDeep sm:w-28 ${
                      child.isPresent === value
                        ? activeClass
                        : "text-preschoolMuted ring-1 ring-inset ring-preschoolLine hover:bg-preschoolMist"
                    }`}>
              <FontAwesomeIcon icon={icon}/>
              {label}
            </button>
          ))}
        </div>
      </li>
    );
  };

  return (
    <section className="max-w-4xl p-4 lg:p-8 lg:pt-4">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">{t("Attendance")}</h1>
          <p className="mt-1 text-sm text-preschoolMuted">{t("Changes are saved automatically.")}</p>
        </div>
        <label className="flex items-center gap-3 text-sm font-bold">
          {t("Day")}
          <input type="date" value={date} max={today()} className={`${inputClass} max-w-44`}
                 onChange={(e) => e.target.value && e.target.value <= today() && setDate(e.target.value)}/>
        </label>
      </div>

      {/* To samo dla czytników ekranu, raz, nawet gdy dziecko jest w kilku grupach. */}
      <p aria-live="polite" className="sr-only">{savedToday.map((item) => `${t("{name}: saved.", {name: item.name})} `)}</p>

      {!groups && !hasFailed && <div className={panelClass}><Spinner label={t("Loading attendance...")}/></div>}
      {hasFailed && (
        <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
          {t("Could not load the attendance. Please try again later.")}
        </p>
      )}
      {groups?.length === 0 && (
        <p className={`${panelClass} text-preschoolMuted`}>
          {isAdmin
            ? <>{t("There are no groups yet. Add the first one in")} <Link to="/dashboard/groups" className="font-bold text-preschoolDeep underline">{t("Groups")}</Link>.</>
            : t("You have no groups yet. Ask an admin to assign you one.")}
        </p>
      )}

      <div className="flex flex-col gap-6">
        {groups?.map((group) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`} className={panelClass}>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 id={`group-${group.id}`} className="text-lg font-extrabold">{group.name}</h2>
              {group.children.length > 0 && <p className="text-sm text-preschoolMuted">{summary(group.children)}</p>}
            </div>
            {group.children.length === 0
              ? <p className="text-sm text-preschoolMuted">{t("No children in this group yet.")}</p>
              : <ul className="divide-y divide-preschoolLine">{group.children.map(renderChild)}</ul>}
          </section>
        ))}
      </div>
    </section>
  );
};

export default AttendancePage;

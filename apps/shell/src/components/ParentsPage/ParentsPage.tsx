import {useEffect, useState} from "react";
import {apiClient} from "@preschool/auth";
import {type Child, formatAge} from "../../children.ts";
import PeopleList, {type LoadStatus, type Person} from "../PeopleList";
import StatusBadge from "../StatusBadge";
import {t} from "../../translations.ts";

type Parent = Person & {
  children: Child[];
};

const ParentsPage = () => {
  const [parents, setParents] = useState<Parent[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");

  useEffect(() => {
    apiClient.get<Parent[]>("/parents")
      .then(({data}) => {
        setParents(data);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, []);

  return (
    <PeopleList title={t("Parents")} role="Parent" people={parents} status={status}
                searchTexts={(parent) => parent.children.map((child) => `${child.firstName} ${child.lastName}`)}>
      {(parent) => parent.children.length === 0 ? (
        <p className="text-sm text-preschoolMuted">{t("No children yet")}</p>
      ) : (
        <ul aria-label={t("Children")} className="flex flex-col gap-2">
          {parent.children.map((child) => (
            <li key={child.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 rounded-xl bg-preschoolMist px-4 py-2.5">
              <span className="font-bold">{child.firstName} {child.lastName}</span>
              <span className="shrink-0 text-sm text-preschoolMuted">{formatAge(child.age)}</span>
              {child.status !== "Approved" && <div className="w-full"><StatusBadge status={child.status}/></div>}
            </li>
          ))}
        </ul>
      )}
    </PeopleList>
  );
};

export default ParentsPage;

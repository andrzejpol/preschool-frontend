import {useEffect, useState} from "react";
import {apiClient} from "@preschool/auth";
import PeopleList, {type LoadStatus, type Person} from "../PeopleList";

type Parent = Person & {
  children: { id: number; firstName: string; lastName: string; age: number }[];
};

const formatAge = (age: number) => age === 1 ? "1 year old" : `${age} years old`;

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
    <PeopleList title="Parents" role="Parent" people={parents} status={status}
                searchTexts={(parent) => parent.children.map((child) => `${child.firstName} ${child.lastName}`)}>
      {(parent) => parent.children.length === 0 ? (
        <p className="text-sm text-preschoolMuted">No children yet</p>
      ) : (
        <ul aria-label="Children" className="flex flex-col gap-2">
          {parent.children.map((child) => (
            <li key={child.id} className="flex items-baseline justify-between gap-4 rounded-xl bg-preschoolMist px-4 py-2.5">
              <span className="font-bold">{child.firstName} {child.lastName}</span>
              <span className="shrink-0 text-sm text-preschoolMuted">{formatAge(child.age)}</span>
            </li>
          ))}
        </ul>
      )}
    </PeopleList>
  );
};

export default ParentsPage;

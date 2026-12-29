import {type ReactNode, useState} from "react";
import {Link} from "react-router-dom";
import type {UserRole} from "@preschool/auth";
import {Avatar, Spinner, TableSearch} from "@preschool/ui";
import {t} from "../../translations.ts";

export type Person = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

export type LoadStatus = "loading" | "ready" | "failed";

type PeopleListProps<T extends Person> = {
  title: string;
  role: UserRole;
  people: T[];
  status: LoadStatus;
  // Dodatkowe teksty, po których można znaleźć osobę, np. nazwy jej grup.
  searchTexts: (person: T) => string[];
  children: (person: T) => ReactNode;
};

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

// Wspólny układ dla kont z daną rolą: karta osoby, a w niej to, co wyróżnia tę rolę.
const PeopleList = <T extends Person>({title, role, people, status, searchTexts, children}: PeopleListProps<T>) => {
  const [searchQuery, setSearchQuery] = useState("");
  const query = searchQuery.trim().toLowerCase();
  const label = title.toLowerCase();

  const filteredPeople = people.filter((person) =>
    [`${person.firstName} ${person.lastName}`, person.email, ...searchTexts(person)]
      .some((text) => text.toLowerCase().includes(query))
  );

  return (
    <section className="p-4 lg:p-8 lg:pt-4">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="mt-1 text-sm text-preschoolMuted">
            {t("Someone missing? Give them the {role} role in", {role: t(role)})}{" "}
            <Link to="/dashboard/users" className="font-bold text-preschoolDeep underline">{t("Users")}</Link>.
          </p>
        </div>
        {people.length > 0 && <TableSearch onSearch={setSearchQuery}/>}
      </div>

      {status === "loading" && <div className={panelClass}><Spinner label={t("Loading {label}...", {label})}/></div>}
      {status === "failed" && (
        <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
          {t("Could not load the {label}. Please try again later.", {label})}
        </p>
      )}
      {status === "ready" && filteredPeople.length === 0 && (
        <p className={`${panelClass} text-preschoolMuted`}>
          {people.length === 0 ? t("No one has the {role} role yet.", {role: t(role)}) : t("Nothing matches your search.")}
        </p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {filteredPeople.map((person) => (
          <li key={person.id} className={`${panelClass} flex flex-col`}>
            <div className="mb-5 flex items-center gap-4">
              <Avatar name={`${person.firstName} ${person.lastName}`} className="h-14 w-14 text-lg"/>
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold leading-snug">{person.firstName} {person.lastName}</h2>
                <p className="break-all text-sm text-preschoolMuted">{person.email}</p>
              </div>
            </div>
            {children(person)}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default PeopleList;

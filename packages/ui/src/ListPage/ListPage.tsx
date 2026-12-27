import type {ReactNode} from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faPlus} from "@fortawesome/free-solid-svg-icons";
import Button from "../Button/Button.tsx";
import Pagination from "../Pagination";
import TableSearch from "../TableSearch";

type ListPageProps = {
  title: string;
  addLabel?: string;
  onAdd?: () => void;
  onSearch?: (query: string) => void;
  paginated?: boolean;
  children: ReactNode;
};

// Wspólny układ stron z listą: tytuł, wyszukiwarka, dodawanie, tabela, stronicowanie.
const ListPage = ({title, addLabel, onAdd, onSearch, paginated = true, children}: ListPageProps) => (
  <section className="p-4 text-preschoolInk lg:p-8 lg:pt-4">
    <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <div className="flex items-center gap-3">
        <TableSearch onSearch={onSearch}/>
        {addLabel && (
          <Button onClick={onAdd} className="shrink-0">
            <FontAwesomeIcon icon={faPlus}/>
            {addLabel}
          </Button>
        )}
      </div>
    </div>
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-preschoolLine">
      {children}
      {paginated && <Pagination/>}
    </div>
  </section>
);

export default ListPage;

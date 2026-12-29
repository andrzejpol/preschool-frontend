import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faMagnifyingGlass} from "@fortawesome/free-solid-svg-icons";
import {type ChangeEvent, useState} from "react";
import {t} from "../translations.ts";

const TableSearch = ({onSearch}: { onSearch: (query: string) => void }) => {
  const [inputValue, setInputValue] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setInputValue(query);
    onSearch(query);
  };

  return (
    <div
      className="flex min-w-0 flex-1 items-center gap-2.5 rounded-xl bg-white px-3.5 text-sm text-preschoolMuted ring-1 ring-inset ring-preschoolLine focus-within:ring-2 focus-within:ring-preschoolDeep md:w-64 md:flex-none">
      <FontAwesomeIcon icon={faMagnifyingGlass}/>
      <input type="text" value={inputValue} onChange={handleChange} placeholder={t("Search...")} aria-label={t("Search the list")}
             className="w-full min-w-0 bg-transparent py-2.5 text-preschoolInk outline-none placeholder:text-preschoolMuted"/>
    </div>
  )
};

export default TableSearch;

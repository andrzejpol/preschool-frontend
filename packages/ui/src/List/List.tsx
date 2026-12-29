import type {ReactNode} from "react";
import {t} from "../translations.ts";

// Klasy dla wierszy, które każda strona renderuje sama w `renderRow`.
export const rowClass = "border-t border-preschoolLine text-sm hover:bg-preschoolMist";
export const cellClass = "px-5 py-3.5 align-middle";
export const actionClass = "flex h-9 w-9 items-center justify-center rounded-xl text-preschoolDeep hover:bg-preschoolTint focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep";
export const dangerActionClass = "flex h-9 w-9 items-center justify-center rounded-xl text-preschoolMuted hover:bg-preschoolDangerTint hover:text-preschoolDanger focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDanger";

type ListProps<T> = {
  columns: { header: string; accessor: string; className?: string }[];
  renderRow: (item: T) => ReactNode;
  data: T[];
};

const List = <T, >({columns, renderRow, data}: ListProps<T>) => {

  const noData = data?.length == 0;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
        <tr className="text-left text-xs text-preschoolMuted">
          {columns.map(col => (
            <th key={col.accessor} className={`px-5 py-3.5 font-bold ${col.className ?? ""}`}>{col.header}</th>
          ))}
        </tr>
        </thead>
        <tbody>
        {noData ? (
          <tr className="border-t border-preschoolLine">
            <td colSpan={columns.length} className="px-5 py-20 text-center text-preschoolMuted">{t("There is no data")}</td>
          </tr>
        ) : data.map((item) => renderRow(item))}
        </tbody>
      </table>
    </div>
  )
};

export default List;

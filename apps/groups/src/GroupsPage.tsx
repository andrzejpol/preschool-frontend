import {
  Avatar,
  cellClass,
  dangerActionClass,
  List,
  ListPage,
  rowClass,
  Spinner,
} from "@preschool/ui";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faTrash} from "@fortawesome/free-solid-svg-icons";
import type {UserData} from "@preschool/auth";
import {useEffect, useState} from "react";
import AddGroupModal from "./AddGroupModal.tsx";
import {fetchGroupsAsync, type Group, removeGroupAsync} from "./groupsSlice.ts";
import {useAppDispatch, useAppSelector} from "./store.ts";
import {t} from "./translations.ts";

const columns = [
  {
    header: t("Group Name"),
    accessor: "name"
  },
  {
    header: t("Supervisor"),
    accessor: "supervisor",
    className: "hidden md:table-cell"
  },
  {
    header: t("Actions"),
    accessor: "actions",
  },
];

const GroupsPage = ({role}: { role: UserData["userRole"] }) => {
  const dispatch = useAppDispatch();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const {groups, listStatus} = useAppSelector((state) => state.groups);

  useEffect(() => {
    dispatch(fetchGroupsAsync());
  }, [dispatch]);

  const renderRow = (item: Group) => (
    <tr key={item.id} className={rowClass}>
      <td className={cellClass}>
        <div className="flex items-center gap-3">
          <Avatar name={item.name}/>
          <h3 className="font-bold">{item.name}</h3>
        </div>
      </td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.supervisor}</td>
      <td className={cellClass}>
        <div className="flex items-center gap-1">
          {role === "Admin" && (
            <button type="button" aria-label={t("Delete")} title={t("Delete")} className={dangerActionClass}
                    onClick={() => dispatch(removeGroupAsync(item.id))}>
              <FontAwesomeIcon icon={faTrash}/>
            </button>
          )}
        </div>
      </td>
    </tr>
  )

  return (
    <>
      <ListPage title={t("All Groups")} addLabel={t("Add group")} onAdd={() => setIsAddModalOpen(true)}>
        {listStatus === "loading" && <Spinner label={t("Loading groups...")}/>}
        {listStatus === "failed" && (
          <p role="alert" className="p-5 text-sm font-semibold text-preschoolDanger">
            {t("Could not load the groups. Please try again later.")}
          </p>
        )}
        {listStatus === "ready" && <List columns={columns} renderRow={renderRow} data={groups}/>}
      </ListPage>
      {isAddModalOpen && <AddGroupModal onClose={() => setIsAddModalOpen(false)}/>}
    </>
  );
};

export default GroupsPage;

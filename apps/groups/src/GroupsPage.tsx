import {
  actionClass,
  Avatar,
  cellClass,
  dangerActionClass,
  List,
  ListPage,
  rowClass,
  Spinner,
} from "@preschool/ui";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faEye, faTrash} from "@fortawesome/free-solid-svg-icons";
import type {UserData} from "@preschool/auth";
import {Link} from "react-router-dom";
import {useEffect, useState} from "react";
import AddGroupModal from "./AddGroupModal.tsx";
import {fetchGroupsAsync, type Group, removeGroupAsync} from "./groupsSlice.ts";
import {useAppDispatch, useAppSelector} from "./store.ts";

const columns = [
  {
    header: "Group Name",
    accessor: "name"
  },
  {
    header: "Supervisor",
    accessor: "supervisor",
    className: "hidden md:table-cell"
  },
  {
    header: "Actions",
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
          <Link to={`/dashboard/classes/${item.id}`} aria-label="View details" title="View details" className={actionClass}>
            <FontAwesomeIcon icon={faEye}/>
          </Link>
          {role === "Admin" && (
            <button type="button" aria-label="Delete" title="Delete" className={dangerActionClass}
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
      <ListPage title="All Groups" addLabel="Add group" onAdd={() => setIsAddModalOpen(true)}>
        {listStatus === "loading" && <Spinner label="Loading groups..."/>}
        {listStatus === "failed" && (
          <p role="alert" className="p-5 text-sm font-semibold text-preschoolDanger">
            Could not load the groups. Please try again later.
          </p>
        )}
        {listStatus === "ready" && <List columns={columns} renderRow={renderRow} data={groups}/>}
      </ListPage>
      {isAddModalOpen && <AddGroupModal onClose={() => setIsAddModalOpen(false)}/>}
    </>
  );
};

export default GroupsPage;

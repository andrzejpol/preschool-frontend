import {List, Pagination, TableSearch} from "@preschool/ui";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faBinoculars, faPlus, faTrash} from "@fortawesome/free-solid-svg-icons";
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

const GroupsPage = ({role}: { role: string }) => {
  const dispatch = useAppDispatch();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const groups = useAppSelector((state) => state.groups.groups);

  useEffect(() => {
    dispatch(fetchGroupsAsync());
  }, [dispatch]);

  const renderRow = (item: Group) => (
    <tr key={item.id} className="border-b border-gray-200 even:bg-slate-100 text-sm hover:bg-preschoolPrimaryLight">
      <td className="flex items-center gap-4 p-4">
        <div className="flex flex-col">
          <h3 className="font-semibold">{item.name}</h3>
        </div>
      </td>
      <td className="hidden md:table-cell">{item.supervisor}</td>
      <td className="">
        <div className="flex items-center gap-2">
          <Link to={`/dashboard/classes/${item.id}`}>
            <button className="w-7 h-7 flex items-center justify-center rounded-full bg-preschoolPrimary">
              <FontAwesomeIcon icon={faBinoculars} className="flex items-center justify-center"/>
            </button>
          </Link>
          {role === "admin" && (
            <button onClick={() => dispatch(removeGroupAsync(item.id))}
                    className="w-7 h-7 flex items-center justify-center rounded-full bg-preschoolPrimary">
              <FontAwesomeIcon icon={faTrash} className="flex items-center justify-center"/>
            </button>
          )}
        </div>
      </td>
    </tr>
  )

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      <div className="flex items-center justify-between">
        <h1 className=" hidden md:block text-lg font-semibold">All Groups</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch onSearch={() => {}}/>
          <div className="flex items-center gap-4 self-end">
            <button onClick={() => setIsAddModalOpen(true)} aria-label="Add group"
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-preschoolSecondary">
              <FontAwesomeIcon icon={faPlus} className="flex items-center justify-center"/>
            </button>
          </div>
        </div>
      </div>
      <List columns={columns} renderRow={renderRow} data={groups}/>
      <Pagination/>
      {isAddModalOpen && <AddGroupModal onClose={() => setIsAddModalOpen(false)}/>}
    </div>
  )
};

export default GroupsPage;
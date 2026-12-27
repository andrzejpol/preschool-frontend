import {
  actionClass,
  cellClass,
  dangerActionClass,
  List,
  ListPage,
  rowClass,
} from "@preschool/ui";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faEye, faTrash} from "@fortawesome/free-solid-svg-icons";
import {eventsData} from "../../data.ts";
import {Link} from "react-router-dom";
import type {SchoolEvent} from "../../slices/eventsSlice.ts";
import {closeModal, openModal} from "../../slices/modalsSlice.ts";
import {useAppDispatch, useAppSelector, useUserRole} from "../../store/hooks.ts";
import AddEventModal from "../AddEventModal";

const columns = [
  {
    header: "Title",
    accessor: "title"
  },
  {
    header: "Class",
    accessor: "class",
  },
  {
    header: "Date",
    accessor: "date",
    className: "hidden md:table-cell"
  },
  {
    header: "Start time",
    accessor: "startTime",
    className: "hidden md:table-cell"
  },
  {
    header: "End time",
    accessor: "endTime",
    className: "hidden md:table-cell"
  },
  {
    header: "Actions",
    accessor: "actions",
  },
];
const EventsPage = () => {
  const role = useUserRole();
  const dispatch = useAppDispatch();
  const isAddEventModalOpen = useAppSelector((state) => state.modals.addEventModal.isOpen);

  const renderRow = (item: SchoolEvent) => (
    <tr key={item.id} className={rowClass}>
      <td className={`${cellClass} font-bold`}>{item.title}</td>
      <td className={cellClass}>{item.class}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.date}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.startTime}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.endTime}</td>
      <td className={cellClass}>
        <div className="flex items-center gap-1">
          <Link to={`/dashboard/events/${item.id}`} aria-label="View details" title="View details" className={actionClass}>
            <FontAwesomeIcon icon={faEye}/>
          </Link>
          {role === "Admin" && (
            <button type="button" aria-label="Delete" title="Delete" className={dangerActionClass}>
              <FontAwesomeIcon icon={faTrash}/>
            </button>
          )}
        </div>
      </td>
    </tr>
  )

  return (
    <>
      <ListPage title="All Events" addLabel="Add event"
              onAdd={() => dispatch(openModal({modalName: 'addEventModal'}))}>
        <List columns={columns} renderRow={renderRow} data={eventsData}/>
      </ListPage>
      {isAddEventModalOpen && <AddEventModal onClose={() => dispatch(closeModal({modalName: 'addEventModal'}))}/>}
    </>
  );
};

export default EventsPage;

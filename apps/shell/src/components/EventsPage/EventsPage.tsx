import {
  cellClass,
  List,
  ListPage,
  rowClass,
} from "@preschool/ui";
import {eventsData} from "../../data.ts";
import type {SchoolEvent} from "../../slices/eventsSlice.ts";
import {closeModal, openModal} from "../../slices/modalsSlice.ts";
import {useAppDispatch, useAppSelector} from "../../store/hooks.ts";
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
];
const EventsPage = () => {
  const dispatch = useAppDispatch();
  const isAddEventModalOpen = useAppSelector((state) => state.modals.addEventModal.isOpen);

  const renderRow = (item: SchoolEvent) => (
    <tr key={item.id} className={rowClass}>
      <td className={`${cellClass} font-bold`}>{item.title}</td>
      <td className={cellClass}>{item.class}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.date}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.startTime}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.endTime}</td>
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

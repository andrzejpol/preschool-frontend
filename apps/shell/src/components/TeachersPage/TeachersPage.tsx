import {
  actionClass,
  Avatar,
  cellClass,
  ConfirmationPopup,
  dangerActionClass,
  List,
  ListPage,
  rowClass,
} from "@preschool/ui";
import {faEye, faTrash} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {Link} from "react-router-dom";
import {role} from "../../data.ts";
import AddTeacherModal from "../AddTeacherModal";
import {useMemo, useState} from "react";
import debounce from "lodash.debounce";
import {useDispatch, useSelector} from "react-redux";
import {removeTeacher} from "../../slices/allTeachersSlice.ts";
import {closeModal, openModal} from "../../slices/modalsSlice.ts";

type TeacherType = {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  photo: string;
  phone: string;
  subjects: string[];
  classes: string[];
  address: string;
}

const columns = [
  {
    header: "Info",
    accessor: "info"
  },
  {
    header: "Subjects",
    accessor: "subjects",
    className: "hidden md:table-cell"
  },
  {
    header: "Classes",
    accessor: "classes",
    className: "hidden md:table-cell"
  },
  {
    header: "Phone",
    accessor: "phone",
    className: "hidden lg:table-cell"
  },
  {
    header: "Address",
    accessor: "address",
    className: "hidden lg:table-cell"
  },
  {
    header: "Actions",
    accessor: "actions",
  },
];

const TeachersPage = () => {
  const [userToRemove, setUserToRemove] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isConfirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const teachers = useSelector((state) => state.allTeachers.teachers);
  const isAddTeacherModalOpen = useSelector((state) => state.modals.addTeacherModal.isOpen);
  const dispatch = useDispatch();

  const filteredData = teachers.filter((teacherData) =>
    teacherData.firstName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const debouncedSearch = useMemo(
    () =>
      debounce((query: string) => {
        setSearchQuery(query);
      }, 300),
    []
  );

  const handleConfirm = () => {
    dispatch(removeTeacher(userToRemove));
    setConfirmationModalOpen(false);
  };

  const renderRow = (item: TeacherType) => (
    <tr key={item.id} className={rowClass}>
      <td className={cellClass}>
        <div className="flex items-center gap-3">
          <Avatar name={`${item.firstName} ${item.lastName}`} photo={item.photo}/>
          <div>
            <h3 className="font-bold">{`${item.firstName} ${item.lastName}`}</h3>
            <p className="text-xs text-preschoolMuted">{item?.email}</p>
          </div>
        </div>
      </td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.subjects.join(", ")}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.classes.join(", ")}</td>
      <td className={`${cellClass} hidden lg:table-cell`}>{item.phone}</td>
      <td className={`${cellClass} hidden lg:table-cell`}>{item.address}</td>
      <td className={cellClass}>
        <div className="flex items-center gap-1">
          <Link to={`/dashboard/teachers/${item.id}`} aria-label="View details" title="View details" className={actionClass}>
            <FontAwesomeIcon icon={faEye}/>
          </Link>
          {role === "admin" && (
            <button type="button" aria-label="Delete" title="Delete" className={dangerActionClass}
                    onClick={() => {
                      setConfirmationModalOpen(true);
                      setUserToRemove(item.id);
                    }}>
              <FontAwesomeIcon icon={faTrash}/>
            </button>
          )}
        </div>
      </td>
    </tr>
  )

  return (
    <>
      <ListPage title="All Teachers" addLabel="Add teacher" onSearch={debouncedSearch}
              onAdd={() => dispatch(openModal({modalName: 'addTeacherModal'}))}>
        <List columns={columns} renderRow={renderRow} data={filteredData}/>
      </ListPage>
      {isAddTeacherModalOpen && <AddTeacherModal onClose={() => dispatch(closeModal({modalName: 'addTeacherModal'}))}/>}
      {isConfirmationModalOpen && (
        <ConfirmationPopup
          action="usunąć"
          onConfirm={handleConfirm}
          onClose={() => setConfirmationModalOpen(false)}
        />
      )}
    </>
  );
};

export default TeachersPage;

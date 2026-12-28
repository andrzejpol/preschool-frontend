import {
  actionClass,
  Avatar,
  cellClass,
  List,
  ListPage,
  rowClass,
} from "@preschool/ui";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faEye} from "@fortawesome/free-solid-svg-icons";
import {studentsData} from "../../data.ts";
import {Link} from "react-router-dom";
import type {Student} from "../../slices/allStudentsSlice.ts";

const columns = [
  {
    header: "Info",
    accessor: "info"
  },
  {
    header: "Student ID",
    accessor: "studentId",
    className: "hidden md:table-cell"
  },
  {
    header: "Parents",
    accessor: "parents",
    className: "hidden md:table-cell"
  },
  {
    header: "Parent Phone",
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
const StudentsPage = () => {
  const renderRow = (item: Student) => (
    <tr key={item.id} className={rowClass}>
      <td className={cellClass}>
        <div className="flex items-center gap-3">
          <Avatar name={item.name} photo={item.photo}/>
          <div>
            <h3 className="font-bold">{item.name}</h3>
            <p className="text-xs text-preschoolMuted">{item.class}</p>
          </div>
        </div>
      </td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.studentId}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.parents.join(", ")}</td>
      <td className={`${cellClass} hidden lg:table-cell`}>{item.phone}</td>
      <td className={`${cellClass} hidden lg:table-cell`}>{item.address}</td>
      <td className={cellClass}>
        <Link to={`/dashboard/students/${item.id}`} aria-label="View details" title="View details" className={actionClass}>
          <FontAwesomeIcon icon={faEye}/>
        </Link>
      </td>
    </tr>
  )

  return (
    <ListPage title="All Students">
      <List columns={columns} renderRow={renderRow} data={studentsData}/>
    </ListPage>
  );
};

export default StudentsPage;

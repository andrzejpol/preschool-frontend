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
import {parentsData} from "../../data.ts";
import {Link} from "react-router-dom";
import type {Parent} from "../../slices/allParentsSlice.ts";

const columns = [
  {
    header: "Info",
    accessor: "info"
  },
  {
    header: "Student Names",
    accessor: "students",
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
const ParentsPage = () => {
  const renderRow = (item: Parent) => (
    <tr key={item.id} className={rowClass}>
      <td className={cellClass}>
        <div className="flex items-center gap-3">
          <Avatar name={item.name}/>
          <div>
            <h3 className="font-bold">{item.name}</h3>
            <p className="text-xs text-preschoolMuted">{item?.email}</p>
          </div>
        </div>
      </td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.students.join(", ")}</td>
      <td className={`${cellClass} hidden lg:table-cell`}>{item.phone}</td>
      <td className={`${cellClass} hidden lg:table-cell`}>{item.address}</td>
      <td className={cellClass}>
        <Link to={`/dashboard/parents/${item.id}`} aria-label="View details" title="View details" className={actionClass}>
          <FontAwesomeIcon icon={faEye}/>
        </Link>
      </td>
    </tr>
  )

  return (
    <ListPage title="All Parents">
      <List columns={columns} renderRow={renderRow} data={parentsData}/>
    </ListPage>
  );
};

export default ParentsPage;

import Calendar from "react-calendar";
import {useState} from "react";
import {Avatar, Button, cellClass, List, rowClass} from "@preschool/ui";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faCheck, faXmark} from "@fortawesome/free-solid-svg-icons";

type Child = {
  id: number;
  name: string;
  studentId: string;
  class: string;
  isPresent: boolean;
};

const columns = [
  {
    header: "Name",
    accessor: "name"
  },
  {
    header: "Student ID",
    accessor: "studentId",
    className: "hidden md:table-cell"
  },
  {
    header: "Actions",
    accessor: "actions",
  },
];

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

const AttendancePage = () => {
  const [value, setValue] = useState<Value>(new Date());

  const [children, setChildren] = useState<Child[]>([
    {id: 1, studentId: "123", name: 'John Doe', class: "Older", isPresent: false},
    {id: 2, studentId: "1233", name: 'Jane Smith', class: "Younger", isPresent: false},
    {id: 3, studentId: "1234", name: 'Sam Green', class: "Older", isPresent: false},
  ]);

  const toggleAttendance = (id: number) => {
    setChildren(prevChildren =>
      prevChildren.map(child =>
        child.id === id ? {...child, isPresent: !child.isPresent} : child
      )
    );
  };

  const renderRow = (item: Child) => (
    <tr key={item.id} className={rowClass}>
      <td className={cellClass}>
        <div className="flex items-center gap-3">
          <Avatar name={item.name}/>
          <div>
            <h3 className="font-bold">{item.name}</h3>
            <p className="text-xs text-preschoolMuted">{item.class}</p>
          </div>
        </div>
      </td>
      <td className={`${cellClass} hidden md:table-cell`}>{item.studentId}</td>
      <td className={cellClass}>
        <button type="button" onClick={() => toggleAttendance(item.id)}
                className={`flex w-28 items-center justify-center gap-2 rounded-xl px-3 py-2 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-preschoolDeep ${
                  item.isPresent
                    ? "bg-preschoolDeep text-white"
                    : "text-preschoolMuted ring-1 ring-inset ring-preschoolLine hover:bg-preschoolMist"
                }`}>
          <FontAwesomeIcon icon={item.isPresent ? faCheck : faXmark}/>
          {item.isPresent ? "Present" : "Absent"}
        </button>
      </td>
    </tr>
  );

  return (
    <section className="p-4 lg:p-8 lg:pt-4">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Attendance {value instanceof Date && value.toLocaleDateString()}</h1>
        <Button className="shrink-0">Save it</Button>
      </div>
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="order-2 w-full overflow-hidden rounded-2xl bg-white ring-1 ring-preschoolLine lg:order-1 lg:flex-1">
          <List columns={columns} renderRow={renderRow} data={children}/>
        </div>
        <div className="order-1 w-full rounded-2xl bg-white p-5 ring-1 ring-preschoolLine lg:order-2 lg:w-80">
          <Calendar onChange={setValue} value={value} locale="en"/>
        </div>
      </div>
    </section>
  );
};

export default AttendancePage;

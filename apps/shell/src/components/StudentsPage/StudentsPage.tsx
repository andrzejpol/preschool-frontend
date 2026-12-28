import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {toast} from "react-toastify";
import {apiClient} from "@preschool/auth";
import {Avatar, Button, cellClass, List, ListPage, rowClass, Spinner} from "@preschool/ui";
import {type EnrollmentStatus, formatAge, type Student} from "../../children.ts";
import {useUserRole} from "../../store/hooks.ts";
import GroupChips from "../GroupChips";
import GroupsModal, {type Group} from "../GroupsModal";
import type {LoadStatus} from "../PeopleList";

const columns = [
  {header: "Child", accessor: "child"},
  {header: "Age", accessor: "age", className: "hidden sm:table-cell"},
  {header: "Parent", accessor: "parent", className: "hidden md:table-cell"},
  {header: "Groups", accessor: "groups"},
];

const fullName = ({firstName, lastName}: { firstName: string; lastName: string }) => `${firstName} ${lastName}`;

const StudentsPage = () => {
  const isAdmin = useUserRole() === "Admin";
  const [students, setStudents] = useState<Student[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [editedStudent, setEditedStudent] = useState<Student | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Lista wszystkich grup jest potrzebna tylko do przypisywania, a to robi admin.
    Promise.all([
      apiClient.get<Student[]>("/students"),
      isAdmin ? apiClient.get<Group[]>("/groups") : null,
    ])
      .then(([studentsResponse, groupsResponse]) => {
        setStudents(studentsResponse.data);
        setGroups(groupsResponse?.data ?? []);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, [isAdmin]);

  const decide = async (student: Student, decision: EnrollmentStatus) => {
    setSavingId(student.studentId);
    try {
      await apiClient.put(`/students/${student.studentId}/status`, {status: decision});
      setStudents((current) => current.map((item) =>
        item.studentId === student.studentId ? {...item, status: decision} : item));
      toast.success(`${fullName(student)} ${decision === "Approved" ? "has been accepted" : "has not been accepted"}.`);
    } catch {
      toast.error(`Could not save the decision about ${fullName(student)}.`);
    } finally {
      setSavingId(null);
    }
  };

  const saveGroups = async (student: Student, groupIds: number[]) => {
    try {
      await apiClient.put(`/students/${student.studentId}/groups`, {groupIds});
      const newGroups = groups.filter((group) => groupIds.includes(group.id));
      setStudents((current) => current.map((item) =>
        item.studentId === student.studentId ? {...item, groups: newGroups} : item));
      setEditedStudent(null);
      toast.success(`Groups of ${fullName(student)} saved.`);
    } catch {
      toast.error(`Could not save the groups of ${fullName(student)}.`);
    }
  };

  const withStatus = (wanted: EnrollmentStatus) => students.filter((student) => student.status === wanted);
  const pending = withStatus("Pending");
  const rejected = withStatus("Rejected");
  const query = searchQuery.trim().toLowerCase();
  const accepted = withStatus("Approved").filter((student) =>
    [fullName(student), fullName(student.parent), ...student.groups.map((group) => group.name)].some((text) => text.toLowerCase().includes(query)));

  const renderRow = (student: Student) => (
    <tr key={student.studentId} className={rowClass}>
      <td className={cellClass}>
        <div className="flex items-center gap-3">
          <Avatar name={fullName(student)}/>
          <Link to={`/dashboard/students/${student.studentId}`} className="font-bold underline-offset-4 hover:underline">
            {fullName(student)}
          </Link>
        </div>
      </td>
      <td className={`${cellClass} hidden sm:table-cell`}>{formatAge(student.age)}</td>
      <td className={`${cellClass} hidden md:table-cell`}>{fullName(student.parent)}</td>
      <td className={cellClass}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {(student.groups.length > 0 || !isAdmin) && <GroupChips groups={student.groups}/>}
          {isAdmin && (
            <button type="button" onClick={() => setEditedStudent(student)}
                    aria-label={`${student.groups.length ? "Edit" : "Assign"} groups of ${fullName(student)}`}
                    className="rounded-lg py-1.5 font-bold text-preschoolDeep underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
              {student.groups.length ? "Edit" : "Assign group"}
            </button>
          )}
        </div>
      </td>
    </tr>
  );

  const renderApplication = (student: Student) => (
    <li key={student.studentId} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-bold">{fullName(student)}</p>
        <p className="text-sm text-preschoolMuted">
          {formatAge(student.age)}, born {student.dateOfBirth}. Parent: {fullName(student.parent)}
        </p>
      </div>
      <div className="flex shrink-0 gap-3">
        {student.status === "Pending" && (
          <Button variant="secondary" disabled={savingId === student.studentId} aria-label={`Reject ${fullName(student)}`}
                  onClick={() => decide(student, "Rejected")}>Reject</Button>
        )}
        <Button disabled={savingId === student.studentId} aria-label={`Accept ${fullName(student)}`}
                onClick={() => decide(student, "Approved")}>Accept</Button>
      </div>
    </li>
  );

  return (
    <>
      {isAdmin && pending.length > 0 && (
        <section aria-labelledby="applications" className="px-4 pt-4 lg:px-8">
          <div className="rounded-3xl bg-white px-6 pb-2 pt-6 ring-1 ring-preschoolLine">
            <h2 id="applications" className="text-lg font-extrabold">Waiting for your decision ({pending.length})</h2>
            <ul className="divide-y divide-preschoolLine">{pending.map(renderApplication)}</ul>
          </div>
        </section>
      )}

      <ListPage title="Students" onSearch={setSearchQuery}>
        {status === "loading" && <Spinner label="Loading students..."/>}
        {status === "failed" && (
          <p role="alert" className="p-5 text-sm font-semibold text-preschoolDanger">
            Could not load the students. Please try again later.
          </p>
        )}
        {status === "ready" && <List columns={columns} renderRow={renderRow} data={accepted}/>}
      </ListPage>

      {isAdmin && rejected.length > 0 && (
        <details className="px-4 pb-8 text-sm lg:px-8">
          <summary className="cursor-pointer font-bold text-preschoolMuted">Not accepted ({rejected.length})</summary>
          <ul className="mt-3 divide-y divide-preschoolLine rounded-3xl bg-white px-6 ring-1 ring-preschoolLine">
            {rejected.map(renderApplication)}
          </ul>
        </details>
      )}
      {editedStudent && (
        <GroupsModal
          personName={fullName(editedStudent)}
          groups={groups}
          assignedIds={editedStudent.groups.map((group) => group.id)}
          onSave={(groupIds) => saveGroups(editedStudent, groupIds)}
          onClose={() => setEditedStudent(null)}
        />
      )}
    </>
  );
};

export default StudentsPage;

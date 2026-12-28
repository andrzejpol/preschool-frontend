import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {toast} from "react-toastify";
import {apiClient} from "@preschool/auth";
import {Avatar, Button, Spinner, TableSearch} from "@preschool/ui";
import TeacherGroupsModal, {type Group} from "./TeacherGroupsModal.tsx";

type Teacher = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  groups: Group[];
};

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const TeachersPage = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [editedTeacher, setEditedTeacher] = useState<Teacher | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    Promise.all([apiClient.get<Teacher[]>("/teachers"), apiClient.get<Group[]>("/groups")])
      .then(([teachersResponse, groupsResponse]) => {
        setTeachers(teachersResponse.data);
        setGroups(groupsResponse.data);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, []);

  const saveGroups = async (teacher: Teacher, groupIds: number[]) => {
    const name = `${teacher.firstName} ${teacher.lastName}`;

    try {
      await apiClient.put(`/teachers/${teacher.id}/groups`, {groupIds});
      const newGroups = groups.filter((group) => groupIds.includes(group.id));
      setTeachers((current) => current.map((item) => item.id === teacher.id ? {...item, groups: newGroups} : item));
      setEditedTeacher(null);
      toast.success(`Groups of ${name} saved.`);
    } catch {
      toast.error(`Could not save the groups of ${name}.`);
    }
  };

  // Szukamy też po grupie, żeby szybko sprawdzić, kto ją prowadzi.
  const filteredTeachers = teachers.filter(({firstName, lastName, email, groups: teacherGroups}) =>
    [`${firstName} ${lastName}`, email, ...teacherGroups.map((group) => group.name)]
      .some((text) => text.toLowerCase().includes(searchQuery.trim().toLowerCase()))
  );

  return (
    <section className="p-4 lg:p-8 lg:pt-4">
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Teachers</h1>
          <p className="mt-1 text-sm text-preschoolMuted">
            Someone missing? Give them the Teacher role in{" "}
            <Link to="/dashboard/users" className="font-bold text-preschoolDeep underline">Users</Link>.
          </p>
        </div>
        {teachers.length > 0 && <TableSearch onSearch={setSearchQuery}/>}
      </div>

      {status === "loading" && <div className={panelClass}><Spinner label="Loading teachers..."/></div>}
      {status === "failed" && (
        <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
          Could not load the teachers. Please try again later.
        </p>
      )}
      {status === "ready" && filteredTeachers.length === 0 && (
        <p className={`${panelClass} text-preschoolMuted`}>
          {teachers.length === 0 ? "No one has the Teacher role yet." : "No teacher or group matches your search."}
        </p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {filteredTeachers.map((teacher) => (
          <li key={teacher.id} className={`${panelClass} flex flex-col`}>
            <div className="flex items-center gap-4">
              <Avatar name={`${teacher.firstName} ${teacher.lastName}`} className="h-14 w-14 text-lg"/>
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold leading-snug">{teacher.firstName} {teacher.lastName}</h2>
                <p className="break-all text-sm text-preschoolMuted">{teacher.email}</p>
              </div>
            </div>
            <div className="mb-6 mt-5 flex-1">
              {teacher.groups.length === 0 ? (
                <p className="py-1.5 text-sm text-preschoolMuted">No groups yet</p>
              ) : (
                <ul aria-label="Groups" className="flex flex-wrap gap-2">
                  {teacher.groups.map((group) => (
                    <li key={group.id}
                        className="rounded-xl bg-preschoolSecondaryLight px-3 py-1.5 text-sm font-bold">{group.name}</li>
                  ))}
                </ul>
              )}
            </div>
            <Button variant="secondary" className="self-start" onClick={() => setEditedTeacher(teacher)}
                    aria-label={`${teacher.groups.length ? "Edit" : "Assign"} groups of ${teacher.firstName} ${teacher.lastName}`}>
              {teacher.groups.length ? "Edit groups" : "Assign groups"}
            </Button>
          </li>
        ))}
      </ul>

      {editedTeacher && (
        <TeacherGroupsModal
          teacherName={`${editedTeacher.firstName} ${editedTeacher.lastName}`}
          groups={groups}
          assignedIds={editedTeacher.groups.map((group) => group.id)}
          onSave={(groupIds) => saveGroups(editedTeacher, groupIds)}
          onClose={() => setEditedTeacher(null)}
        />
      )}
    </section>
  );
};

export default TeachersPage;

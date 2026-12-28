import {useEffect, useState} from "react";
import {toast} from "react-toastify";
import {apiClient} from "@preschool/auth";
import {Button} from "@preschool/ui";
import PeopleList, {type LoadStatus, type Person} from "../PeopleList";
import TeacherGroupsModal, {type Group} from "./TeacherGroupsModal.tsx";

type Teacher = Person & {
  groups: Group[];
};

const TeachersPage = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [editedTeacher, setEditedTeacher] = useState<Teacher | null>(null);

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

  return (
    <>
      <PeopleList title="Teachers" role="Teacher" people={teachers} status={status}
                  searchTexts={(teacher) => teacher.groups.map((group) => group.name)}>
        {(teacher) => (
          <>
            <div className="mb-6 flex-1">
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
          </>
        )}
      </PeopleList>
      {editedTeacher && (
        <TeacherGroupsModal
          teacherName={`${editedTeacher.firstName} ${editedTeacher.lastName}`}
          groups={groups}
          assignedIds={editedTeacher.groups.map((group) => group.id)}
          onSave={(groupIds) => saveGroups(editedTeacher, groupIds)}
          onClose={() => setEditedTeacher(null)}
        />
      )}
    </>
  );
};

export default TeachersPage;

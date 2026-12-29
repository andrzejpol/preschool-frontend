import {useEffect, useState} from "react";
import {toast} from "react-toastify";
import {apiClient} from "@preschool/auth";
import {Button} from "@preschool/ui";
import GroupChips from "../GroupChips";
import GroupsModal, {type Group} from "../GroupsModal";
import PeopleList, {type LoadStatus, type Person} from "../PeopleList";
import {t} from "../../translations.ts";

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
      toast.success(t("Groups of {name} saved.", {name}));
    } catch {
      toast.error(t("Could not save the groups of {name}.", {name}));
    }
  };

  return (
    <>
      <PeopleList title={t("Teachers")} role="Teacher" people={teachers} status={status}
                  searchTexts={(teacher) => teacher.groups.map((group) => group.name)}>
        {(teacher) => (
          <>
            <div className="mb-6 flex-1">
              <GroupChips groups={teacher.groups}/>
            </div>
            <Button variant="secondary" className="self-start" onClick={() => setEditedTeacher(teacher)}
                    aria-label={teacher.groups.length
                      ? t("Edit groups of {name}", {name: `${teacher.firstName} ${teacher.lastName}`})
                      : t("Assign groups of {name}", {name: `${teacher.firstName} ${teacher.lastName}`})}>
              {teacher.groups.length ? t("Edit groups") : t("Assign groups")}
            </Button>
          </>
        )}
      </PeopleList>
      {editedTeacher && (
        <GroupsModal
          personName={`${editedTeacher.firstName} ${editedTeacher.lastName}`}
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

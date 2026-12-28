import {type FormEvent, useState} from "react";
import {Link} from "react-router-dom";
import {Button, Modal} from "@preschool/ui";

export type Group = {
  id: number;
  name: string;
};

type TeacherGroupsModalProps = {
  teacherName: string;
  groups: Group[];
  assignedIds: number[];
  onSave: (groupIds: number[]) => Promise<void>;
  onClose: () => void;
};

const TeacherGroupsModal = ({teacherName, groups, assignedIds, onSave, onClose}: TeacherGroupsModalProps) => {
  const [selectedIds, setSelectedIds] = useState(assignedIds);
  const [isSaving, setIsSaving] = useState(false);

  const toggle = (id: number) =>
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    await onSave(selectedIds);
    setIsSaving(false);
  };

  return (
    <Modal title={`Groups of ${teacherName}`} onClose={onClose}>
      {groups.length === 0 ? (
        <p>
          There are no groups yet. Add the first one in{" "}
          <Link to="/dashboard/groups" className="font-bold text-preschoolDeep underline">Groups</Link>.
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            {groups.map((group) => (
              <label key={group.id}
                     className="flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 font-semibold ring-1 ring-inset ring-preschoolLine hover:bg-preschoolMist has-[:checked]:bg-preschoolTint has-[:checked]:ring-preschoolDeep">
                <input type="checkbox" checked={selectedIds.includes(group.id)} onChange={() => toggle(group.id)}
                       className="h-5 w-5 accent-preschoolDeep"/>
                {group.name}
              </label>
            ))}
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSaving}>Save groups</Button>
          </div>
        </form>
      )}
    </Modal>
  );
};

export default TeacherGroupsModal;

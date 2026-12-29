import {useEffect, useState} from "react";
import {isAxiosError} from "axios";
import {apiClient, type UserRole} from "@preschool/auth";
import {Button, Modal, Spinner} from "@preschool/ui";
import type {Child} from "../../children.ts";
import type {Group} from "../GroupsModal";
import {t} from "../../translations.ts";

export type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
};

const roles: { role: UserRole; description: string }[] = [
  {role: "Parent", description: t("Adds their own children and sees only them.")},
  {role: "Teacher", description: t("Opens the page of every accepted child and writes opinions.")},
  {role: "Admin", description: t("Sees everything, including health details of every child, and changes roles.")},
  {role: "Guest", description: t("Sees nothing until they get another role.")},
];

type RoleModalProps = {
  user: User;
  onSaved: (role: UserRole) => void;
  onClose: () => void;
};

const RoleModal = ({user, onSaved, onClose}: RoleModalProps) => {
  const hasDetails = user.role === "Parent" || user.role === "Teacher";
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(hasDetails ? "loading" : "ready");
  const [groups, setGroups] = useState<Group[]>([]);
  const [children, setChildren] = useState<Child[]>([]);
  const [chosen, setChosen] = useState<UserRole | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Dopiero to mówi, co dana osoba straci. Bez tych danych nie pozwalamy zmienić roli.
  useEffect(() => {
    if (!hasDetails) return;
    apiClient.get<{ id: number; groups?: Group[]; children?: Child[] }[]>(user.role === "Parent" ? "/parents" : "/teachers")
      .then(({data}) => {
        const person = data.find(({id}) => id === user.id);
        setGroups(person?.groups ?? []);
        setChildren(person?.children?.filter(({status}) => status !== "Rejected") ?? []);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, [hasDetails, user.id, user.role]);

  const save = async () => {
    if (!chosen) return;
    setError("");
    setIsSaving(true);
    try {
      await apiClient.put(`/users/${user.id}/role`, {role: chosen});
      onSaved(chosen);
    } catch (error) {
      setError(isAxiosError(error) && error.response?.status === 409
        ? t("This parent has children in the preschool, so the role cannot change.")
        : t("Could not change the role. Please try again later."));
      setIsSaving(false);
    }
  };

  const name = `${user.firstName} ${user.lastName}`;
  const isBlocked = children.length > 0;

  return (
    <Modal title={user.role === "Guest" ? t("Assign role to {name}", {name}) : t("Change role of {name}", {name})} onClose={onClose}>
      {status === "loading" && <Spinner label={t("Checking the account...")}/>}
      {status === "failed" && (
        <p role="alert" className="text-sm font-semibold text-preschoolDanger">
          {t("Could not check this account. Please close the window and try again.")}
        </p>
      )}
      {status === "ready" && isBlocked && (
        <>
          <p className="font-bold">{t("This role cannot be changed.")}</p>
          <p className="mt-2 text-preschoolMuted">
            {t("{firstName} is the parent of {children}. With another role nobody could report absences or update the child card.", {
              firstName: user.firstName, children: children.map((child) => `${child.firstName} ${child.lastName}`).join(", "),
            })}
          </p>
          <p className="mt-2 text-preschoolMuted">{t("If they also work here, they need a second account with another email.")}</p>
          <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={onClose}>{t("Close")}</Button></div>
        </>
      )}
      {status === "ready" && !isBlocked && (
        <>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-3 text-sm text-preschoolMuted">{t("Current role: {role}. Choose the new one:", {role: t(user.role)})}</legend>
            {roles.filter(({role}) => role !== user.role).map(({role, description}) => (
              <label key={role}
                     className="flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 ring-inset ring-preschoolLine hover:bg-preschoolMist has-[:checked]:bg-preschoolTint has-[:checked]:ring-preschoolDeep">
                <input type="radio" name="role" value={role} checked={chosen === role} onChange={() => setChosen(role)}
                       className="mt-1 h-4 w-4 shrink-0 accent-preschoolDeep"/>
                <span>
                  <span className="block font-bold">{t(role)}</span>
                  <span className="block text-sm text-preschoolMuted">{description}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {groups.length > 0 && (
            <p className="mt-4 rounded-xl bg-preschoolDangerTint p-3 text-sm font-semibold text-preschoolDanger">
              {t("{firstName} will lose these groups: {groups}. Changing the role back will not restore them.", {
                firstName: user.firstName, groups: groups.map(({name}) => name).join(", "),
              })}
            </p>
          )}
          <p className="mt-4 text-sm text-preschoolMuted">
            {user.role === "Guest"
              ? t("They will see the change after logging in again.")
              : t("The old role works until they log in again, for up to a day.")}
          </p>
          {error && <p role="alert" className="mt-4 text-sm font-semibold text-preschoolDanger">{error}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="secondary" onClick={onClose}>{t("Cancel")}</Button>
            <Button onClick={save} disabled={!chosen || isSaving}>{chosen ? t("Change to {role}", {role: t(chosen)}) : t("Change role")}</Button>
          </div>
        </>
      )}
    </Modal>
  );
};

export default RoleModal;

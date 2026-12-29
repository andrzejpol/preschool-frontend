import {useEffect, useState} from "react";
import {toast} from "react-toastify";
import {apiClient, type UserRole} from "@preschool/auth";
import {Avatar, Button, cellClass, List, ListPage, rowClass, Spinner} from "@preschool/ui";
import {useAppSelector} from "../../store/hooks.ts";
import RoleModal, {type User} from "./RoleModal.tsx";
import {t} from "../../translations.ts";

const columns = [
  {
    header: t("User"),
    accessor: "user"
  },
  {
    header: t("Role"),
    accessor: "role"
  },
];

// Konta bez roli na początku, bo to one czekają na decyzję.
const guestsFirst = (users: User[]) =>
  [...users].sort((a, b) => Number(b.role === "Guest") - Number(a.role === "Guest"));

const UsersPage = () => {
  const currentUserId = useAppSelector((state) => state.userData.userId);
  const [users, setUsers] = useState<User[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [changedUser, setChangedUser] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    apiClient.get<User[]>("/users")
      .then(({data}) => {
        setUsers(guestsFirst(data));
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, []);

  const handleSaved = (user: User, role: UserRole) => {
    setUsers((current) => current.map((item) => item.id === user.id ? {...item, role} : item));
    setChangedUser(null);
    toast.success(t("{firstName} {lastName} is now: {role}. The change applies after they log in again.", {
      firstName: user.firstName, lastName: user.lastName, role: t(role),
    }));
  };

  const filteredUsers = users.filter((user) =>
    `${user.firstName} ${user.lastName} ${user.email}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderRow = (user: User) => {
    const isCurrentUser = String(user.id) === currentUserId;
    const isGuest = user.role === "Guest";

    return (
      <tr key={user.id} className={rowClass}>
        <td className={cellClass}>
          <div className="flex items-center gap-3">
            <Avatar name={`${user.firstName} ${user.lastName}`}/>
            <div className="min-w-0">
              <h3 className="font-bold">{user.firstName} {user.lastName}{isCurrentUser && ` (${t("you")})`}</h3>
              <p className="break-all text-xs text-preschoolMuted">{user.email}</p>
            </div>
          </div>
        </td>
        <td className={cellClass}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={isGuest ? "rounded-lg bg-preschoolSecondaryLight px-2.5 py-1 text-xs font-bold" : "font-semibold"}>
              {t(user.role)}
            </span>
            {!isCurrentUser && (
              <Button variant={isGuest ? "primary" : "secondary"} onClick={() => setChangedUser(user)}
                      aria-label={isGuest
                        ? t("Assign role to {name}", {name: `${user.firstName} ${user.lastName}`})
                        : t("Change role of {name}", {name: `${user.firstName} ${user.lastName}`})}>
                {isGuest ? t("Assign role") : t("Change role")}
              </Button>
            )}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <>
      <ListPage title={t("Users")} onSearch={setSearchQuery}>
        {status === "loading" && <Spinner label={t("Loading users...")}/>}
        {status === "failed" && (
          <p role="alert" className="p-5 text-sm font-semibold text-preschoolDanger">
            {t("Could not load the users. Please try again later.")}
          </p>
        )}
        {status === "ready" && <List columns={columns} renderRow={renderRow} data={filteredUsers}/>}
      </ListPage>
      {changedUser && (
        <RoleModal user={changedUser} onSaved={(role) => handleSaved(changedUser, role)} onClose={() => setChangedUser(null)}/>
      )}
    </>
  );
};

export default UsersPage;

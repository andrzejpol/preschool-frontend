import {useEffect, useState} from "react";
import {toast} from "react-toastify";
import {apiClient, type UserRole} from "@preschool/auth";
import {Avatar, cellClass, inputClass, List, ListPage, rowClass, Spinner} from "@preschool/ui";
import {useAppSelector} from "../../store/hooks.ts";

type User = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
};

const roles: UserRole[] = ["Guest", "Parent", "Teacher", "Admin"];

const columns = [
  {
    header: "User",
    accessor: "user"
  },
  {
    header: "Role",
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
  const [savingId, setSavingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    apiClient.get<User[]>("/users")
      .then(({data}) => {
        setUsers(guestsFirst(data));
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, []);

  const changeRole = async (user: User, role: UserRole) => {
    const name = `${user.firstName} ${user.lastName}`;

    setSavingId(user.id);
    try {
      await apiClient.put(`/users/${user.id}/role`, {role});
      setUsers((current) => current.map((item) => item.id === user.id ? {...item, role} : item));
      toast.success(`${name} is now: ${role}. The change applies after they log in again.`);
    } catch {
      toast.error(`Could not change the role of ${name}.`);
    } finally {
      setSavingId(null);
    }
  };

  const filteredUsers = users.filter((user) =>
    `${user.firstName} ${user.lastName} ${user.email}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderRow = (user: User) => {
    const isCurrentUser = String(user.id) === currentUserId;

    return (
      <tr key={user.id} className={rowClass}>
        <td className={cellClass}>
          <div className="flex items-center gap-3">
            <Avatar name={`${user.firstName} ${user.lastName}`}/>
            <div className="min-w-0">
              <h3 className="font-bold">{user.firstName} {user.lastName}{isCurrentUser && " (you)"}</h3>
              <p className="break-all text-xs text-preschoolMuted">{user.email}</p>
            </div>
          </div>
        </td>
        <td className={cellClass}>
          <select
            aria-label={`Role of ${user.firstName} ${user.lastName}`}
            title={isCurrentUser ? "You cannot change your own role" : undefined}
            value={user.role}
            disabled={isCurrentUser || savingId === user.id}
            onChange={(e) => changeRole(user, e.target.value as UserRole)}
            className={`${inputClass} min-w-28 max-w-40 disabled:cursor-not-allowed disabled:bg-preschoolMist disabled:text-preschoolMuted`}
          >
            {roles.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
        </td>
      </tr>
    );
  };

  return (
    <ListPage title="Users" onSearch={setSearchQuery} paginated={false}>
      {status === "loading" && <Spinner label="Loading users..."/>}
      {status === "failed" && (
        <p role="alert" className="p-5 text-sm font-semibold text-preschoolDanger">
          Could not load the users. Please try again later.
        </p>
      )}
      {status === "ready" && <List columns={columns} renderRow={renderRow} data={filteredUsers}/>}
    </ListPage>
  );
};

export default UsersPage;

import type {Group} from "../GroupsModal";

const GroupChips = ({groups}: { groups: Group[] }) => groups.length === 0 ? (
  <p className="py-1.5 text-sm text-preschoolMuted">No groups yet</p>
) : (
  <ul aria-label="Groups" className="flex flex-wrap gap-2">
    {groups.map((group) => (
      <li key={group.id} className="rounded-xl bg-preschoolSecondaryLight px-3 py-1.5 text-sm font-bold">{group.name}</li>
    ))}
  </ul>
);

export default GroupChips;

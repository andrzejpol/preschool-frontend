import {
  faChalkboardUser,
  faGraduationCap,
  faPersonBreastfeeding,
  faUser,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";

const looks: Record<string, { icon: IconDefinition; block: string }> = {
  student: {icon: faGraduationCap, block: "bg-preschoolPrimaryLight rounded-xl"},
  parent: {icon: faPersonBreastfeeding, block: "bg-preschoolSecondaryLight rounded-full"},
  teacher: {icon: faChalkboardUser, block: "bg-preschoolTint rounded-t-full rounded-b-xl"},
};

const UserCard = ({type}: { type: string }) => {
  const {icon, block} = looks[type] ?? {icon: faUser, block: "bg-preschoolTint rounded-xl"};

  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-preschoolLine">
      <span className={`flex h-14 w-14 shrink-0 items-center justify-center text-xl text-preschoolInk ${block}`}>
        <FontAwesomeIcon icon={icon}/>
      </span>
      <div>
        <h2 className="text-sm font-semibold capitalize text-preschoolMuted">{type}s</h2>
        <p className="text-2xl font-extrabold leading-tight">1,234</p>
        <p className="text-xs text-preschoolMuted">2024/25</p>
      </div>
    </div>
  )
};

export default UserCard;

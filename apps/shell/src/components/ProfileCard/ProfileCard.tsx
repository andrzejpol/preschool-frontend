import {Avatar} from "@preschool/ui";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faCalendarDays, faDroplet, faEnvelope, faPhone} from "@fortawesome/free-solid-svg-icons";

type ProfileCardProps = {
  name: string;
  about: string;
  photo?: string;
  bloodType: string;
  date: string;
  email: string;
  phone: string;
};

const ProfileCard = ({name, about, photo, bloodType, date, email, phone}: ProfileCardProps) => {
  const details = [
    {icon: faDroplet, value: bloodType},
    {icon: faCalendarDays, value: date},
    {icon: faEnvelope, value: email},
    {icon: faPhone, value: phone},
  ];

  return (
    <section className="flex flex-col gap-6 rounded-2xl bg-white p-6 ring-1 ring-preschoolLine sm:flex-row sm:items-center">
      <Avatar name={name} photo={photo} className="h-28 w-28 text-3xl"/>
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-extrabold">{name}</h1>
        <p className="mt-1 text-preschoolMuted">{about}</p>
        <ul className="mt-5 grid gap-x-6 gap-y-3 text-sm font-semibold sm:grid-cols-2">
          {details.map(({icon, value}) => (
            <li key={value} className="flex min-w-0 items-center gap-2.5">
              <FontAwesomeIcon icon={icon} fixedWidth className="text-preschoolDeep"/>
              <span className="truncate">{value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ProfileCard;

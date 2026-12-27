type AvatarProps = {
  name: string;
  photo?: string;
  className?: string;
};

const getInitials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase();

// Zdjęcie, a gdy go nie ma: inicjały. Imię jest zawsze obok, więc avatar to ozdoba.
const Avatar = ({name, photo, className = "w-10 h-10 text-sm"}: AvatarProps) =>
  photo ? (
    <img src={photo} alt="" className={`${className} shrink-0 rounded-full object-cover bg-preschoolTint`}/>
  ) : (
    <span aria-hidden="true"
          className={`${className} shrink-0 rounded-full bg-preschoolTint text-preschoolDeep font-extrabold flex items-center justify-center`}>
      {getInitials(name)}
    </span>
  );

export default Avatar;

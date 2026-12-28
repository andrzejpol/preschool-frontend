import {Avatar, Button} from "@preschool/ui";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faPlus} from "@fortawesome/free-solid-svg-icons";
import {Link} from "react-router-dom";
import {closeModal, openModal} from "../../slices/modalsSlice.ts";
import {pageRoles} from "../../pageRoles.ts";
import {useAppDispatch, useAppSelector, useUserRole} from "../../store/hooks.ts";
import ProfileCard from "../ProfileCard";
import AddOpinionModal from "../AddOpinionModal/AddOpinionModal.tsx";

const opinions = [
  {
    id: 1,
    from: "Joe Doe",
    date: "02.09.2024",
    message:
      "Lucas is an imaginative and energetic preschooler who brings a sense of adventure to everything he does. He’s always the first to suggest playing make-believe games, where he becomes a brave knight or a daring astronaut. In the classroom, Lucas is curious and eager to learn, often asking questions that show his deep interest in the world around him. However, his enthusiasm can sometimes lead to impatience, especially when he has to wait his turn or sit still during storytime. Despite this, Lucas is kind-hearted and quick to share his toys, making him a favorite among his peers. With gentle guidance, he’s learning to balance his excitement with patience, and his infectious smile lights up every room he enters."
  },
  {
    id: 2,
    from: "Joe Doe",
    date: "03.09.2024",
    message:
      "Lucas is an imaginative and energetic preschooler who brings a sense of adventure to everything he does. He’s always the first to suggest playing make-believe games, where he becomes a brave knight or a daring astronaut. In the classroom, Lucas is curious and eager to learn, often asking questions that show his deep interest in the world around him. However, his enthusiasm can sometimes lead to impatience, especially when he has to wait his turn or sit still during storytime. Despite this, Lucas is kind-hearted and quick to share his toys, making him a favorite among his peers. With gentle guidance, he’s learning to balance his excitement with patience, and his infectious smile lights up every room he enters."
  }, {
    id: 3,
    from: "Joe Doe",
    date: "04.09.2024",
    message:
      "Lucas is an imaginative and energetic preschooler who brings a sense of adventure to everything he does. He’s always the first to suggest playing make-believe games, where he becomes a brave knight or a daring astronaut. In the classroom, Lucas is curious and eager to learn, often asking questions that show his deep interest in the world around him. However, his enthusiasm can sometimes lead to impatience, especially when he has to wait his turn or sit still during storytime. Despite this, Lucas is kind-hearted and quick to share his toys, making him a favorite among his peers. With gentle guidance, he’s learning to balance his excitement with patience, and his infectious smile lights up every room he enters."
  },
]

const allShortcuts = [
  {label: "Groups", href: "/dashboard/groups", roles: pageRoles.groups},
  {label: "Parents", href: "/dashboard/parents", roles: pageRoles.parents},
];

const StudentDetailPage = () => {
  const dispatch = useAppDispatch();
  const role = useUserRole();
  const shortcuts = allShortcuts.filter(({roles}) => roles.some((allowed) => allowed === role));
  const isAddOpinionModalOpen = useAppSelector((state) => state.modals.addOpinionModal.isOpen);

  return (
    <div className="flex flex-col items-start gap-6 p-4 lg:p-8 lg:pt-4 xl:flex-row">
      <div className="w-full xl:flex-1">
        <ProfileCard
          name="Leonard Snyder"
          about="Lorem ipsum, dolor sit amet. Concectetur adipiscing elit."
          photo="https://static.vecteezy.com/system/resources/previews/029/364/950/non_2x/3d-carton-of-boy-going-to-school-ai-photo.jpg"
          bloodType="A+"
          date="January 2025"
          email="leonardsnyder@gmail.com"
          phone="+48 609443221"
        />
        <div className="mb-4 mt-8 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Opinions</h2>
          <Button onClick={() => dispatch(openModal({modalName: 'addOpinionModal'}))}>
            <FontAwesomeIcon icon={faPlus}/>
            Add opinion
          </Button>
        </div>
        <div className="flex flex-col gap-4">
          {opinions.map((opinion) => (
            <article key={opinion.id} className="rounded-2xl bg-white p-6 ring-1 ring-preschoolLine">
              <div className="mb-3 flex items-center gap-3">
                <Avatar name={opinion.from}/>
                <div>
                  <h3 className="text-sm font-bold">{opinion.from}</h3>
                  <p className="text-xs text-preschoolMuted">{opinion.date}</p>
                </div>
              </div>
              <p className="max-w-prose leading-relaxed">{opinion.message}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="flex w-full flex-col gap-6 xl:w-80">
        {shortcuts.length > 0 && (
          <section className="rounded-2xl bg-white p-6 ring-1 ring-preschoolLine">
            <h2 className="text-lg font-extrabold">Shortcuts</h2>
            <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold text-preschoolDeep">
              {shortcuts.map(({label, href}) => (
                <Link key={href} to={href}
                      className="rounded-xl bg-preschoolTint px-3 py-2 hover:bg-preschoolSecondaryLight hover:text-preschoolInk">{label}</Link>
              ))}
            </div>
          </section>
        )}
        <section className="rounded-2xl bg-white p-6 ring-1 ring-preschoolLine">
          <h2 className="text-lg font-extrabold">Parents</h2>
        </section>
      </div>
      {isAddOpinionModalOpen && <AddOpinionModal onClose={() => dispatch(closeModal({modalName: 'addOpinionModal'}))}/>}
    </div>
  );
};

export default StudentDetailPage;

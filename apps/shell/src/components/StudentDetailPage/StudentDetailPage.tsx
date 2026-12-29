import {useEffect, useState} from "react";
import {useParams} from "react-router-dom";
import {toast} from "react-toastify";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faPen, faPlus, faTrashCan} from "@fortawesome/free-solid-svg-icons";
import {apiClient} from "@preschool/auth";
import {Avatar, Button, Spinner} from "@preschool/ui";
import {formatAge, type Student} from "../../children.ts";
import {useAppSelector, useUserRole} from "../../store/hooks.ts";
import ChildCard from "../ChildCard";
import GroupChips from "../GroupChips";
import OpinionList, {type Opinion} from "../OpinionList";
import OpinionModal from "../OpinionModal";
import type {LoadStatus} from "../PeopleList";
import StatusBadge from "../StatusBadge";
import DeleteOpinionModal from "./DeleteOpinionModal.tsx";
import {t} from "../../translations.ts";

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const actionClass = "flex h-9 w-9 items-center justify-center rounded-xl text-preschoolMuted hover:bg-preschoolMist focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep";

const StudentDetailPage = () => {
  const {id} = useParams();
  const role = useUserRole();
  const userId = useAppSelector((state) => state.userData.userId);
  const [student, setStudent] = useState<Student | null>(null);
  const [opinions, setOpinions] = useState<Opinion[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [isAdding, setIsAdding] = useState(false);
  const [edited, setEdited] = useState<Opinion | null>(null);
  const [deleted, setDeleted] = useState<Opinion | null>(null);

  useEffect(() => {
    Promise.all([
      apiClient.get<Student>(`/students/${id}`),
      apiClient.get<Opinion[]>(`/reviews/student/${id}`),
    ])
      .then(([studentResponse, opinionsResponse]) => {
        setStudent(studentResponse.data);
        setOpinions(opinionsResponse.data);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, [id]);

  const handleAdded = (opinion: Opinion) => {
    setOpinions((current) => [opinion, ...current]);
    setIsAdding(false);
    toast.success(t("The opinion has been added."));
  };

  const handleEdited = (opinion: Opinion) => {
    setOpinions((current) => current.map((item) => item.id === opinion.id ? opinion : item));
    setEdited(null);
    toast.success(t("The opinion has been changed."));
  };

  const handleDeleted = (deletedId: number) => {
    setOpinions((current) => current.filter((item) => item.id !== deletedId));
    setDeleted(null);
    toast.success(t("The opinion has been deleted."));
  };

  // Treść poprawia tylko autor, a dyrekcja może usunąć każdą opinię. Tego samego pilnuje backend.
  const renderActions = (opinion: Opinion) => {
    const isAuthor = String(opinion.author.id) === userId;

    return (
      <>
        {isAuthor && (
          <button type="button" title={t("Edit")} aria-label={t("Edit opinion")} onClick={() => setEdited(opinion)}
                  className={`${actionClass} hover:text-preschoolDeep`}>
            <FontAwesomeIcon icon={faPen}/>
          </button>
        )}
        {(isAuthor || role === "Admin") && (
          <button type="button" title={t("Delete")} aria-label={t("Delete opinion")} onClick={() => setDeleted(opinion)}
                  className={`${actionClass} hover:text-preschoolDanger`}>
            <FontAwesomeIcon icon={faTrashCan}/>
          </button>
        )}
      </>
    );
  };

  if (status === "loading") {
    return <div className="p-4 lg:p-8 lg:pt-4"><div className={panelClass}><Spinner label={t("Loading the child...")}/></div></div>;
  }

  if (status === "failed" || !student) {
    return (
      <div className="p-4 lg:p-8 lg:pt-4">
        <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
          {t("Could not load this child. Please go back to Students and try again.")}
        </p>
      </div>
    );
  }

  const name = `${student.firstName} ${student.lastName}`;

  return (
    <div className="max-w-4xl p-4 lg:p-8 lg:pt-4">
      <section className={`${panelClass} flex flex-col gap-5 sm:flex-row sm:items-center`}>
        <Avatar name={name} className="h-20 w-20 text-2xl"/>
        <div>
          <h1 className="text-2xl font-extrabold">{name}</h1>
          <p className="mt-1 text-preschoolMuted">{formatAge(student.age)}, {t("born {date}", {date: student.dateOfBirth})}</p>
          <p className="text-preschoolMuted">{t("Parent")}: {student.parent.firstName} {student.parent.lastName}</p>
          <div className="mt-3">
            {student.status === "Approved" ? <GroupChips groups={student.groups}/> : <StatusBadge status={student.status}/>}
          </div>
        </div>
      </section>

      {student.status === "Approved" && (
        <ChildCard studentId={student.studentId} parentName={`${student.parent.firstName} ${student.parent.lastName}`}/>
      )}

      <div className="mb-4 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-extrabold">{t("Opinions")}</h2>
        {student.status === "Approved" && (
          <Button onClick={() => setIsAdding(true)}>
            <FontAwesomeIcon icon={faPlus}/>
            {t("Add opinion")}
          </Button>
        )}
      </div>
      {opinions.length === 0 && <p className={`${panelClass} text-preschoolMuted`}>{t("No opinions yet.")}</p>}
      {opinions.length > 0 && <OpinionList opinions={opinions} itemClass={panelClass} renderActions={renderActions}/>}
      {isAdding && <OpinionModal studentId={student.studentId} onSaved={handleAdded} onClose={() => setIsAdding(false)}/>}
      {edited && (
        <OpinionModal studentId={student.studentId} opinion={edited} onSaved={handleEdited} onClose={() => setEdited(null)}/>
      )}
      {deleted && <DeleteOpinionModal opinion={deleted} onDeleted={handleDeleted} onClose={() => setDeleted(null)}/>}
    </div>
  );
};

export default StudentDetailPage;

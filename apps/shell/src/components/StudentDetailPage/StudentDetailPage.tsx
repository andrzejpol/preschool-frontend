import {useEffect, useState} from "react";
import {useParams} from "react-router-dom";
import {toast} from "react-toastify";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faPlus} from "@fortawesome/free-solid-svg-icons";
import {apiClient} from "@preschool/auth";
import {Avatar, Button, Spinner} from "@preschool/ui";
import {formatAge, type Student} from "../../children.ts";
import AddOpinionModal, {type Opinion} from "../AddOpinionModal";
import GroupChips from "../GroupChips";
import type {LoadStatus} from "../PeopleList";
import StatusBadge from "../StatusBadge";

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const StudentDetailPage = () => {
  const {id} = useParams();
  const [student, setStudent] = useState<Student | null>(null);
  const [opinions, setOpinions] = useState<Opinion[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [isAdding, setIsAdding] = useState(false);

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
    toast.success("The opinion has been added.");
  };

  if (status === "loading") {
    return <div className="p-4 lg:p-8 lg:pt-4"><div className={panelClass}><Spinner label="Loading the child..."/></div></div>;
  }

  if (status === "failed" || !student) {
    return (
      <div className="p-4 lg:p-8 lg:pt-4">
        <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
          Could not load this child. Please go back to Students and try again.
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
          <p className="mt-1 text-preschoolMuted">{formatAge(student.age)}, born {student.dateOfBirth}</p>
          <p className="text-preschoolMuted">Parent: {student.parent.firstName} {student.parent.lastName}</p>
          <div className="mt-3">
            {student.status === "Approved" ? <GroupChips groups={student.groups}/> : <StatusBadge status={student.status}/>}
          </div>
        </div>
      </section>

      <div className="mb-4 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-extrabold">Opinions</h2>
        {student.status === "Approved" && (
          <Button onClick={() => setIsAdding(true)}>
            <FontAwesomeIcon icon={faPlus}/>
            Add opinion
          </Button>
        )}
      </div>
      {opinions.length === 0 && <p className={`${panelClass} text-preschoolMuted`}>No opinions yet.</p>}
      <div className="flex flex-col gap-4">
        {opinions.map((opinion) => {
          const author = `${opinion.author.firstName} ${opinion.author.lastName}`;

          return (
            <article key={opinion.id} className={panelClass}>
              <div className="mb-3 flex items-center gap-3">
                <Avatar name={author}/>
                <div>
                  <h3 className="text-sm font-bold">{author}</h3>
                  <p className="text-xs text-preschoolMuted">{new Date(opinion.createdAt).toLocaleDateString("en-GB")}</p>
                </div>
              </div>
              <p className="max-w-prose whitespace-pre-line break-words leading-relaxed">{opinion.content}</p>
            </article>
          );
        })}
      </div>
      {isAdding && <AddOpinionModal studentId={student.studentId} onAdded={handleAdded} onClose={() => setIsAdding(false)}/>}
    </div>
  );
};

export default StudentDetailPage;

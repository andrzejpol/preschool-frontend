import {useEffect, useState} from "react";
import {apiClient} from "@preschool/auth";
import {Modal, Spinner} from "@preschool/ui";
import type {MyChild} from "../../children.ts";
import OpinionList, {type Opinion} from "../OpinionList";

const OpinionsModal = ({child, onClose}: { child: MyChild; onClose: () => void }) => {
  const [opinions, setOpinions] = useState<Opinion[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    apiClient.get<Opinion[]>(`/reviews/student/${child.id}`)
      .then(({data}) => setOpinions(data), () => setHasFailed(true));
  }, [child.id]);

  return (
    <Modal title={`Opinions about ${child.firstName}`} onClose={onClose}>
      {hasFailed && (
        <p role="alert" className="text-sm font-semibold text-preschoolDanger">
          Could not load the opinions. Please try again later.
        </p>
      )}
      {!opinions && !hasFailed && <Spinner label="Loading opinions..."/>}
      {opinions?.length === 0 && (
        <p className="text-preschoolMuted">The teachers have not written any opinions about {child.firstName} yet.</p>
      )}
      {opinions && opinions.length > 0 && (
        <OpinionList opinions={opinions} itemClass="rounded-2xl bg-preschoolMist p-4"/>
      )}
    </Modal>
  );
};

export default OpinionsModal;

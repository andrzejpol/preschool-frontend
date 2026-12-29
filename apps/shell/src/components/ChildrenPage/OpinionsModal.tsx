import {useEffect, useState} from "react";
import {apiClient} from "@preschool/auth";
import {Modal, Spinner} from "@preschool/ui";
import type {MyChild} from "../../children.ts";
import OpinionList, {type Opinion} from "../OpinionList";
import {t} from "../../translations.ts";

const OpinionsModal = ({child, onClose}: { child: MyChild; onClose: () => void }) => {
  const [opinions, setOpinions] = useState<Opinion[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    apiClient.get<Opinion[]>(`/reviews/student/${child.id}`)
      .then(({data}) => setOpinions(data), () => setHasFailed(true));
  }, [child.id]);

  return (
    <Modal title={t("Opinions about {firstName}", {firstName: child.firstName})} onClose={onClose}>
      {hasFailed && (
        <p role="alert" className="text-sm font-semibold text-preschoolDanger">
          {t("Could not load the opinions. Please try again later.")}
        </p>
      )}
      {!opinions && !hasFailed && <Spinner label={t("Loading opinions...")}/>}
      {opinions?.length === 0 && (
        <p className="text-preschoolMuted">{t("The teachers have not written any opinions about {firstName} yet.", {firstName: child.firstName})}</p>
      )}
      {opinions && opinions.length > 0 && (
        <OpinionList opinions={opinions} itemClass="rounded-2xl bg-preschoolMist p-4"/>
      )}
    </Modal>
  );
};

export default OpinionsModal;

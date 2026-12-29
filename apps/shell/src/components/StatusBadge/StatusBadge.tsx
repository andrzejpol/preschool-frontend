import type {EnrollmentStatus} from "../../children.ts";
import {t} from "../../translations.ts";

const badges: Record<EnrollmentStatus, { label: string; className: string }> = {
  Pending: {label: t("Waiting for approval"), className: "bg-preschoolSecondaryLight text-preschoolInk"},
  Approved: {label: t("Accepted"), className: "bg-preschoolTint text-preschoolDeep"},
  Rejected: {label: t("Not accepted"), className: "bg-preschoolDangerTint text-preschoolDanger"},
};

const StatusBadge = ({status}: { status: EnrollmentStatus }) => (
  <span className={`inline-block shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${badges[status].className}`}>
    {badges[status].label}
  </span>
);

export default StatusBadge;

import type {Group} from "./components/GroupsModal";

export type EnrollmentStatus = "Pending" | "Approved" | "Rejected";

export type Child = {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  status: EnrollmentStatus;
};

export type MyChild = Child & {
  absences: string[];
  hasCard: boolean;
};

export type Student = {
  studentId: number;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  age: number;
  parent: { id: number; firstName: string; lastName: string };
  status: EnrollmentStatus;
  groups: Group[];
};

export const formatAge = (age: number) => age === 1 ? "1 year old" : `${age} years old`;

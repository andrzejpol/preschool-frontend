import type {Group} from "./components/GroupsModal";
import {tn} from "./translations.ts";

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

export const formatAge = (age: number) => tn(age, "{count} year old", "{count} years old");

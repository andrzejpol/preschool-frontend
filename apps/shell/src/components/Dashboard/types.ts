// Typy zgodne z DashboardResponse w backendzie.
export type DashboardDay = { date: string; present: number; absent: number };

export type DashboardData = {
  children: number;
  // Tylko dzieciom w grupach można zaznaczyć obecność.
  childrenInGroups: number;
  parents: number;
  groups: number;
  // Tylko dla dyrekcji. Nauczyciel widzi liczby ze swoich grup.
  teachers: number | null;
  withoutGroup: number | null;
  applications: number | null;
  // Od poniedziałku do piątku.
  week: DashboardDay[];
};

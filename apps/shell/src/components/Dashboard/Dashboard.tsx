import {useEffect, useState} from "react";
import {apiClient} from "@preschool/auth";
import {Spinner} from "@preschool/ui";
import {today} from "../../dates.ts";
import AttendanceChart from "../AttendanceChart";
import EventCalendar from "../EventCalendar";
import PeopleSummary from "../PeopleSummary";
import type {DashboardData} from "./types.ts";
import {t} from "../../translations.ts";

const panelClass = "rounded-3xl bg-white p-6 ring-1 ring-preschoolLine";

const Dashboard = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    // Dzień podaje przeglądarka, bo serwer może być w innej strefie czasowej.
    apiClient.get<DashboardData>("/dashboard", {params: {date: today()}})
      .then((response) => setData(response.data), () => setHasFailed(true));
  }, []);

  return (
    <div className="flex flex-col items-start gap-6 p-4 lg:p-8 lg:pt-4 xl:flex-row">
      <h1 className="sr-only">{t("Dashboard")}</h1>
      <div className="flex w-full min-w-0 flex-col gap-6 xl:flex-1">
        {hasFailed && (
          <p role="alert" className={`${panelClass} text-sm font-semibold text-preschoolDanger`}>
            {t("Could not load the numbers. Please try again later.")}
          </p>
        )}
        {!data && !hasFailed && <div className={panelClass}><Spinner label={t("Loading the numbers...")}/></div>}
        {data && (
          <>
            <AttendanceChart total={data.childrenInGroups} week={data.week}/>
            <PeopleSummary data={data}/>
          </>
        )}
      </div>
      <div className="w-full xl:w-80">
        <EventCalendar/>
      </div>
    </div>
  );
};

export default Dashboard;

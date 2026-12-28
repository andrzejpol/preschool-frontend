import AttendanceChart from "../AttendanceChart";
import EventCalendar from "../EventCalendar";
import PeopleSummary from "../PeopleSummary";

const Dashboard = () => (
  <div className="flex flex-col items-start gap-6 p-4 lg:p-8 lg:pt-4 xl:flex-row">
    <h1 className="sr-only">Dashboard</h1>
    <div className="flex w-full min-w-0 flex-col gap-6 xl:flex-1">
      <AttendanceChart/>
      <PeopleSummary/>
    </div>
    <div className="w-full xl:w-80">
      <EventCalendar/>
    </div>
  </div>
);

export default Dashboard;

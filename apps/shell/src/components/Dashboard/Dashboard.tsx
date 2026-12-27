import UserCard from "../UserCard";
import CountChart from "../CountChart";
import AttendanceChart from "../AttendanceChart";
import EventCalendar from "../EventCalendar";

const Dashboard = () => {

  return (
    <div className="flex flex-col items-start gap-6 p-4 lg:p-8 lg:pt-4 xl:flex-row">
      <div className="flex w-full min-w-0 flex-col gap-6 xl:flex-1">
        <div className="grid gap-4 sm:grid-cols-3">
          <UserCard type="student"/>
          <UserCard type="parent"/>
          <UserCard type="teacher"/>
        </div>
        <AttendanceChart/>
        <CountChart/>
      </div>
      <div className="w-full xl:w-80">
        <EventCalendar/>
      </div>
    </div>
  )
};

export default Dashboard;

import {useState} from "react";
import Calendar from "react-calendar";
import 'react-calendar/dist/Calendar.css';
import {eventsData} from "../../data.ts";

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

const EventCalendar = () => {
  const [value, onChange] = useState<Value>(new Date());

  return (
    <div className="grid gap-6 rounded-3xl bg-white p-6 ring-1 ring-preschoolLine md:grid-cols-2 xl:grid-cols-1">
      <Calendar onChange={onChange} value={value} locale="en" prev2Label={null} next2Label={null}/>
      <section>
        <h2 className="mb-4 text-lg font-extrabold">Events</h2>
        <ul className="flex flex-col gap-4">
          {eventsData.map((event) => {
            const date = new Date(`${event.date}T00:00`);

            return (
              <li className="flex items-center gap-4" key={event.id}>
                <time dateTime={event.date}
                      className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-b-xl rounded-t-3xl bg-preschoolTint text-preschoolDeep">
                  <span className="text-lg font-extrabold leading-none">{date.getDate()}</span>
                  <span className="text-xs font-bold">{date.toLocaleDateString("en", {month: "short"})}</span>
                </time>
                <div>
                  <h3 className="font-bold leading-snug">{event.title}</h3>
                  <p className="text-sm text-preschoolMuted">{event.startTime}–{event.endTime}, {event.class}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  )
};

export default EventCalendar;

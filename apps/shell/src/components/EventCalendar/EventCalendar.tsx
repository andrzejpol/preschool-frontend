import {useState} from "react";
import Calendar from "react-calendar";
import 'react-calendar/dist/Calendar.css';

type ValuePiece = Date | null;
type Value = ValuePiece | [ValuePiece, ValuePiece];

const events = [
  {
    id: 1,
    title: "Lorem ipsum dolor",
    time: "3:00PM - 7:00PM",
    description: "Lorem ipsum dolor sit amet"
  },
  {
    id: 2,
    title: "Lorem ipsum dolor",
    time: "12:00AM - 2:00AM",
    description: "Lorem ipsum dolor sit amet"
  },
  {
    id: 3,
    title: "Lorem ipsum dolor",
    time: "12:00PM - 2:00PM",
    description: "Lorem ipsum dolor sit amet"
  },
]

const EventCalendar = () => {
  const [value, onChange] = useState<Value>(new Date());

  return (
    <div className="rounded-2xl bg-white p-5 ring-1 ring-preschoolLine">
      <Calendar onChange={onChange} value={value} locale="en"/>
      <h2 className="mb-1 mt-6 text-lg font-extrabold">Events</h2>
      <ul className="divide-y divide-preschoolLine">
        {events.map(event => (
          <li className="py-4 last:pb-0" key={event.id}>
            <p className="text-xs font-bold text-preschoolDeep">{event.time}</p>
            <h3 className="mt-1 font-bold">{event.title}</h3>
            <p className="mt-0.5 text-sm text-preschoolMuted">{event.description}</p>
          </li>
        ))}
      </ul>
    </div>
  )
};

export default EventCalendar;

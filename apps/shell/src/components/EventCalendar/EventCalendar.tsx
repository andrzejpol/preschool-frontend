import {useEffect, useState} from "react";
import Calendar from "react-calendar";
import 'react-calendar/dist/Calendar.css';
import {apiClient} from "@preschool/auth";
import {language, locale} from "@preschool/i18n";
import {Spinner} from "@preschool/ui";
import {toDay, today} from "../../dates.ts";
import {t} from "../../translations.ts";

// Typ zgodny z EventResponse w backendzie. Godziny mają postać "10:00:00".
type CalendarEvent = {
  eventId: number;
  title: string;
  group: string;
  eventDate: string;
  startTime: string;
  endTime: string;
};

const maxUpcoming = 5;

const EventCalendar = () => {
  const [events, setEvents] = useState<CalendarEvent[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  // Bez wybranego dnia widać najbliższe wydarzenia.
  const [selected, setSelected] = useState<Date | null>(null);

  useEffect(() => {
    const order = ({eventDate, startTime}: CalendarEvent) => `${eventDate} ${startTime}`;
    apiClient.get<CalendarEvent[]>("/events").then(
      ({data}) => setEvents([...data].sort((a, b) => order(a).localeCompare(order(b)))),
      () => setHasFailed(true),
    );
  }, []);

  const shown = selected
    ? events?.filter(({eventDate}) => eventDate === toDay(selected))
    : events?.filter(({eventDate}) => eventDate >= today()).slice(0, maxUpcoming);
  const hasEvents = (date: Date) => !!events?.some(({eventDate}) => eventDate === toDay(date));

  return (
    <div className="grid gap-6 rounded-3xl bg-white p-6 ring-1 ring-preschoolLine md:grid-cols-2 xl:grid-cols-1">
      <Calendar value={selected} locale={language} prev2Label={null} next2Label={null}
                onChange={(value) => setSelected(value as Date)}
                tileContent={({date, view}) => view === "month" && (
                  <span className={`mx-auto mt-0.5 block h-1.5 w-1.5 rounded-full ${hasEvents(date) ? "bg-current" : ""}`}>
                    {hasEvents(date) && <span className="sr-only">{t("has events")}</span>}
                  </span>
                )}/>
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold">
            {selected ? t("Events on {day}", {day: selected.toLocaleDateString(locale, {day: "numeric", month: "long"})}) : t("Upcoming events")}
          </h2>
          {selected && (
            <button type="button" onClick={() => setSelected(null)}
                    className="shrink-0 rounded-lg py-1 text-sm font-bold text-preschoolDeep underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-preschoolDeep">
              {t("Show upcoming")}
            </button>
          )}
        </div>
        {hasFailed && (
          <p role="alert" className="text-sm font-semibold text-preschoolDanger">
            {t("Could not load the events. Please try again later.")}
          </p>
        )}
        {!events && !hasFailed && <Spinner label={t("Loading events...")}/>}
        {shown?.length === 0 && (
          <p className="text-sm text-preschoolMuted">{selected ? t("No events on this day.") : t("No upcoming events.")}</p>
        )}
        {shown && shown.length > 0 && (
          <ul aria-label={t("Events")} className="flex flex-col gap-4">
            {shown.map(({eventId, title, group, eventDate, startTime, endTime}) => {
              const date = new Date(`${eventDate}T00:00`);

              return (
                <li className="flex items-center gap-4" key={eventId}>
                  <time dateTime={eventDate}
                        className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-b-xl rounded-t-3xl bg-preschoolTint text-preschoolDeep">
                    <span className="text-lg font-extrabold leading-none">{date.getDate()}</span>
                    <span className="text-xs font-bold">{date.toLocaleDateString(locale, {month: "short"})}</span>
                  </time>
                  <div className="min-w-0">
                    <h3 className="font-bold leading-snug [overflow-wrap:anywhere]">{title}</h3>
                    <p className="text-sm text-preschoolMuted">{startTime.slice(0, 5)}–{endTime.slice(0, 5)}, {group}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  )
};

export default EventCalendar;

import Image from "next/image";
import {
  IconArrowUpRight,
  IconCalendarEvent,
  IconClock,
  IconMapPin,
  IconWorld,
} from "@tabler/icons-react";
import type { IEvent } from "@/types";
import RsvpBtn from "./RsvpBtn";

export default function UpcomingEvents({ data }: { data: IEvent[] }) {
  return (
    <section
      id="upcoming-events"
      aria-labelledby="upcoming-events-heading"
      className="mx-auto mb-16 mt-3 w-[calc(100%_-_48px)] max-w-[1360px] font-encode-sans text-foreground max-[700px]:w-[calc(100%_-_28px)] max-[700px]:max-w-[560px]"
    >
      <header className="flex items-end justify-between gap-7 border-b border-[rgba(23,23,23,0.14)] pb-7 dark:border-[rgba(237,237,237,0.14)] max-[700px]:block max-[700px]:pb-5">
        <div className="min-w-0">
          <p className="m-0 flex items-center gap-[9px] text-[11px] font-semibold tracking-[0.08em] text-hero">
            <span className="h-[7px] w-[7px] rounded-full bg-tertiary" />
            ZERODAY ALLIANCE <i className="not-italic text-[#66636a] dark:text-[#a7a7a7]">/</i> EVENTS
          </p>
          <h2 id="upcoming-events-heading" className="mb-1 mt-[9px] font-iceberg text-[clamp(2.25rem,4vw,3rem)] font-normal leading-[1.1] text-foreground max-[700px]:text-[2.35rem]">
            <span className="text-quaternary">Upcoming</span> Events
          </h2>
          <p className="m-0 text-[15px] leading-[1.6] text-[#66636a] dark:text-[#a7a7a7] max-[700px]:text-[13px]">
            Find the next place to learn, build, and connect.
          </p>
        </div>
        <div className="flex flex-none items-center gap-2 pb-1 text-[10px] tracking-[0.075em] text-[#66636a] dark:text-[#a7a7a7] max-[700px]:mt-[15px]">
          UPCOMING <b className="font-semibold text-foreground">{String(data.length).padStart(2, "0")}</b>
        </div>
      </header>

      {data.length > 0 ? (
        <ol className="m-0 list-none border-t border-[rgba(23,23,23,0.14)] p-0 dark:border-[rgba(237,237,237,0.14)]">
          {data.map((event, index) => (
            <li
              key={`${event.title}-${index}`}
              className="group grid min-h-[148px] grid-cols-[102px_minmax(0,1fr)_130px] items-center gap-5 border-b border-[rgba(23,23,23,0.14)] py-[15px] pl-[2px] pr-[14px] transition-[background-color,padding] duration-200 hover:bg-foreground/[0.035] hover:pl-[7px] hover:pr-[6px] dark:border-[rgba(237,237,237,0.14)] dark:hover:bg-white/[0.035] max-[700px]:grid-cols-[70px_minmax(0,1fr)] max-[700px]:gap-3 max-[700px]:px-[7px] max-[700px]:py-[13px] max-[700px]:pl-0 max-[700px]:hover:pl-[3px] max-[700px]:hover:pr-[3px]"
            >
              <a
                href={event.posterUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open poster for ${event.title}`}
                className="group/poster relative block h-[125px] w-[102px] overflow-hidden rounded-[3px] bg-foreground/[0.035] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-tertiary max-[700px]:h-[86px] max-[700px]:w-[70px]"
              >
                <Image
                  src={event.posterUrl}
                  alt={event.posterAlt || `${event.title} poster`}
                  width={event.posterWidth || 800}
                  height={event.posterHeight || 1000}
                  className="block h-full w-full object-cover transition-transform duration-[250ms] group-hover/poster:scale-[1.045]"
                  sizes="(max-width: 700px) 70px, 102px"
                />
                <span className="absolute bottom-[3px] right-[3px] grid h-[19px] w-[19px] place-items-center rounded-[2px] bg-[rgba(25,15,17,0.72)] text-white opacity-0 transition-opacity duration-[180ms] group-hover/poster:opacity-100 group-focus-visible/poster:opacity-100">
                  <IconArrowUpRight size={14} />
                </span>
              </a>

              <div className="min-w-0">
                <p className="mb-1 mt-0 inline-flex items-center gap-[5px] text-[11px] font-semibold tracking-[0.02em] text-quaternary">
                  <IconCalendarEvent size={14} className="flex-none [stroke-width:1.8]" />
                  {event.date}
                </p>
                <h3 className="m-0 overflow-hidden text-[clamp(16px,1.5vw,19px)] font-semibold leading-[1.35] text-foreground text-ellipsis whitespace-nowrap max-[700px]:text-sm">
                  {event.title}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-x-[18px] gap-y-[6px] text-xs text-[#66636a] dark:text-[#a7a7a7] max-[700px]:gap-x-[9px] max-[700px]:gap-y-1 max-[700px]:text-[10px]">
                  <span className="inline-flex items-center gap-[5px]">
                    <IconClock size={15} className="flex-none text-quaternary [stroke-width:1.8]" />
                    {event.time}
                  </span>
                  <span className="inline-flex items-center gap-[5px]">
                    {event.mode.toLocaleLowerCase() === "online" ? (
                      <IconWorld size={15} className="flex-none text-quaternary [stroke-width:1.8]" />
                    ) : (
                      <IconMapPin size={15} className="flex-none text-quaternary [stroke-width:1.8]" />
                    )}
                    {event.mode}
                  </span>
                  <span>{event.location}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 max-[700px]:col-start-2 max-[700px]:justify-self-start max-[700px]:pl-0">
                {event.rsvpLink || event.lumaEventId ? (
                  <RsvpBtn rsvpLink={event.rsvpLink} lumaEventId={event.lumaEventId} />
                ) : null}
                <span className="grid place-items-center text-[#66636a] transition-[color,transform] duration-[180ms] group-hover:-translate-y-[2px] group-hover:translate-x-[2px] group-hover:text-quaternary dark:text-[#a7a7a7]" aria-hidden="true">
                  <IconArrowUpRight size={18} />
                </span>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="my-7 text-center font-gidugu text-4xl text-[#66636a] dark:text-onhold">No upcoming events</p>
      )}
    </section>
  );
}

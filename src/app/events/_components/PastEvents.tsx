"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  IconArrowUpRight,
  IconCalendarEvent,
  IconMapPin,
  IconWorld,
} from "@tabler/icons-react";
import type { IEvent } from "@/types";

type Tenure = { year: string; events: IEvent[] };

const revealTransition = "duration-[650ms] ease-out motion-reduce:transition-none";

function getYear(event: IEvent) {
  return event.date.match(/\b(20\d{2})\b/)?.[1] ?? "Archive";
}

function dateValue(event: IEvent) {
  const value = new Date(event.date).getTime();
  return Number.isNaN(value) ? 0 : value;
}

export default function PastEvents({ data }: { data: IEvent[] }) {
  const archiveRef = useRef<HTMLElement | null>(null);
  const [activeEvents, setActiveEvents] = useState<Record<string, number>>({});
  const [motionReady, setMotionReady] = useState(false);
  const [revealedItems, setRevealedItems] = useState<Set<string>>(() => new Set());

  const revealClass = (id: string) =>
    `${revealTransition} ${motionReady && !revealedItems.has(id) ? "opacity-40 blur-[5px] translate-y-[9px]" : "opacity-100 blur-0 translate-y-0"}`;

  const tenures = useMemo<Tenure[]>(() => {
    const grouped = new Map<string, IEvent[]>();
    [...data]
      .sort((a, b) => dateValue(b) - dateValue(a))
      .forEach((event) => {
        const year = getYear(event);
        grouped.set(year, [...(grouped.get(year) ?? []), event]);
      });

    return [...grouped.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([year, events]) => ({ year, events }));
  }, [data]);

  useEffect(() => {
    const archive = archiveRef.current;
    if (!archive || !("IntersectionObserver" in window)) return;

    const elements = archive.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!elements.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let observer: IntersectionObserver | null = null;
    if (!reduceMotion) {
      observer = new IntersectionObserver((entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        const visibleIds = visibleEntries
          .map((entry) => (entry.target as HTMLElement).dataset.reveal)
          .filter((id): id is string => Boolean(id));
        if (!visibleIds.length) return;

        setMotionReady(true);
        setRevealedItems((current) => new Set([...current, ...visibleIds]));
        visibleEntries.forEach((entry) => observer?.unobserve(entry.target));
      }, { threshold: 0.08, rootMargin: "0px 0px -28px 0px" });
    }

    if (observer) elements.forEach((element) => observer.observe(element));

    const activeEventObserver = new IntersectionObserver((entries) => {
      const visibleRows = entries.filter((entry) => entry.isIntersecting);
      if (!visibleRows.length) return;

      const viewportCenter = window.innerHeight / 2;
      const activeRow = visibleRows.reduce((closest, entry) => {
        const distance = Math.abs(entry.boundingClientRect.top + entry.boundingClientRect.height / 2 - viewportCenter);
        const closestDistance = Math.abs(closest.boundingClientRect.top + closest.boundingClientRect.height / 2 - viewportCenter);
        return distance < closestDistance ? entry : closest;
      });
      const row = activeRow.target as HTMLElement;
      const year = row.dataset.posterYear;
      const index = Number(row.dataset.eventIndex);
      if (year && Number.isInteger(index)) {
        setActiveEvents((current) => current[year] === index ? current : { ...current, [year]: index });
      }
    }, { rootMargin: "-38% 0px -38% 0px", threshold: 0 });

    archive.querySelectorAll<HTMLElement>("[data-poster-year]").forEach((row) => activeEventObserver.observe(row));

    return () => {
      observer?.disconnect();
      activeEventObserver.disconnect();
    };
  }, [tenures.length]);

  return (
    <section
      className="mx-auto w-[calc(100%_-_48px)] max-w-[1360px] py-16 pb-[82px] font-encode-sans text-foreground max-[700px]:w-[calc(100%_-_28px)] max-[700px]:max-w-[560px] max-[700px]:pt-[35px]"
      id="past-events"
      ref={archiveRef}
      aria-labelledby="past-events-heading"
    >
      <header className="flex items-end justify-between gap-7 border-b border-[rgba(23,23,23,0.14)] pb-7 dark:border-[rgba(237,237,237,0.14)] max-[700px]:block max-[700px]:pb-5">
        <div className="min-w-0">
          <p className="m-0 flex items-center gap-[9px] text-[11px] font-semibold tracking-[0.08em] text-hero">
            <span className="h-[7px] w-[7px] rounded-full bg-tertiary" />
            ZERODAY ALLIANCE <i className="not-italic text-[#66636a] dark:text-[#a7a7a7]">/</i> EVENT ARCHIVE
          </p>
          <h2 id="past-events-heading" className="mb-1 mt-[9px] font-iceberg text-[clamp(2.25rem,4vw,3rem)] font-normal leading-[1.1] text-foreground max-[700px]:text-[2.35rem]">
            <span className="text-quaternary">Past</span> Events
          </h2>
          <p className="m-0 text-[15px] leading-[1.6] text-[#66636a] dark:text-[#a7a7a7] max-[700px]:text-[13px]">
            A record of the events, ideas, and people that shaped each year.
          </p>
        </div>

        {tenures.length > 0 && (
          <nav className="flex flex-none items-center gap-[5px] rounded-full border border-[rgba(23,23,23,0.14)] p-1 dark:border-[rgba(237,237,237,0.14)] max-[700px]:mt-[18px] max-[700px]:w-fit max-[700px]:max-w-full max-[700px]:overflow-x-auto" aria-label="Jump to a year">
            {tenures.map(({ year }) => (
              <a
                key={year}
                href={`#tenure-${year}`}
                className="inline-flex items-center gap-[3px] rounded-full px-[10px] py-2 text-xs text-[#66636a] no-underline transition-colors duration-200 hover:bg-foreground/[0.035] hover:text-quaternary focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-tertiary dark:text-[#a7a7a7] dark:hover:bg-white/[0.035] max-[700px]:px-2 max-[700px]:py-[7px] max-[700px]:text-[11px]"
              >
                {year}<IconArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </nav>
        )}
      </header>

      <div className="flex gap-[26px] pb-1 pt-[15px] text-[10px] tracking-[0.075em] text-[#66636a] dark:text-[#a7a7a7] max-[700px]:gap-[18px] max-[700px]:text-[9px]">
        <span className="inline-flex items-center gap-2">PAST EVENTS <b className="font-semibold text-foreground">{String(data.length).padStart(2, "0")}</b></span>
        <span className="inline-flex items-center gap-2">YEAR GROUPS <b className="font-semibold text-foreground">{String(tenures.length).padStart(2, "0")}</b></span>
      </div>

      {tenures.map(({ year, events }, tenureIndex) => {
        const earliest = events[events.length - 1];
        const latest = events[0];
        const activeEvent = events[activeEvents[year] ?? 0];

        return (
          <section
            className={`grid grid-cols-[300px_minmax(0,1fr)] gap-[50px] pb-12 pt-10 ${tenureIndex > 0 ? "border-t border-[rgba(23,23,23,0.14)] dark:border-[rgba(237,237,237,0.14)]" : ""} min-[701px]:max-[1000px]:grid-cols-[260px_minmax(0,1fr)] min-[701px]:max-[1000px]:gap-8 max-[700px]:grid-cols-1 max-[700px]:gap-[18px] max-[700px]:py-[26px] max-[700px]:pb-[30px]`}
            id={`tenure-${year}`}
            key={year}
          >
            <div
              className={`${revealClass(`${year}-heading`)} transition-[opacity,filter,transform] self-start border-l-2 border-tertiary pb-0 pl-[15px] pt-[5px] min-[701px]:sticky min-[701px]:top-24 max-[700px]:static max-[700px]:grid max-[700px]:grid-cols-[auto_1fr_auto] max-[700px]:items-baseline max-[700px]:gap-x-[10px] max-[700px]:pl-[11px] max-[390px]:grid-cols-[auto_1fr]`}
              data-reveal={`${year}-heading`}
            >
              <p className="m-0 text-[10px] font-semibold tracking-[0.08em] text-[#66636a] dark:text-[#a7a7a7] max-[700px]:col-span-3">YEAR {String(tenureIndex + 1).padStart(2, "0")}</p>
              <h3 className="mb-[5px] mt-1 font-iceberg text-5xl font-normal leading-[1.1] text-foreground max-[700px]:mb-0 max-[700px]:mt-[3px] max-[700px]:text-[2.1rem]">{year}</h3>
              <p className="m-0 max-w-[190px] text-[13px] leading-[1.5] text-[#66636a] dark:text-[#a7a7a7] max-[700px]:max-w-none max-[700px]:text-[11px]">
                {tenureIndex === 0 ? "The latest year in the archive." : "Events and milestones from this year."}
              </p>
              <div className="mt-[17px] flex items-center gap-[7px] text-xs font-semibold text-quaternary max-[700px]:col-start-3 max-[700px]:justify-self-end max-[700px]:mt-0 max-[700px]:text-[11px] max-[390px]:col-start-2 max-[390px]:justify-self-start max-[390px]:mt-[3px]">
                <IconCalendarEvent size={16} aria-hidden="true" className="[stroke-width:1.8]" />
                {events.length} {events.length === 1 ? "event" : "events"}
              </div>
              <a
                className="mt-[21px] block w-full max-w-[270px] overflow-hidden rounded border border-[rgba(23,23,23,0.14)] bg-foreground/[0.035] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-tertiary dark:border-[rgba(237,237,237,0.14)] dark:bg-white/[0.035] max-[1000px]:max-w-[240px] max-[700px]:hidden"
                href={activeEvent.posterUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open poster for ${activeEvent.title}`}
              >
                <Image
                  key={`${year}-${activeEvents[year] ?? 0}`}
                  src={activeEvent.posterUrl}
                  alt={activeEvent.posterAlt || `${activeEvent.title} poster`}
                  width={activeEvent.posterWidth || 800}
                  height={activeEvent.posterHeight || 1000}
                  className="animate-feature-poster-in block h-auto w-full object-cover motion-reduce:animate-none"
                  sizes="(max-width: 1000px) 240px, 270px"
                />
              </a>
            </div>

            <div className="min-w-0">
              <a
                className="sticky top-[86px] z-[12] mb-[14px] hidden h-[140px] max-w-full overflow-hidden rounded border border-[rgba(23,23,23,0.14)] bg-background shadow-[0_5px_18px_rgba(0,0,0,0.16)] dark:border-[rgba(237,237,237,0.14)] min-[701px]:hidden max-[700px]:block"
                href={activeEvent.posterUrl}
                target="_blank"
                rel="noreferrer"
                style={{ width: `${((activeEvent.posterWidth || 800) / (activeEvent.posterHeight || 1000)) * 140}px` }}
                aria-label={`Open poster for ${activeEvent.title}`}
              >
                <Image
                  key={`mobile-${year}-${activeEvents[year] ?? 0}`}
                  src={activeEvent.posterUrl}
                  alt={activeEvent.posterAlt || `${activeEvent.title} poster`}
                  width={activeEvent.posterWidth || 800}
                  height={activeEvent.posterHeight || 1000}
                  className="animate-feature-poster-in block h-full w-full object-contain motion-reduce:animate-none"
                  sizes="180px"
                />
              </a>

              <div
                className={`${revealClass(`${year}-milestones`)} transition-[opacity,filter,transform] mb-5 rounded border border-[rgba(23,23,23,0.14)] border-l-2 border-l-quaternary bg-foreground/[0.035] px-[18px] pb-4 pt-[15px] dark:border-[rgba(237,237,237,0.14)] dark:bg-white/[0.035] max-[700px]:px-[11px] max-[700px]:py-[10px]`}
                data-reveal={`${year}-milestones`}
              >
                <p className="mb-[9px] mt-0 text-[9px] font-semibold tracking-[0.09em] text-quaternary">YEAR AT A GLANCE</p>
                <div className="grid grid-cols-2 gap-5 max-[700px]:gap-[10px] max-[390px]:grid-cols-1 max-[390px]:gap-2">
                  <div className="grid min-w-0 grid-cols-1 gap-[3px]">
                    <span className="text-[9px] tracking-[0.055em] text-[#66636a] dark:text-[#a7a7a7]">EARLIEST EVENT</span>
                    <strong className="overflow-hidden text-xs font-semibold text-foreground text-ellipsis whitespace-nowrap max-[700px]:text-[11px]">{earliest.title}</strong>
                    <small className="text-[11px] text-[#66636a] dark:text-[#a7a7a7]">{earliest.date}</small>
                  </div>
                  <div className="grid min-w-0 grid-cols-1 gap-[3px] border-l border-[rgba(23,23,23,0.14)] pl-[18px] dark:border-[rgba(237,237,237,0.14)] max-[700px]:pl-[10px] max-[390px]:border-l-0 max-[390px]:border-t max-[390px]:border-[rgba(23,23,23,0.14)] max-[390px]:pl-0 max-[390px]:pt-2 dark:max-[390px]:border-[rgba(237,237,237,0.14)]">
                    <span className="text-[9px] tracking-[0.055em] text-[#66636a] dark:text-[#a7a7a7]">LATEST EVENT</span>
                    <strong className="overflow-hidden text-xs font-semibold text-foreground text-ellipsis whitespace-nowrap max-[700px]:text-[11px]">{latest.title}</strong>
                    <small className="text-[11px] text-[#66636a] dark:text-[#a7a7a7]">{latest.date}</small>
                  </div>
                </div>
              </div>

              <ol className="m-0 list-none border-t border-[rgba(23,23,23,0.14)] p-0 dark:border-[rgba(237,237,237,0.14)]" aria-label={`Events from ${year}`}>
                {events.map((event, eventIndex) => (
                  <li
                    className={`${revealClass(`${year}-event-${eventIndex}`)} group grid min-h-[148px] grid-cols-[30px_102px_minmax(0,1fr)_24px] items-center gap-5 border-b border-[rgba(23,23,23,0.14)] py-[15px] pl-[2px] pr-[14px] transition-[opacity,filter,transform,background-color,padding] hover:bg-foreground/[0.035] hover:pb-[15px] hover:pl-[7px] hover:pr-[6px] dark:border-[rgba(237,237,237,0.14)] dark:hover:bg-white/[0.035] max-[700px]:grid-cols-[20px_70px_minmax(0,1fr)_16px] max-[700px]:min-h-[108px] max-[700px]:gap-3 max-[700px]:px-[7px] max-[700px]:py-[11px] max-[700px]:pl-0 max-[700px]:hover:pl-[3px] max-[700px]:hover:pr-[3px]`}
                    data-reveal={`${year}-event-${eventIndex}`}
                    data-poster-year={year}
                    data-event-index={eventIndex}
                    style={{ transitionDelay: `${Math.min(eventIndex * 35, 175)}ms` }}
                    key={`${event.title}-${eventIndex}`}
                  >
                    <span className="self-start pt-[7px] text-[10px] tabular-nums text-[#66636a] dark:text-[#a7a7a7]">{String(eventIndex + 1).padStart(2, "0")}</span>
                    <a
                      className="group/poster relative block h-[125px] w-[102px] overflow-hidden rounded-[3px] bg-foreground/[0.035] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-tertiary max-[700px]:h-[86px] max-[700px]:w-[70px]"
                      href={event.posterUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open poster for ${event.title}`}
                    >
                      <Image
                        src={event.posterUrl}
                        alt={event.posterAlt || `${event.title} poster`}
                        width={event.posterWidth || 800}
                        height={event.posterHeight || 1000}
                        className="block h-full w-full object-cover transition-transform duration-[250ms] group-hover/poster:scale-[1.045]"
                        sizes="(max-width: 640px) 70px, 102px"
                      />
                      <span className="absolute bottom-[3px] right-[3px] grid h-[19px] w-[19px] place-items-center rounded-[2px] bg-[rgba(25,15,17,0.72)] text-white opacity-0 transition-opacity duration-[180ms] group-hover/poster:opacity-100 group-focus-visible/poster:opacity-100">
                        <IconArrowUpRight size={14} />
                      </span>
                    </a>

                    <div className="min-w-0">
                      <p className="mb-1 mt-0 text-[11px] font-semibold tracking-[0.02em] text-quaternary">{event.date}</p>
                      <h4 className="m-0 overflow-hidden text-[clamp(16px,1.5vw,19px)] font-semibold leading-[1.35] text-foreground text-ellipsis whitespace-nowrap max-[700px]:text-sm">{event.title}</h4>
                      <div className="mt-2 flex flex-wrap items-center gap-x-[18px] gap-y-[6px] text-xs text-[#66636a] dark:text-[#a7a7a7] max-[700px]:gap-x-[9px] max-[700px]:gap-y-1 max-[700px]:text-[10px]">
                        <span className="inline-flex items-center gap-[5px]">
                          {event.mode.toLocaleLowerCase() === "online" ? <IconWorld size={15} className="flex-none text-quaternary [stroke-width:1.8]" /> : <IconMapPin size={15} className="flex-none text-quaternary [stroke-width:1.8]" />}
                          {event.mode}
                        </span>
                        <span>{event.location}</span>
                      </div>
                    </div>

                    <span className="grid place-items-center text-[#66636a] transition-[color,transform] duration-[180ms] group-hover:-translate-y-[2px] group-hover:translate-x-[2px] group-hover:text-quaternary dark:text-[#a7a7a7]" aria-hidden="true">
                      <IconArrowUpRight size={18} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      })}

      {tenures.length === 0 && <p className="my-7 text-sm text-[#66636a] dark:text-[#a7a7a7]">Past events will appear here.</p>}
    </section>
  );
}

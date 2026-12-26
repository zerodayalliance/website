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
import styles from "./PastEvents.module.css";

type Tenure = { year: string; events: IEvent[] };

function getYear(event: IEvent) {
  return event.date.match(/\b(20\d{2})\b/)?.[1] ?? "Archive";
}

function dateValue(event: IEvent) {
  const value = new Date(event.date).getTime();
  return Number.isNaN(value) ? 0 : value;
}

export default function PastEvents({ data }: { data: IEvent[] }) {
  const archiveRef = useRef<HTMLElement | null>(null);
  const [motionReady, setMotionReady] = useState(false);
  const [activeEvents, setActiveEvents] = useState<Record<string, number>>({});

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

    setMotionReady(true);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add(styles.revealed);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -28px 0px" });

    elements.forEach((element) => observer.observe(element));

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
      observer.disconnect();
      activeEventObserver.disconnect();
    };
  }, [tenures.length]);

  return (
    <section
      className={`${styles.archive} ${motionReady ? styles.motionReady : ""}`}
      id="past-events"
      ref={archiveRef}
      aria-labelledby="past-events-heading"
    >
      <header className={styles.archiveHeader}>
        <div className={styles.headingGroup}>
          <p className={styles.eyebrow}><span /> ZERODAY ALLIANCE <i>/</i> EVENT ARCHIVE</p>
          <h2 id="past-events-heading"><span>Past</span> Events</h2>
          <p className={styles.introduction}>A record of the events, ideas, and people that shaped each year.</p>
        </div>

        {tenures.length > 0 && (
          <nav className={styles.yearNav} aria-label="Jump to a year">
            {tenures.map(({ year }) => (
              <a key={year} href={`#tenure-${year}`}>
                {year}<IconArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </nav>
        )}
      </header>

      <div className={styles.archiveSummary}>
        <span>PAST EVENTS <b>{String(data.length).padStart(2, "0")}</b></span>
        <span>YEAR GROUPS <b>{String(tenures.length).padStart(2, "0")}</b></span>
      </div>

      {tenures.map(({ year, events }, tenureIndex) => {
        const earliest = events[events.length - 1];
        const latest = events[0];
        const activeEvent = events[activeEvents[year] ?? 0];

        return (
          <section className={styles.tenure} id={`tenure-${year}`} key={year}>
            <div className={`${styles.tenureHeading} ${styles.reveal}`} data-reveal>
              <p className={styles.tenureLabel}>YEAR {String(tenureIndex + 1).padStart(2, "0")}</p>
              <h3>{year}</h3>
              <p className={styles.tenureDescription}>
                {tenureIndex === 0 ? "The latest year in the archive." : "Events and milestones from this year."}
              </p>
              <div className={styles.tenureCount}>
                <IconCalendarEvent size={16} aria-hidden="true" />
                {events.length} {events.length === 1 ? "event" : "events"}
              </div>
              <a
                className={styles.featurePoster}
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
                  className={styles.featurePosterImage}
                  sizes="(max-width: 700px) 58vw, 270px"
                />
              </a>
            </div>

            <div className={styles.tenureContent}>
              <div className={`${styles.milestones} ${styles.reveal}`} data-reveal>
                <p className={styles.milestoneHeading}>YEAR AT A GLANCE</p>
                <div className={styles.milestoneItems}>
                  <div className={styles.milestone}>
                    <span>EARLIEST EVENT</span>
                    <strong>{earliest.title}</strong>
                    <small>{earliest.date}</small>
                  </div>
                  <div className={styles.milestone}>
                    <span>LATEST EVENT</span>
                    <strong>{latest.title}</strong>
                    <small>{latest.date}</small>
                  </div>
                </div>
              </div>

              <ol className={styles.eventList} aria-label={`Events from ${year}`}>
                {events.map((event, eventIndex) => (
                  <li
                    className={`${styles.eventRow} ${styles.reveal}`}
                    data-reveal
                    data-poster-year={year}
                    data-event-index={eventIndex}
                    style={{ transitionDelay: `${Math.min(eventIndex * 35, 175)}ms` }}
                    key={`${event.title}-${eventIndex}`}
                  >
                    <span className={styles.eventNumber}>{String(eventIndex + 1).padStart(2, "0")}</span>
                    <a
                      className={styles.posterLink}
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
                        className={styles.poster}
                        sizes="(max-width: 640px) 70px, 102px"
                      />
                      <span className={styles.posterAction}><IconArrowUpRight size={14} /></span>
                    </a>

                    <div className={styles.eventDetails}>
                      <p className={styles.eventDate}>{event.date}</p>
                      <h4>{event.title}</h4>
                      <div className={styles.eventMeta}>
                        <span>{event.mode.toLocaleLowerCase() === "online" ? <IconWorld size={15} /> : <IconMapPin size={15} />}{event.mode}</span>
                        <span>{event.location}</span>
                      </div>
                    </div>

                    <span className={styles.rowArrow} aria-hidden="true"><IconArrowUpRight size={18} /></span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );
      })}

      {tenures.length === 0 && <p className={styles.empty}>Past events will appear here.</p>}
    </section>
  );
}

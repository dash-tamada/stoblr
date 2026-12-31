"use client";

import { useState, type CSSProperties } from "react";
import { tellRobot } from "@/robot/signal";
import win from "./window.module.css";
import css from "./dash.module.css";

type Request = {
  id: string;
  title: string;
  from: string;
  at: string;
  facts: [string, string][];
  /** Who it passes through. "You" is the step that's waiting. */
  route: string[];
  act: string;
  done: string;
  /** What the record says once you've acted. */
  log: string;
};

const MODULES: { name: string; requests: Request[] }[] = [
  {
    name: "Leave",
    requests: [
      { id: "l1", title: "Two days' leave", from: "Priya", at: "9:12 am", facts: [["Days", "Thursday and Friday"], ["Type", "Paid leave"], ["Left after this", "6 days"]], route: ["Priya", "You", "HR"], act: "Approve", done: "Approved", log: "You approved it" },
      { id: "l2", title: "Work from home, Friday", from: "Karthik", at: "9:40 am", facts: [["Day", "Friday"], ["Clock-in", "Allowed from home that day"]], route: ["Karthik", "You", "HR"], act: "Approve", done: "Approved", log: "You approved it" },
      { id: "l3", title: "Comp-off for Sunday's shoot", from: "Neha", at: "10:05 am", facts: [["Earned", "One full day, last Sunday"], ["Use it by", "90 days from then"]], route: ["Neha", "You", "HR"], act: "Approve", done: "Approved", log: "You approved it" },
    ],
  },
  {
    name: "Rooms",
    requests: [
      { id: "r1", title: "Meeting room 2, 3 to 4 pm", from: "Script team", at: "9:55 am", facts: [["For", "Episode read-through"], ["People", "6"], ["Clashes", "None"]], route: ["Script team", "You", "Calendar"], act: "Book", done: "Booked", log: "You booked the room" },
      { id: "r2", title: "Conference room, 5 to 6 pm", from: "Accounts", at: "10:20 am", facts: [["For", "Month-end check"], ["People", "4"], ["Clashes", "None"]], route: ["Accounts", "You", "Calendar"], act: "Book", done: "Booked", log: "You booked the room" },
    ],
  },
  {
    name: "Purchase orders",
    requests: [
      { id: "p1", title: "Light kit for Friday's shoot", from: "Arjun", at: "10:31 am", facts: [["Vendor", "Approved, papers checked"], ["Items", "3 lights, 3 stands"], ["Sheet", "Draft until Accounts signs"]], route: ["Arjun", "You", "Accounts", "Vendor"], act: "Approve", done: "Approved", log: "You approved it. Now with Accounts" },
      { id: "p2", title: "Backdrop cloth, 2 colours", from: "Set team", at: "10:44 am", facts: [["Vendor", "Approved, papers checked"], ["Items", "2 rolls"], ["Sheet", "Draft until Accounts signs"]], route: ["Set team", "You", "Accounts", "Vendor"], act: "Approve", done: "Approved", log: "You approved it. Now with Accounts" },
    ],
  },
  {
    name: "Visitors",
    requests: [
      { id: "v1", title: "Visitor for Arjun", from: "Reception", at: "10:52 am", facts: [["Here for", "Location scouting"], ["Photo", "Taken at the desk"], ["Arjun", "Said yes on WhatsApp"]], route: ["Reception", "You", "Arjun"], act: "Check in", done: "Checked in", log: "You checked them in" },
    ],
  },
  {
    name: "Vendor bills",
    requests: [
      { id: "b1", title: "Camera rental, October", from: "Neha", at: "9:28 am", facts: [["Vendor", "Bank details verified"], ["Against", "Purchase order on file"], ["Days billed", "4"]], route: ["Neha", "You", "Accounts", "Paid"], act: "Approve", done: "Approved", log: "You approved it. Now with Accounts" },
      { id: "b2", title: "Catering, two shoot days", from: "Priya", at: "10:12 am", facts: [["Vendor", "Bank details verified"], ["Meals", "38"]], route: ["Priya", "You", "Accounts", "Paid"], act: "Approve", done: "Approved", log: "You approved it. Now with Accounts" },
    ],
  },
  {
    name: "Service desk",
    requests: [
      { id: "s1", title: "Laptop won't start", from: "Sameer", at: "10:02 am", facts: [["Machine", "Edit bay 4"], ["Tried", "Charger and a restart"]], route: ["Sameer", "You", "IT"], act: "Assign", done: "Assigned", log: "You assigned it to IT" },
      { id: "s2", title: "Wi-Fi drops in the edit room", from: "Karthik", at: "10:37 am", facts: [["Since", "This morning"], ["Affects", "3 people"]], route: ["Karthik", "You", "IT"], act: "Assign", done: "Assigned", log: "You assigned it to IT" },
    ],
  },
];
const ALL = MODULES.reduce((n, m) => n + m.requests.length, 0);

const clock = () => {
  const d = new Date(), h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

type Line = { at: string; text: string };

export function DashScreen() {
  const [mod, setMod] = useState(0);
  const [picked, setPicked] = useState<number[]>(() => MODULES.map(() => 0));
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const [log, setLog] = useState<Record<string, Line[]>>({});

  const m = MODULES[mod];
  const r = m.requests[picked[mod]];
  const isDone = done.has(r.id);
  const waiting = ALL - done.size;
  const step = isDone ? 2 : 1;
  // the oldest thing still open in each of the other modules, starting from the one after this
  const nextUp = MODULES.map((_, i) => (mod + i) % MODULES.length).slice(1)
    .flatMap((i) => { const k = MODULES[i].requests.findIndex((q) => !done.has(q.id)); return k < 0 ? [] : [{ i, k, q: MODULES[i].requests[k] }]; })
    .slice(0, 5 - m.requests.length);
  const pick = (i: number, k: number) => {
    setMod(i);
    setPicked((p) => p.map((v, x) => (x === i ? k : v)));
  };

  const act = () => {
    const next = new Set(done);
    if (isDone) next.delete(r.id);
    else next.add(r.id);
    setDone(next);
    // the record only ever grows: undoing something adds a line, it never removes one
    setLog((l) => ({ ...l, [r.id]: [...(l[r.id] ?? []), { at: clock(), text: isDone ? "You took that back" : r.log }] }));
    if (!isDone) tellRobot("nod");
  };

  return (
    <div className={win.win} style={{ "--c": "#9a6bff" } as CSSProperties} role="group" aria-label="DASH sample day">
      <div className={win.bar}>
        <b>Waiting on you</b>
        <span aria-live="polite">{waiting ? `${waiting} of ${ALL}` : "Nothing. Go home."}</span>
      </div>
      <div className={css.app}>
        <nav className={css.rail} aria-label="DASH modules">
          {MODULES.map((x, i) => {
            const n = x.requests.filter((q) => !done.has(q.id)).length;
            return (
              <button key={x.name} type="button" aria-pressed={i === mod} onClick={() => setMod(i)}>
                <span>{x.name}</span>
                <small data-clear={!n} aria-label={n ? `${n} waiting` : "all clear"}>
                  {n || <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m2 6.400 2.700 2.700L10 3.300" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                </small>
              </button>
            );
          })}
        </nav>

        <div className={css.list} role="group" aria-label={`${m.name} requests`}>
          {m.requests.map((q, i) => (
            <button key={q.id} type="button" aria-pressed={i === picked[mod]} data-done={done.has(q.id)} onClick={() => pick(mod, i)}>
              <b>{q.title}</b>
              <small>{done.has(q.id) ? q.done : `${q.from}, ${q.at}`}</small>
            </button>
          ))}
          {nextUp.length > 0 && <p className={css.upnext}>Next up</p>}
          {nextUp.map(({ i, k, q }) => (
            <button key={q.id} type="button" className={css.other} onClick={() => pick(i, k)}>
              <b>{q.title}</b>
              <small>{MODULES[i].name}</small>
            </button>
          ))}
        </div>

        <div className={css.detail} key={r.id}>
          <p className={css.title}>{r.title}</p>
          <dl className={css.facts}>
            {r.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <ol className={css.route} aria-label="Who it goes to">
            {r.route.map((who, i) => <li key={who} data-state={i < step ? "past" : i === step ? "now" : "next"} aria-current={i === step ? "step" : undefined}><i />{who}</li>)}
          </ol>
          <div className={css.record}>
            <p>Record</p>
            <ul aria-live="polite">
              <li><time>{r.at}</time><span>{r.from} asked</span></li>
              {(log[r.id] ?? []).slice(-3).map((l, i, all) => <li key={`${(log[r.id] ?? []).length - all.length + i}`} className={css.fresh}><time>{l.at}</time><span>{l.text}</span></li>)}
            </ul>
          </div>
          <button type="button" className={`${win.go} ${isDone ? win.quiet : ""} ${css.act}`} aria-label={isDone ? `Undo: ${r.title}` : `${r.act}: ${r.title}`} onClick={act}>
            {isDone ? "Undo" : r.act}
          </button>
        </div>
      </div>
    </div>
  );
}

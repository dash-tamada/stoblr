/** Company-wide details. Change them here and every page follows. */
export const SITE = {
  name: "Stoblr",
  /** Where "Email us" goes. This is the contact already published on HyperCut's privacy page. */
  email: "dash.tamada@gmail.com",
  /** The site's own address once it has a domain, e.g. "https://example.com". Used for share links. */
  url: "",
  title: "Stoblr: the software companies run their day on",
  description:
    "DASH runs the office, HyperCut turns long videos into reels, and TM360 shows how work computers are used. Those are just a few of the products Stoblr makes.",
} as const;

export type Slug = "dash" | "hypercut" | "tm360";

export type Product = {
  slug: Slug;
  name: string;
  /** What it is, in a few words. */
  job: string;
  headline: string;
  intro: string;
  mood: "tiles" | "cut" | "scan";
  groups: { title: string; items: string[] }[];
  facts?: { label: string; value: string }[];
  /** The whole product in one paragraph. Every product page ends on it. */
  about: string;
  link?: { label: string; href: string };
};

/** The products shown on the site. Stoblr makes more than these, so no copy should count them or call them the full list. */
export const PRODUCTS: Product[] = [
  {
    slug: "dash",
    name: "DASH",
    job: "Runs the office",
    headline: "Every request in the building, in one place.",
    intro:
      "Leave, rooms, purchase orders, vendor bills, visitors, a laptop that won't start. DASH puts them in one app, sends each to the right person, and keeps a record of who decided what.",
    mood: "tiles",
    groups: [
      { title: "People", items: ["Clock in from the office, checked by location", "Leave, work from home and comp-off", "Shifts, holidays and policies", "Payroll and payslips", "Job openings and referrals"] },
      { title: "Money", items: ["Vendor sign-up with identity and bank checks", "Vendor bills, from request to payment", "Purchase orders for each branch", "Petty cash", "Software subscriptions and renewals"] },
      { title: "Work", items: ["Tasks with start and submit", "Meeting rooms by the slot", "Shooting locations", "Equipment", "Booking people for a job"] },
      { title: "The building", items: ["Service desk tickets", "Visitors at reception", "Announcements, including lobby screens", "Chat, groups and calls", "TM360 device activity, inside DASH"] },
    ],
    about:
      "DASH is one app for everything an office asks for, approves and keeps track of. People clock in, apply for leave, check their shifts and get their payslips. Vendors are verified and paid, branches raise purchase orders, and petty cash and subscriptions are tracked. Teams assign tasks and book meeting rooms, equipment, shooting locations and crew. Reception signs in visitors, the service desk takes tickets, and chat, calls and announcements are built in. It runs in any browser and has a phone app. Each person sees what their role, department and company allow, and every change is logged with who made it and when.",
    link: { label: "Sign in to DASH", href: "https://dash.tamadamedia.in" },
  },
  {
    slug: "hypercut",
    name: "HyperCut",
    job: "Turns long videos into reels",
    headline: "One long video in. A week of reels out.",
    intro:
      "HyperCut goes through the whole episode, finds the moments worth sharing, and cuts them into vertical reels and square Facebook cuts. Each one gets a title in your language and a day to go out.",
    mood: "cut",
    /* what else is in the app, after the reels: one line for each picture on the timeline */
    groups: [
      { title: "Live", items: ["Watches live channels and cuts a reel as it happens", "Every channel keeps its own logo, fonts and colours"] },
      { title: "Edit", items: ["A full editor too: delete a word and the video closes up", "Long pauses and umms come out in one go", "Subtitles in the language you ask for"] },
      { title: "Finish", items: ["Black-and-white footage, back in colour", "Clean voices and steady volume in one click", "Titles and motion templates", "Projects move to and from Premiere Pro and DaVinci Resolve"] },
    ],
    about:
      "HyperCut turns long videos into posts. Give it a full episode, an interview or a link, and it goes through the whole thing once. It leaves out the ads, intros and credits, picks the moments that stand on their own, and tells you why it chose each one. They come back as vertical reels and square Facebook cuts, opening on their best few seconds, with the speaker kept in frame and a title in your language. Check them, change what you like, then schedule them to YouTube, Facebook and Instagram, or let a queue work through a folder overnight. The same app cuts reels from live channels, colours black-and-white footage, writes subtitles and chapters, and has a full editor for Windows and Mac. You sign in with Google once an admin approves you.",
    link: { label: "Download HyperCut", href: "https://hypercut-dash8.vercel.app/" },
  },
  {
    slug: "tm360",
    name: "TM360",
    job: "Shows the workday",
    headline: "See where the hours went, hour by hour.",
    intro:
      "TM360 is a small app on each work computer and a dashboard for managers. It shows which apps and sites were used, when a computer sat idle, and how the day added up.",
    mood: "scan",
    groups: [
      { title: "The day", items: ["Apps and websites used", "Active and idle time by the hour", "Who is online now", "Alerts for long idle spells"] },
      { title: "Screenshots", items: ["Taken at the interval you set", "Blurring, if you want it", "Seen by managers only"] },
      { title: "Your rules", items: ["Mark apps productive, neutral or not", "Restrict websites", "Departments, teams and roles"] },
      { title: "Reports", items: ["Trends by person and team", "Custom reports", "PDF export", "The same data inside DASH"] },
    ],
    facts: [
      { label: "Runs on", value: "Windows and Mac computers" },
      { label: "Typing", value: "Counts key presses, never what was typed" },
      { label: "Offline", value: "Saves on the computer and sends later" },
    ],
    about:
      "TM360 shows how work computers are used. A small app on each Windows or Mac computer notes which apps and websites were used, when it was active and when it sat idle, and managers see the day hour by hour on a dashboard. You set the rules: which apps count as productive, which websites are restricted, how often screenshots are taken and whether they are blurred. It counts key presses, never what was typed. If a computer goes offline, the record is saved there and sent later. Reports show trends by person and team, export to PDF, and appear inside DASH too.",
  },
];

export const bySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

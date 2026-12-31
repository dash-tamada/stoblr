/** Company-wide details. Change them here and every page follows. */
export const SITE = {
  name: "Stoblr",
  /** Where "Email us" goes. This is the contact already published on HyperCut's privacy page. */
  email: "dash.tamada@gmail.com",
  /** The site's own address once it has a domain, e.g. "https://example.com". Used for share links. */
  url: "",
  title: "Stoblr: the software companies run their day on",
  description:
    "Stoblr makes three products: DASH to run the office, HyperCut to edit video, and TM360 to see how work computers are used.",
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
  facts: { label: string; value: string }[];
  /** The whole product in one paragraph. Every product page ends on it. */
  about: string;
  link?: { label: string; href: string };
};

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
    facts: [
      { label: "Runs on", value: "Any browser, with a phone app" },
      { label: "Who sees what", value: "Set by role, department and company" },
      { label: "Record keeping", value: "Every change logged with who and when" },
    ],
    about:
      "DASH is one app for everything an office asks for, approves and keeps track of. People clock in, apply for leave, check their shifts and get their payslips. Vendors are verified and paid, branches raise purchase orders, and petty cash and subscriptions are tracked. Teams assign tasks and book meeting rooms, equipment, shooting locations and crew. Reception signs in visitors, the service desk takes tickets, and chat, calls and announcements are built in. It runs in any browser and has a phone app. Each person sees what their role, department and company allow, and every change is logged with who made it and when.",
    link: { label: "Sign in to DASH", href: "https://dash.tamadamedia.in" },
  },
  {
    slug: "hypercut",
    name: "HyperCut",
    job: "Edits video",
    headline: "Delete the word and the video cuts itself.",
    intro:
      "HyperCut is a full video editor for Windows and Mac. Cut on a timeline, or read the transcript and take words out like you would in a document. Captions, reframing and posting are in the same app.",
    mood: "cut",
    groups: [
      { title: "Cut", items: ["Unlimited video and audio tracks", "Keyframes, speed ramps, masks and tracking", "Multicam, synced by sound", "Proxies for heavy footage"] },
      { title: "Cut by text", items: ["Delete words to cut the video", "Remove filler words and long pauses", "Captions in 25 languages, including Telugu, Hindi and Tamil", "Speech is turned into text on your own computer"] },
      { title: "Finish", items: ["Colour wheels, curves, LUTs and scopes", "Mixer, noise reduction and loudness targets", "Titles and motion templates", "Swaps projects with Premiere Pro and DaVinci Resolve by XML"] },
      { title: "Publish", items: ["Reframe to 9:16, 1:1 or 4:5 and follow the action", "Reels cut from several live sources at once", "Fonts, colours and logo saved per channel", "A posting calendar for every channel"] },
    ],
    facts: [
      { label: "Runs on", value: "Windows and Mac" },
      { label: "Access", value: "Google sign-in, approved by an admin" },
      { label: "Updates", value: "Installs new versions by itself" },
    ],
    about:
      "HyperCut is a full video editor for Windows and Mac. Cut on a timeline with as many tracks as you need, or delete words from the transcript and the video follows. It turns speech into text on your own computer, takes out filler words and long pauses, and makes captions in 25 languages, including Telugu, Hindi and Tamil. Colour, sound, titles and motion are finished in the same app, and projects move to and from Premiere Pro and DaVinci Resolve. Then it reframes the video for each channel and puts it on a posting calendar. You sign in with Google once an admin approves you, and new versions install by themselves.",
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

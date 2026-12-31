// The JSON shapes the page and the backend agree on.
// category, key_date, signup_deadline, location and amount are the same as in EmailLabel (classify.py).

export type Category = "meetup" | "subscription" | "deal" | "other";

// What you put in the calendar yourself is a kind of its own. There is no email about it
export type Kind = Category | "own";

export type Repeat = "week" | "month" | "year";
export type Reminder = "start" | "hour" | "day"; // when it starts, an hour before, or a day before

// One thing with a date: an event, a renewal or a deal from an email, or something of your own
export type Item = {
  id: string; // email id, used to ask for the whole email
  category: Kind;
  title: string; // short title
  key_date: string; // "2026-12-28". The next time, if it repeats
  time: string | null; // "18:00"
  signup_deadline: string | null; // "2027-01-10"
  location: string | null;
  amount: string | null; // as written in the email: "$17.99", "50% off"
  repeat: Repeat | null; // so far only your own ones repeat, and have a reminder
  reminder: Reminder | null;

  // What you chose for it
  in_calendar: boolean; // it is in your Google Calendar
  muted: boolean; // the brief leaves it out
  closed: boolean; // you closed its heads-up
};

export type Choice = "in_calendar" | "muted" | "closed";

// What you fill in for something of your own. The backend makes an Item of it
export type OwnEvent = Pick<
  Item,
  "title" | "key_date" | "time" | "repeat" | "reminder"
> & {
  id: string | null; // null: it is a new one
};

export type Home = {
  today: string; // the backend decides the date, not the browser
  checked_at: string | null; // "2026-12-24T08:00:00", or null before the first check
  checked_count: number; // how many new emails that check found
  items: Item[]; // not over yet, earliest first
};

// The facts that can be traced back to the email
export type Field = "key_date" | "signup_deadline" | "location" | "amount";

export type Email = {
  // Same as in data/emails.json
  id: string;
  from: string;
  date: string; // when it arrived
  subject: string;
  body: string;

  // Same as in Item, but an email that is not about a date has no key_date
  category: Category;
  title: string;
  key_date: string | null;
  time: string | null;
  signup_deadline: string | null;
  location: string | null;
  amount: string | null;

  // The words in body that each fact came from, copied exactly. null if there is no such fact
  quotes: Record<Field, string | null>;
};

// An email that was used in an answer
export type Source = {
  id: string;
  category: Category;
  subject: string;
};

export type Answer = {
  answer: string;
  sources: Source[];
};

// One question of an earlier chat, with its answer
export type Asked = {
  question: string;
  answer: Answer;
};

// An earlier chat, as it is in the list
export type ChatInfo = {
  id: string; // the thread_id
  title: string; // its first question
  asked_at: string; // the last question: "2026-12-23T20:15:00"
};

// Something you pay for again and again
export type Plan = {
  id: string; // id of the last email about it
  name: string;
  price: number; // in dollars
  every: "month" | "year";
  next_date: string; // the next payment, or the last day if it does not renew
  renews: boolean; // by itself
};

// Who you are, and what the assistant should do for you
export type Profile = {
  name: string;
  email: string; // the Gmail address
  about: string; // in your own words. The assistant reads it before it answers
  remind: Category[]; // the kinds of email that go in the brief
  brief_at: string; // "08:00"
  notify: boolean | null; // null until you have said it. The phone has to allow it too
  gmail_connected: boolean; // false when Google does not let us in any more, until you sign in again
  is_new: boolean; // until the first emails are read, and you have seen the page that waits for them
};

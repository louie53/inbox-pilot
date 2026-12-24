// The JSON shapes the page and the backend agree on.
// category, key_date, signup_deadline, location and amount are the same as in EmailLabel (classify.py).

export type Category = "meetup" | "subscription" | "deal" | "other";

// One thing with a date: an event, a renewal or a deal
export type Item = {
  id: string; // email id, used to ask for the whole email
  category: Category;
  title: string; // short title
  key_date: string; // "2026-12-28"
  time: string | null; // "18:00"
  signup_deadline: string | null; // "2027-01-10"
  location: string | null;
  amount: string | null; // as written in the email: "$17.99", "50% off"
};

export type Home = {
  today: string; // the backend decides the date, not the browser
  checked_at: string; // "2026-12-24T08:00:00"
  checked_count: number; // how many emails that check read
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

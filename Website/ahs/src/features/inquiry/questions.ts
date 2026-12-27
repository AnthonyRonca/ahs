import { roomNames } from "../../lib/inquiry";

export const questions = [
  {
    title: "What are you looking to improve?",
    note: "Show us your space. We’ll help you figure out what’s worth keeping and where to spend.",
  },
  {
    title: "How much would you like to change?",
    note: "If the layout works, we can look at what’s worth keeping before we talk about replacing it.",
  },
  {
    title: "What’s driving the change?",
    note: "Tell us what gets in the way of an ordinary day. That’s usually the best place to start.",
  },
  {
    title: "When would you like to get started?",
    note: "A rough idea is enough. If there’s a big date coming up, tell us about it in the project notes.",
  },
  {
    title: "Do you have a budget in mind?",
    note: "A ballpark figure helps us explore your options. A formal quote follows an on-site visit.",
  },
  {
    title: "Can we see the space?",
    note: "Start from the doorway so we can see the whole room. Then show us one thing you wish worked better.",
  },
  {
    title: "How can we reach you?",
    note: "We’ll review your plans together and schedule a visit before providing a formal quote.",
  },
];

export const rooms = Object.entries(roomNames);
export const scopes = [
  "Redo the entire space",
  "Change the layout or key features",
  "Update a few finishes",
  "Fix one small thing",
  "I’d like an expert opinion",
];
export const goals = [
  "The layout gets in our way",
  "We need more storage",
  "We’d like room to gather",
  "Things are wearing out",
  "We want a different look",
  "Something else",
];
export const timing = [
  "As soon as possible",
  "In the next 1–3 months",
  "In 3–6 months",
  "More than 6 months from now",
  "Just exploring for now",
];

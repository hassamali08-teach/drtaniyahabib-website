export const timeSlots = [
  { value: "morning", label: "Morning", range: "9am – 12pm" },
  { value: "afternoon", label: "Afternoon", range: "12pm – 4pm" },
  { value: "evening", label: "Evening", range: "4pm – 8pm" },
] as const;

export type TimeSlotValue = (typeof timeSlots)[number]["value"];

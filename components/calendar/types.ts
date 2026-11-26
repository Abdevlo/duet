/** The slice of a check-in the calendar needs (privacy already applied on the server). */
export type DayLog = {
  userId: number;
  date: string;
  flow: number | null;
  pain: number | null;
  symptoms: string[];
  needs: string[];
};

export type PeriodEditor = { id: number | null; start: string };

export interface ContentCard {
  id: string;
  topic: string;
  hook: string;
  script: string;
  imagePrompt: string;
  videoPrompt: string;
}

export interface DayCalendar {
  dateString: string; // e.g., "May 25, 2026"
  indianChannel: ContentCard[];
  internationalChannel: ContentCard[];
}

export interface GenerationRequest {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export interface GenerationResponse {
  calendar: DayCalendar[];
  markdown: string;
}

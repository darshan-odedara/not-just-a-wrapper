// What the playground and lessons say about a lab. Kept free of React so Astro pages can read it.
export type LabInfo = {
  /** Exactly the title the lab shows in its own header. */
  title: string;
  /** One or two plain sentences: what the lab shows. */
  summary: string;
  /** Two to four short imperative steps. */
  howToUse: string[];
  /** Two or three things to look for while using it. */
  whatToNotice: string[];
};

export type LabProps = {
  /** Lesson that hosts the lab, for labs with lesson-specific fixtures. */
  lessonId?: string;
};

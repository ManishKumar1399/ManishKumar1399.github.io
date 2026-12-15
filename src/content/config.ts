import { defineCollection, z } from 'astro:content';

// Schema for project write-up pages. `contribution` and `tradeoffs` exist as
// separate fields deliberately: the content rules (research/MANISH-PORTFOLIO-
// CONTENT-AND-PROJECT-PLAN.md) require every write-up to state Manish's own
// contribution explicitly and to name tradeoffs/open gaps honestly, rather
// than presenting every project as a flawless solo achievement.
const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    stack: z.array(z.string()),
    repoUrl: z.string().url().optional(), // omitted entirely while a repo is private or unconfirmed
    // Plain-text status shown on the project card (UX audit §5), sourced
    // from the same fact each write-up's own "Source code" line already
    // states in prose — this field doesn't change that fact, it just
    // surfaces it before the click, not only after.
    sourceStatus: z.enum(['public', 'pending-review', 'unconfirmed']),
    order: z.number(),
  }),
});

export const collections = { projects };

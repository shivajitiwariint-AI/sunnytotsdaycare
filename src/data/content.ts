// Shared (client-safe) CMS types.
export type ContentOverrides = {
  en: Record<string, unknown>;
  hi: Record<string, unknown>;
};

export type ContentDraft = { en: unknown; hi: unknown };

import { z } from "zod";

import {
  type EndpointItem,
  type EntityField,
  type EntityItem,
  JAMMY_KEYS,
  type PageItem,
  type Takeaway,
} from "@/types/work";

export const SAMPLE_IDS = ["reading", "circle", "recipe", "common"] as const;

export type SampleId = (typeof SAMPLE_IDS)[number];

const jammyKeySchema = z.enum(JAMMY_KEYS);

/** サンプルの項目は、ジャミーの理由を必ず持つ */
type WithReason<T extends { reason?: string }> = T & { reason: string };

const pageItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(30),
  purpose: z.string().min(1),
  parentId: z.string().optional(),
  kind: z.enum(["page", "list", "external"]),
  reason: z.string().min(1),
}) satisfies z.ZodType<WithReason<PageItem>>;

const entityFieldSchema = z.object({
  name: z.string().regex(/^[a-z][a-z0-9_]*$/),
  type: z.enum(["string", "number", "boolean", "date", "id"]),
  primaryKey: z.boolean(),
  foreignKey: z.string().optional(),
  required: z.boolean(),
}) satisfies z.ZodType<EntityField>;

const entityItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().regex(/^[a-z][a-z0-9_]*$/),
  label: z.string().min(1),
  fields: z.array(entityFieldSchema).min(1),
  pageIds: z.array(z.string()),
  reason: z.string().min(1),
}) satisfies z.ZodType<WithReason<EntityItem>>;

const jsonText = z.string().refine((text) => {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}, "JSON の文字列にする");

const endpointItemSchema = z.object({
  id: z.string().min(1),
  method: z.enum(["GET", "POST", "PATCH", "DELETE"]),
  path: z.string().startsWith("/"),
  purpose: z.string().min(1),
  pageIds: z.array(z.string()),
  requestExample: jsonText.optional(),
  responseExample: jsonText,
  reason: z.string().min(1),
}) satisfies z.ZodType<WithReason<EndpointItem>>;

const whyQuestionSchema = z.object({
  id: z.string().min(1),
  jammy: jammyKeySchema,
  itemId: z.string().optional(),
  question: z.string().min(1),
  answer: z.string().min(1),
});

export type WhyQuestion = z.infer<typeof whyQuestionSchema>;

const takeawaySchema = z.object({
  jammy: jammyKeySchema,
  text: z.string().min(1),
}) satisfies z.ZodType<Takeaway>;

/** ステップごとに用意する「なぜ？」の数の下限 */
const MIN_QUESTIONS_PER_STEP = 3;

export const sampleSchema = z
  .object({
    id: z.enum(SAMPLE_IDS),
    idea: z.string(),
    proposals: z.object({
      mappy: z.object({
        message: z.string().min(1),
        items: z.array(pageItemSchema).min(4).max(10),
      }),
      jenity: z.object({
        message: z.string().min(1),
        items: z.array(entityItemSchema).min(2).max(8),
      }),
      rb: z.object({
        message: z.string().min(1),
        items: z.array(endpointItemSchema).min(3).max(12),
      }),
    }),
    questions: z.array(whyQuestionSchema),
    takeaways: z.array(takeawaySchema).length(3),
  })
  .superRefine(({ proposals, questions }, ctx) => {
    const pageIds = new Set(proposals.mappy.items.map(({ id }) => id));
    const entityIds = new Set(proposals.jenity.items.map(({ id }) => id));
    const itemIds = {
      mappy: pageIds,
      jenity: entityIds,
      rb: new Set(proposals.rb.items.map(({ id }) => id)),
    };

    const missing = (
      ids: Set<string>,
      value: string,
      path: (string | number)[],
    ) => {
      if (ids.has(value)) return;
      ctx.addIssue({
        code: "custom",
        message: `指す先のない ID：${value}`,
        path,
      });
    };

    proposals.mappy.items.forEach(({ parentId }, index) => {
      if (parentId === undefined) return;
      missing(pageIds, parentId, [
        "proposals",
        "mappy",
        "items",
        index,
        "parentId",
      ]);
    });
    for (const jammy of ["jenity", "rb"] as const) {
      proposals[jammy].items.forEach((item, index) => {
        for (const pageId of item.pageIds) {
          missing(pageIds, pageId, [
            "proposals",
            jammy,
            "items",
            index,
            "pageIds",
          ]);
        }
      });
    }
    proposals.jenity.items.forEach(({ fields }, index) => {
      fields.forEach(({ foreignKey }, fieldIndex) => {
        if (foreignKey === undefined) return;
        missing(entityIds, foreignKey, [
          "proposals",
          "jenity",
          "items",
          index,
          "fields",
          fieldIndex,
          "foreignKey",
        ]);
      });
    });
    questions.forEach(({ jammy, itemId }, index) => {
      if (itemId === undefined) return;
      missing(itemIds[jammy], itemId, ["questions", index, "itemId"]);
    });

    for (const jammy of JAMMY_KEYS) {
      const count = questions.filter(
        (question) => question.jammy === jammy,
      ).length;
      if (count >= MIN_QUESTIONS_PER_STEP) continue;
      ctx.addIssue({
        code: "custom",
        message: `${jammy} の「なぜ？」が ${MIN_QUESTIONS_PER_STEP} つより少ない`,
        path: ["questions"],
      });
    }
  });

export type Sample = z.infer<typeof sampleSchema>;

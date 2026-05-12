import { describe, expect, it } from "vitest";
import { createPostSchema, onboardingSchema, preferencesSchema } from "@/lib/validation";

describe("form validation", () => {
  it("requires every post to target a subspace", () => {
    expect(
      createPostSchema.safeParse({
        title: "A valid study question title",
        postType: "question",
        subspaceId: "",
        body: "{}",
      }).success,
    ).toBe(false);
  });

  it("accepts multi-subject onboarding", () => {
    expect(
      onboardingSchema.safeParse({
        preparingFor: "SSC",
        board: "Dhaka",
        group: "Science",
        subjects: ["Math", "Physics"],
      }).success,
    ).toBe(true);
  });

  it("accepts compact low-data preferences", () => {
    expect(
      preferencesSchema.safeParse({
        theme: "dark",
        compactMode: true,
        lowDataMode: true,
        autoplayEmbeds: false,
        reduceMotion: false,
        feedDefaultSort: "best",
        contentDensity: "compact",
      }).success,
    ).toBe(true);
  });
});


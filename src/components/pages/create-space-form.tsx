"use client";

import { Plus, X } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CustomMultiSelect, FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { DEFAULT_SPACE_NAMES, SUBJECTS } from "@/lib/constants";
import { createSpaceAction } from "@/lib/actions/content";

const visibilityOptions = [
  { value: "public", label: "Public" },
  { value: "restricted", label: "Restricted" },
  { value: "private", label: "Private" },
];

const postingModeOptions = [
  { value: "open", label: "Open" },
  { value: "approval_required", label: "Approval required" },
  { value: "mods_only", label: "Mods only" },
];

const joinModeOptions = [
  { value: "open", label: "Open" },
  { value: "request_required", label: "Request required" },
  { value: "invite_only", label: "Invite only" },
];

export function CreateSpaceForm({ categoryOptions }: { categoryOptions: string[] }) {
  const safeCategoryOptions = useMemo(
    () =>
      categoryOptions.length
        ? categoryOptions.filter((item): item is (typeof DEFAULT_SPACE_NAMES)[number] =>
            DEFAULT_SPACE_NAMES.includes(item as (typeof DEFAULT_SPACE_NAMES)[number]),
          )
        : [...DEFAULT_SPACE_NAMES],
    [categoryOptions],
  );
  const [categories, setCategories] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [visibility, setVisibility] = useState("public");
  const [postingMode, setPostingMode] = useState("open");
  const [joinMode, setJoinMode] = useState("open");
  const [joinQuestions, setJoinQuestions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const showJoinQuestions = visibility === "private" || joinMode === "request_required";

  function submit(event: FormEvent<HTMLFormElement>) {
    if (!categories.length || !subjects.length) {
      event.preventDefault();
      setError("Choose at least one category and one subject tag.");
      return;
    }
    if (showJoinQuestions && joinQuestions.some((item) => item.trim().length > 0 && item.trim().length < 3)) {
      event.preventDefault();
      setError("Join questions must be at least 3 characters.");
      return;
    }
    setError(null);
  }

  return (
    <form
      action={createSpaceAction}
      onSubmit={submit}
      className="mx-auto grid w-full max-w-[680px] gap-4 px-3 py-4 md:px-0"
    >
      <div className="grid gap-1 border-b border-line pb-3">
        <h1 className="text-lg font-semibold">Create subspace</h1>
        <p className="text-sm leading-5 text-muted">
          Set the community rules, access, and discovery tags before inviting members.
        </p>
      </div>

      {error ? (
        <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
      ) : null}

      <FieldLabel>
        Name
        <Input name="name" required minLength={3} maxLength={60} placeholder="Example: HSC Biology" />
      </FieldLabel>

      <FieldLabel>
        Description
        <Textarea name="description" required minLength={20} maxLength={500} placeholder="What belongs here, and who should join?" />
      </FieldLabel>

      <div className="grid gap-3 sm:grid-cols-2">
        <FieldLabel>
          Categories
          <CustomMultiSelect
            name="categories"
            label="Categories"
            options={safeCategoryOptions}
            selected={categories}
            onChange={setCategories}
            max={3}
            placeholder="Choose up to 3"
          />
        </FieldLabel>
        <FieldLabel>
          Subject tags
          <CustomMultiSelect
            name="subjectTags"
            label="Subject tags"
            options={SUBJECTS}
            selected={subjects}
            onChange={setSubjects}
            max={8}
            placeholder="Choose up to 8"
          />
        </FieldLabel>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <FieldLabel>
          Visibility
          <Select name="visibility" value={visibility} onChange={(event) => setVisibility(event.target.value)}>
            {visibilityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel>
          Posting mode
          <Select name="postingMode" value={postingMode} onChange={(event) => setPostingMode(event.target.value)}>
            {postingModeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel>
          Join mode
          <Select name="joinMode" value={joinMode} onChange={(event) => setJoinMode(event.target.value)}>
            {joinModeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FieldLabel>
      </div>

      {showJoinQuestions ? (
        <section className="grid gap-2 rounded-md bg-surface p-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold">Join questions</h2>
              <p className="mt-0.5 text-xs text-muted">Optional screening questions, maximum 5.</p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={joinQuestions.length >= 5}
              onClick={() => setJoinQuestions((current) => [...current, ""])}
            >
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </div>
          {joinQuestions.map((question, index) => (
            <div key={index} className="flex min-w-0 gap-2">
              <Input
                name="joinQuestions"
                value={question}
                onChange={(event) =>
                  setJoinQuestions((current) =>
                    current.map((item, itemIndex) => (itemIndex === index ? event.target.value.slice(0, 160) : item)),
                  )
                }
                placeholder={`Question ${index + 1}`}
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`Remove question ${index + 1}`}
                onClick={() => setJoinQuestions((current) => current.filter((_, itemIndex) => itemIndex !== index))}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </section>
      ) : null}

      <Button type="submit" variant="primary" className="w-full sm:w-fit">
        Create subspace
      </Button>
    </form>
  );
}

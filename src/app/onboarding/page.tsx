import { completeOnboardingAction } from "@/lib/actions/auth";
import { BOARDS, GROUPS, PREPARING_FOR, SUBJECTS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { FieldLabel, Select } from "@/components/ui/input";

export default function OnboardingPage() {
  return (
    <main className="min-h-dvh bg-bg px-4 py-6 text-text">
      <form action={completeOnboardingAction} className="mx-auto grid max-w-2xl gap-4 rounded-card border border-line bg-panel p-4">
        <div>
          <h1 className="text-xl font-semibold">Set up your Qsouce feed</h1>
          <p className="mt-1 text-sm text-muted">
            Choose your exam path and subjects. Qsouce will auto-follow matching subspaces.
          </p>
        </div>
        <FieldLabel>
          Preparing for
          <Select name="preparingFor" defaultValue="SSC" required>
            {PREPARING_FOR.map((item) => <option key={item}>{item}</option>)}
          </Select>
        </FieldLabel>
        <div className="grid gap-3 sm:grid-cols-2">
          <FieldLabel>
            Board or stream
            <Select name="board" defaultValue="Dhaka" required>
              {BOARDS.map((item) => <option key={item}>{item}</option>)}
            </Select>
          </FieldLabel>
          <FieldLabel>
            Group
            <Select name="group" defaultValue="Science" required>
              {GROUPS.map((item) => <option key={item}>{item}</option>)}
            </Select>
          </FieldLabel>
        </div>
        <fieldset className="rounded-md border border-line bg-bg-soft p-3">
          <legend className="px-1 text-sm font-semibold">Subjects</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {SUBJECTS.map((subject) => (
              <label key={subject} className="flex items-center gap-2 rounded-md border border-line bg-panel px-2 py-2 text-sm">
                <input name="subjects" type="checkbox" value={subject} defaultChecked={["Math", "Physics", "ICT"].includes(subject)} />
                <span>{subject}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Button type="submit" variant="primary">Finish onboarding</Button>
      </form>
    </main>
  );
}


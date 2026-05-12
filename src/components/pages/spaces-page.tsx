import Link from "next/link";
import { PageHeader } from "@/components/pages/page-header";
import { Button, LinkButton } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { requestJoinAction } from "@/lib/actions/content";
import { getSpaces, getSubspaces } from "@/lib/server/queries";
import { compactNumber } from "@/lib/utils";

export async function SpacesPage() {
  const [spaces, subspaces] = await Promise.all([getSpaces(), getSubspaces()]);

  return (
    <div>
      <PageHeader
        title="Spaces"
        description="Default study spaces and student-run subspaces."
        actions={<LinkButton href="/create/space" variant="primary" size="sm">Create subspace</LinkButton>}
      />
      <section className="grid gap-2 px-3 py-3 md:px-0">
        <h2 className="text-sm font-semibold">Default spaces</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {spaces.map((space) => (
            <Link
              key={space.id}
              href={`/search?type=spaces&q=${encodeURIComponent(space.name)}`}
              className="rounded-card border border-line bg-panel p-3 transition-colors duration-150 hover:bg-panel-strong"
            >
              <p className="text-sm font-semibold">{space.name}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{space.description}</p>
              <p className="mt-2 text-xs text-muted">
                {compactNumber(space.memberCount)} members - {space.subspaceCount} subspaces
              </p>
            </Link>
          ))}
        </div>
      </section>
      <section className="grid gap-2 px-3 pb-6 md:px-0">
        <h2 className="text-sm font-semibold">Subspaces</h2>
        {subspaces.map((subspace) => (
          <article
            key={subspace.id}
            className="rounded-card border border-line bg-panel p-3"
          >
            <div className="flex min-w-0 gap-3">
              <Link
                href={`/s/${subspace.slug}`}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-line bg-bg-soft text-xs font-bold text-accent-strong"
              >
                {subspace.icon}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/s/${subspace.slug}`} className="font-semibold hover:text-accent-strong">
                  {subspace.name}
                </Link>
                <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">{subspace.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {subspace.categories.map((category) => (
                    <span key={category} className="rounded-sm border border-line px-1.5 py-0.5 text-[11px] text-muted">
                      {category}
                    </span>
                  ))}
                </div>
              </div>
              {subspace.joinMode === "request_required" ? (
                <details className="shrink-0">
                  <summary className="cursor-pointer rounded-md border border-line px-3 py-1.5 text-xs text-text">
                    Request
                  </summary>
                  <form action={requestJoinAction} className="absolute right-3 z-10 mt-2 grid w-[min(320px,calc(100vw-24px))] gap-2 rounded-md border border-line bg-panel p-3 shadow-lg shadow-black/30">
                    <input type="hidden" name="subspaceId" value={subspace.id} />
                    {subspace.joinQuestions.map((question, index) => (
                      <label key={question} className="grid gap-1 text-xs text-muted">
                        {question}
                        <Textarea
                          name={`answer-${index}`}
                          required
                          className="min-h-16"
                        />
                      </label>
                    ))}
                    <Button type="submit" variant="primary" size="sm">Submit request</Button>
                  </form>
                </details>
              ) : (
                <LinkButton href={`/s/${subspace.slug}`} size="sm">Open</LinkButton>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

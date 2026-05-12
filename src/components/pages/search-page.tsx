import Link from "next/link";
import { Search } from "lucide-react";
import { PostList } from "@/components/posts/post-list";
import { FieldLabel, Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { searchAll } from "@/lib/server/queries";
import { compactNumber } from "@/lib/utils";

export async function SearchPage({
  query,
  type,
}: {
  query: string;
  type: string;
}) {
  const results = await searchAll(query, type);

  return (
    <div>
      <div className="border-b border-line bg-bg px-3 py-3 md:px-0">
        <h1 className="text-lg font-semibold">Search</h1>
        <form className="mt-3 grid gap-2 rounded-card border border-line bg-panel p-3" action="/search">
          <FieldLabel>
            Search Qsouce
            <Input name="q" defaultValue={query} placeholder="posts, subspaces, users, resources" />
          </FieldLabel>
          <div className="grid gap-2 sm:grid-cols-4">
            <FieldLabel>
              Type
              <Select name="type" defaultValue={type}>
                <option value="all">All</option>
                <option value="posts">Posts</option>
                <option value="subspaces">Subspaces</option>
                <option value="users">Users</option>
                <option value="resources">Resources</option>
                <option value="spaces">Spaces</option>
              </Select>
            </FieldLabel>
            <FieldLabel>
              Space
              <Input name="space" placeholder="Any" />
            </FieldLabel>
            <FieldLabel>
              Date
              <Select name="date">
                <option>Any time</option>
                <option>Past day</option>
                <option>Past week</option>
                <option>Past month</option>
              </Select>
            </FieldLabel>
            <FieldLabel>
              Sort
              <Select name="sort">
                <option>Relevance</option>
                <option>New</option>
                <option>Top</option>
              </Select>
            </FieldLabel>
          </div>
          <Button type="submit" variant="primary" className="justify-self-start">
            <Search className="h-4 w-4" />
            Search
          </Button>
        </form>
      </div>
      <div className="grid gap-4 px-3 py-3 md:px-0">
        {results.posts.length ? (
          <section>
            <h2 className="mb-2 text-sm font-semibold">Posts</h2>
            <PostList posts={results.posts} />
          </section>
        ) : null}
        {results.resources.length ? (
          <section>
            <h2 className="mb-2 text-sm font-semibold">Resources</h2>
            <PostList posts={results.resources} />
          </section>
        ) : null}
        {results.subspaces.length ? (
          <section className="grid gap-2">
            <h2 className="text-sm font-semibold">Subspaces</h2>
            {results.subspaces.map((subspace) => (
              <Link key={subspace.id} href={`/s/${subspace.slug}`} className="rounded-card border border-line bg-panel p-3 hover:bg-panel-strong">
                <p className="text-sm font-semibold">{subspace.name}</p>
                <p className="mt-1 text-xs text-muted">{compactNumber(subspace.memberCount)} members - {subspace.description}</p>
              </Link>
            ))}
          </section>
        ) : null}
        {results.users.length ? (
          <section className="grid gap-2">
            <h2 className="text-sm font-semibold">Users</h2>
            {results.users.map((user) => (
              <Link key={user.id} href={`/profile/${user.username}`} className="rounded-card border border-line bg-panel p-3 hover:bg-panel-strong">
                <p className="text-sm font-semibold">{user.displayName}</p>
                <p className="mt-1 text-xs text-muted">@{user.username} - {compactNumber(user.aura)} Aura</p>
              </Link>
            ))}
          </section>
        ) : null}
        {results.spaces.length ? (
          <section className="grid gap-2">
            <h2 className="text-sm font-semibold">Spaces</h2>
            {results.spaces.map((space) => (
              <div key={space.id} className="rounded-card border border-line bg-panel p-3">
                <p className="text-sm font-semibold">{space.name}</p>
                <p className="mt-1 text-xs text-muted">{space.description}</p>
              </div>
            ))}
          </section>
        ) : null}
        {!query ? (
          <p className="rounded-card border border-line bg-panel p-6 text-center text-sm text-muted">
            Search supports posts, subspaces, users, resources, flairs, subjects, and spaces.
          </p>
        ) : null}
      </div>
    </div>
  );
}

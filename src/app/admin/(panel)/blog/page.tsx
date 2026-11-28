import Link from "next/link";
import { Edit, PenLine, Plus, Star, Trash2, Upload, TriangleAlert } from "lucide-react";
import { listAdminPosts } from "@/lib/blog";
import { deleteBlogPostAction, importStarterPostsAction } from "@/app/admin/actions";
import { isPrerenderAbort } from "@/lib/prerender";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";

export const instant = false;

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string; imported?: string }>;
}) {
  const { saved, deleted, imported } = await searchParams;

  let posts: Awaited<ReturnType<typeof listAdminPosts>> = [];
  let dbError = false;
  try {
    posts = await listAdminPosts();
  } catch (error) {
    if (!isPrerenderAbort(error)) console.error("[sunrise] blog list failed →", error);
    dbError = true;
  }

  const published = posts.filter((p) => p.published).length;
  const drafts = posts.length - published;

  return (
    <div>
      <AdminPageHeader
        title="Blog"
        subtitle="Articles shown on /blog and teased on the home page — bilingual, image and category included."
        action={
          <Link href="/admin/blog/new" className="inline-flex items-center gap-2 rounded-2xl bg-tang px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-white shadow-lg shadow-tang/25 transition-all hover:bg-tang-dark">
            <Plus size={16} strokeWidth={2.6} /> New article
          </Link>
        }
      />

      {(saved || deleted || imported !== undefined) && (
        <div className="mb-4 rounded-2xl border border-leaf/30 bg-leaf-soft px-4 py-3 text-sm font-bold text-leaf-dark">
          {saved ? "Article saved." : deleted ? "Article deleted." : `Imported ${imported} starter article(s).`}
        </div>
      )}

      {dbError ? (
        <div className="rounded-3xl border border-berry/30 bg-white p-6 text-sm text-ink-soft">
          <p className="flex items-center gap-2 font-lato font-black text-berry-dark"><TriangleAlert size={18} /> Can&apos;t load articles</p>
          <p className="mt-1">Start MySQL in XAMPP and reload this page.</p>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-3 text-[11px] font-bold text-ink-soft">
            <span className="rounded-full bg-white px-3 py-1.5 ring-1 ring-ink/10">{posts.length} article(s)</span>
            <span className="rounded-full bg-leaf-soft px-3 py-1.5 text-leaf-dark ring-1 ring-leaf/20">{published} published</span>
            {drafts > 0 && <span className="rounded-full bg-sun-soft px-3 py-1.5 text-yellow-800 ring-1 ring-sun/40">{drafts} draft(s)</span>}
            {posts.length === 0 && (
              <form action={importStarterPostsAction} className="ml-auto">
                <button type="submit" className="inline-flex items-center gap-2 rounded-2xl border-2 border-night px-4 py-2.5 font-lato text-[11px] font-black uppercase tracking-widest text-night transition-all hover:bg-night hover:text-sun">
                  <Upload size={15} /> Import the 3 starter articles
                </button>
              </form>
            )}
          </div>

          <div className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-sm">
            {posts.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <PenLine size={36} className="mx-auto text-ink/20" />
                <p className="mt-3 font-lato font-black text-ink">No articles yet</p>
                <p className="mx-auto mt-1 max-w-sm text-sm text-ink-soft">Write your first story, or import the starter set to see how the blog looks.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-cream text-[10px] font-black uppercase tracking-[0.18em] text-ink-soft">
                    <tr>
                      <th className="px-6 py-3">Article</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/5">
                    {posts.map((post) => (
                      <tr key={post.id} className="transition-colors hover:bg-cream/60">
                        <td className="max-w-md px-6 py-3.5">
                          <Link href={`/blog/${post.slug}`} target="_blank" className="block font-bold leading-snug text-ink hover:text-tang-dark">
                            {post.titleEn}
                          </Link>
                          <span className="mt-0.5 block truncate font-mono text-[10px] text-ink-soft">/{post.slug}</span>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-bold text-ink-soft">{post.category}</td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-ink-soft">{post.date}</td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-widest ${
                            post.published ? "bg-leaf-soft text-leaf-dark" : "bg-sun-soft text-yellow-800"
                          }`}>
                            {post.published ? "Published" : "Draft"}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              href={`/admin/blog/${post.id}`}
                              aria-label={`Edit ${post.titleEn}`}
                              className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink/10 text-ink-soft transition-all hover:border-tang hover:bg-tang-soft hover:text-tang-dark"
                            >
                              <Edit size={16} />
                            </Link>
                            <form action={deleteBlogPostAction}>
                              <input type="hidden" name="id" value={post.id} />
                              <ConfirmSubmit
                                message={`Delete “${post.titleEn}”? This cannot be undone.`}
                                ariaLabel={`Delete ${post.titleEn}`}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink/10 text-ink-soft transition-all hover:border-berry hover:bg-berry-soft hover:text-berry-dark"
                              >
                                <Trash2 size={16} />
                              </ConfirmSubmit>
                            </form>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <p className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-ink-soft">
            <Star size={13} className="fill-sun text-sun" /> Published articles appear on the live blog; drafts stay hidden until you flip the switch.
          </p>
        </>
      )}
    </div>
  );
}

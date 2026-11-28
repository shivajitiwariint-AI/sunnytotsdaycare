"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import {
  clearAdminSession,
  requireAdmin,
  setAdminSession,
  validAdminCredentials,
} from "@/lib/admin-auth";
import { isPlainObject } from "@/lib/merge";
import {
  resetContentSection,
  resetPageContent,
  saveContentSection,
  saveSiteSettings,
} from "@/lib/content";
import {
  deleteMessage,
  deleteProduct,
  deleteSubscriber,
  saveProduct,
  setMessageStatus,
  setOrderStatus,
  validateProduct,
  MESSAGE_STATUSES,
  ORDER_STATUSES,
  type OrderStatus,
  type ProductInput,
} from "@/lib/admin-write";
import { slugify } from "@/lib/slug";
import {
  deleteBlogPost,
  importStarterPosts,
  saveBlogPost,
  validateBlogPost,
  type BlogPostInput,
} from "@/lib/blog";
import { CONTENT_PAGES, getContentPage } from "@/data/admin-pages";
import type { ProductCategory } from "@/data/products";
import type { PostCategory } from "@/data/site";

export type ActionState = { ok: boolean; message: string };

const succeed = (message: string): ActionState => ({ ok: true, message });
const fail = (error: unknown): ActionState => ({
  ok: false,
  message: error instanceof Error ? error.message : String(error),
});

/* ── auth ─────────────────────────────────────────────── */

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!validAdminCredentials(email, password)) {
    return { ok: false, message: "That email and password don't match. Check the .env.local values." };
  }
  await setAdminSession(email.trim().toLowerCase());
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearAdminSession();
  redirect("/admin/login");
}

/* ── orders ───────────────────────────────────────────── */

export async function updateOrderAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "placed") as OrderStatus;
  const note = String(formData.get("adminNote") ?? "").slice(0, 2000);
  if (!Number.isInteger(id) || id <= 0) redirect("/admin/orders");
  if (!ORDER_STATUSES.includes(status)) redirect(`/admin/orders/${id}`);
  try {
    await setOrderStatus(id, status, note);
  } catch (error) {
    console.error("[sunrise] order update failed →", error);
  }
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  redirect(`/admin/orders/${id}?saved=1`);
}

/* ── products ─────────────────────────────────────────── */

export async function saveProductAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const rawId = Number(formData.get("id"));
  const input: ProductInput = {
    id: Number.isInteger(rawId) && rawId > 0 ? rawId : undefined,
    slug: slugify(String(formData.get("slug") ?? "")),
    nameEn: String(formData.get("nameEn") ?? ""),
    nameHi: String(formData.get("nameHi") ?? ""),
    descriptionEn: String(formData.get("descriptionEn") ?? ""),
    descriptionHi: String(formData.get("descriptionHi") ?? ""),
    category: String(formData.get("category") ?? "play") as ProductCategory,
    priceInr: Number(formData.get("priceInr")),
    stock: Math.round(Number(formData.get("stock"))),
    image: String(formData.get("image") ?? "").trim(),
    badgeEn: String(formData.get("badgeEn") ?? ""),
    badgeHi: String(formData.get("badgeHi") ?? ""),
  };
  const validationError = validateProduct(input);
  if (validationError) return { ok: false, message: validationError };

  try {
    await saveProduct(input);
  } catch (error) {
    return fail(error);
  }
  revalidatePath("/admin/products");
  redirect(`/admin/products?saved=1`);
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id > 0) await deleteProduct(id);
  revalidatePath("/admin/products");
  redirect("/admin/products?deleted=1");
}

/* ── messages ─────────────────────────────────────────── */

export async function setMessageStatusAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "new");
  if (Number.isInteger(id) && id > 0 && MESSAGE_STATUSES.includes(status as (typeof MESSAGE_STATUSES)[number])) {
    try {
      await setMessageStatus(id, status);
    } catch (error) {
      console.error("[sunrise] message status failed →", error);
    }
  }
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/admin/messages");
}

export async function deleteMessageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id > 0) await deleteMessage(id);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/admin/messages");
}

/* ── subscribers ──────────────────────────────────────── */

export async function deleteSubscriberAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id > 0) await deleteSubscriber(id);
  revalidatePath("/admin/subscribers");
  redirect("/admin/subscribers");
}

/* ── page content CMS ─────────────────────────────────── */

function validSection(pageKey: string, sectionKey: string) {
  const page = getContentPage(pageKey);
  return page?.sections.some((section) => section.key === sectionKey) ?? false;
}

export async function saveContentAction(
  pageKey: string,
  sectionKey: string,
  en: unknown,
  hi: unknown,
): Promise<ActionState> {
  await requireAdmin();
  if (!validSection(pageKey, sectionKey)) return { ok: false, message: "Unknown section." };
  if (!isPlainObject(en) && !Array.isArray(en)) return { ok: false, message: "English content is malformed." };
  if (!isPlainObject(hi) && !Array.isArray(hi)) return { ok: false, message: "Hindi content is malformed." };

  try {
    await saveContentSection(pageKey, sectionKey, en, hi);
    updateTag("site-content");
    return succeed("Saved — the live site now shows this copy.");
  } catch (error) {
    return fail(error);
  }
}

export async function resetContentAction(
  pageKey: string,
  sectionKey: string,
): Promise<ActionState> {
  await requireAdmin();
  if (!validSection(pageKey, sectionKey)) return { ok: false, message: "Unknown section." };

  try {
    await resetContentSection(pageKey, sectionKey);
    updateTag("site-content");
    return succeed("Restored the original copy.");
  } catch (error) {
    return fail(error);
  }
}

export async function resetPageAction(pageKey: string): Promise<ActionState> {
  await requireAdmin();
  if (!CONTENT_PAGES.some((page) => page.key === pageKey)) {
    return { ok: false, message: "Unknown page." };
  }

  try {
    await resetPageContent(pageKey);
    updateTag("site-content");
    return succeed("Every section on this page was restored.");
  } catch (error) {
    return fail(error);
  }
}

/* ── settings / fees ──────────────────────────────────── */

export async function saveSettingsAction(patch: unknown): Promise<ActionState> {
  await requireAdmin();
  if (!isPlainObject(patch)) return { ok: false, message: "Settings payload is malformed." };

  try {
    await saveSiteSettings(patch);
    updateTag("site-settings");
    return succeed("Saved — the live site now uses these values.");
  } catch (error) {
    return fail(error);
  }
}

/* ── blog ─────────────────────────────────────────────── */

export async function saveBlogPostAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const rawId = Number(formData.get("id"));
  const input: BlogPostInput = {
    id: Number.isInteger(rawId) && rawId > 0 ? rawId : undefined,
    slug: slugify(String(formData.get("slug") ?? "")),
    category: String(formData.get("category") ?? "News") as PostCategory,
    image: String(formData.get("image") ?? "").trim(),
    titleEn: String(formData.get("titleEn") ?? ""),
    titleHi: String(formData.get("titleHi") ?? ""),
    excerptEn: String(formData.get("excerptEn") ?? ""),
    excerptHi: String(formData.get("excerptHi") ?? ""),
    date: String(formData.get("date") ?? ""),
    readTime: String(formData.get("readTime") ?? ""),
    bodyEn: String(formData.get("bodyEn") ?? ""),
    bodyHi: String(formData.get("bodyHi") ?? ""),
    published: formData.get("published") === "on",
  };
  const validationError = validateBlogPost(input);
  if (validationError) return { ok: false, message: validationError };

  try {
    await saveBlogPost(input);
  } catch (error) {
    return fail(error);
  }
  updateTag("blog-posts");
  revalidatePath("/blog");
  revalidatePath("/");
  redirect("/admin/blog?saved=1");
}

export async function deleteBlogPostAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("id"));
  if (Number.isInteger(id) && id > 0) await deleteBlogPost(id);
  updateTag("blog-posts");
  revalidatePath("/blog");
  revalidatePath("/");
  redirect("/admin/blog?deleted=1");
}

export async function importStarterPostsAction(): Promise<void> {
  await requireAdmin();
  let imported = 0;
  try {
    imported = await importStarterPosts();
  } catch (error) {
    console.error("[sunrise] starter posts import failed →", error);
  }
  updateTag("blog-posts");
  redirect(`/admin/blog?imported=${imported}`);
}

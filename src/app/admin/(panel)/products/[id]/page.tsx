import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAdminProduct } from "@/lib/admin-data";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ProductForm from "@/components/admin/ProductForm";

export const instant = false;
export const metadata: Metadata = { title: "Edit Product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const product = await getAdminProduct(id);
  if (!product) notFound();

  return (
    <div>
      <AdminPageHeader title={`Edit · ${product.nameEn}`} subtitle={`/shop/${product.slug}`} />
      <ProductForm product={product} />
    </div>
  );
}

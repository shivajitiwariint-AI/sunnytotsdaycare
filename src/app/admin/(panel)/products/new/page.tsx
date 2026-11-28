import type { Metadata } from "next";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import ProductForm from "@/components/admin/ProductForm";

export const instant = false;
export const metadata: Metadata = { title: "New Product" };

export default function NewProductPage() {
  return (
    <div>
      <AdminPageHeader title="New product" subtitle="Add a new item to the Sunrise shop catalogue." />
      <ProductForm />
    </div>
  );
}

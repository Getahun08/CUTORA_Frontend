"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/use-api";
import { platformApi } from "@/lib/api/endpoints";
import type { Category } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { PlusIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";

export default function PlatformCategoriesPage() {
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState("");

  const { data, isLoading, refetch } = useApi(() => platformApi.getCategories(), []);
  const categories: Category[] = data?.results ?? [];

  function openCreate() {
    setEditing(null);
    setName("");
    setShowForm(true);
  }

  function openEdit(cat: Category) {
    setEditing(cat);
    setName(cat.name);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) {
      await platformApi.updateCategory(editing.id, { name });
    } else {
      await platformApi.createCategory({ name });
    }
    setShowForm(false);
    refetch();
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category? Styles in it will become uncategorized.")) return;
    await platformApi.deleteCategory(id);
    refetch();
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="Categories" />
        <Button onClick={openCreate}><PlusIcon className="mr-2 h-4 w-4" />Add Category</Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>
      ) : (
        <div className="mt-6 space-y-2">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between rounded-lg border border-gray-200 bg-surface p-4">
              <div>
                <h3 className="font-medium text-gray-900">{cat.name}</h3>
                <p className="mt-1 text-xs text-gray-400">{cat.slug}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(cat)} className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                  <PencilIcon className="h-4 w-4" />
                </button>
                <button onClick={() => handleDelete(cat.id)} className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600">
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? "Edit Category" : "New Category"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit">{editing ? "Update" : "Create"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

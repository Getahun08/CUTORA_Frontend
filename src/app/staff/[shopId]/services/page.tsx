"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { PlusIcon, PencilIcon, TrashIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";

export default function ServicesManagementPage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", duration_min: "30", price: "0", currency: "ETB" });

  const { data: services, isLoading, refetch } = useApi(() => shopAdminApi.getServices(shopId), [shopId]);

  const handleSave = async () => {
    try {
      if (editId) {
        await shopAdminApi.updateService(shopId, editId, {
          name: form.name,
          duration_min: Number(form.duration_min),
          price: form.price,
          currency: form.currency,
        });
        toast.success("Service updated");
      } else {
        await shopAdminApi.createService(shopId, {
          name: form.name,
          duration_min: Number(form.duration_min),
          price: form.price,
          currency: form.currency,
        });
        toast.success("Service created");
      }
      setShowForm(false);
      setEditId(null);
      setForm({ name: "", duration_min: "30", price: "0", currency: "ETB" });
      refetch();
    } catch {
      toast.error("Failed to save service");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await shopAdminApi.deleteService(shopId, id);
      toast.success("Service deleted");
      refetch();
    } catch {
      toast.error("Failed to delete service");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="Services" />
        <Button size="sm" onClick={() => { setEditId(null); setForm({ name: "", duration_min: "30", price: "0", currency: "ETB" }); setShowForm(true); }}>
          <PlusIcon className="h-4 w-4" /> Add Service
        </Button>
      </div>

      <div className="mt-6 divide-y rounded-xl border bg-surface">
        {services?.map((s) => (
          <div key={s.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium text-gray-900">{s.name}</p>
              <p className="text-sm text-gray-500">{s.duration_min} min</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-semibold">{s.currency} {s.price}</span>
              <Button size="sm" variant="ghost" onClick={() => {
                setEditId(s.id);
                setForm({ name: s.name, duration_min: String(s.duration_min), price: s.price, currency: s.currency });
                setShowForm(true);
              }}>
                <PencilIcon className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => handleDelete(s.id)}>
                <TrashIcon className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editId ? "Edit Service" : "Add Service"}>
        <div className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Duration (minutes)" type="number" value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} />
          <Input label="Price" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <Input label="Currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

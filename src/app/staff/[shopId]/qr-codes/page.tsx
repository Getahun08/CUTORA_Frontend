"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { PlusIcon, ArrowDownTrayIcon, TrashIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";

export default function QRCodesPage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const [showCreate, setShowCreate] = useState(false);
  const [label, setLabel] = useState("");

  const { data: qrCodes, isLoading, refetch } = useApi(() => shopAdminApi.getQRCodes(shopId), [shopId]);

  const handleCreate = async () => {
    try {
      await shopAdminApi.createQRCode(shopId, { label });
      toast.success("QR code created");
      setShowCreate(false);
      setLabel("");
      refetch();
    } catch {
      toast.error("Failed to create QR code");
    }
  };

  const handleDelete = async (qrId: string) => {
    try {
      await shopAdminApi.deleteQRCode(shopId, qrId);
      toast.success("QR code revoked");
      refetch();
    } catch {
      toast.error("Failed to revoke QR code");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="QR Codes" />
        <Button size="sm" onClick={() => setShowCreate(true)}>
          <PlusIcon className="h-4 w-4" /> Create QR Code
        </Button>
      </div>

      <div className="mt-6 divide-y rounded-xl border bg-surface">
        {qrCodes?.map((qr) => (
          <div key={qr.id} className="flex items-center justify-between p-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium text-gray-900">{qr.label}</p>
                <Badge color={qr.is_active ? "green" : "red"}>
                  {qr.is_active ? "Active" : "Revoked"}
                </Badge>
              </div>
              <p className="text-sm text-gray-500">Code: {qr.code} • {qr.scan_count} scans</p>
            </div>
            <div className="flex gap-2">
              {qr.is_active && (
                <>
                  <a href={shopAdminApi.downloadQR(shopId, qr.id, "png")} download>
                    <Button size="sm" variant="outline"><ArrowDownTrayIcon className="h-4 w-4" /> PNG</Button>
                  </a>
                  <a href={shopAdminApi.downloadQR(shopId, qr.id, "svg")} download>
                    <Button size="sm" variant="outline">SVG</Button>
                  </a>
                  <a href={shopAdminApi.downloadQR(shopId, qr.id, "pdf")} download>
                    <Button size="sm" variant="outline">PDF</Button>
                  </a>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(qr.id)}>
                    <TrashIcon className="h-4 w-4 text-red-500" />
                  </Button>
                </>
              )}
            </div>
          </div>
        ))}
        {qrCodes?.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500">No QR codes yet.</p>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create QR Code">
        <div className="space-y-4">
          <Input label="Label" placeholder="e.g., Front door, Counter" value={label} onChange={(e) => setLabel(e.target.value)} />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} disabled={!label}>Create</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

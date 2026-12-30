"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { meApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { ConfirmDialog } from "@/features/orders/confirm-dialog";
import { toast } from "sonner";

export default function PrivacyPage() {
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      await meApi.exportData();
      toast.success("Your data export has been emailed to you.");
    } catch {
      toast.error("Failed to export data");
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await meApi.deleteAccount();
      toast.success("Account deleted");
      router.push("/");
    } catch {
      toast.error("Failed to delete account");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Privacy & Data" />

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-900">Export Your Data</h2>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">Download a copy of all your data, including profile, orders, reservations, and AI sessions.</p>
          <Button variant="outline" className="mt-4" onClick={handleExport} loading={exporting}>
            Export Data
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-red-700">Delete Account</h2>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <Button variant="danger" className="mt-4" onClick={() => setShowDeleteDialog(true)}>
            Delete My Account
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete Account"
        message="This will permanently delete your account, orders, reservations, AI data, and all associated information. This cannot be undone."
        confirmLabel="Permanently Delete"
        loading={deleting}
        destructive
      />
    </div>
  );
}

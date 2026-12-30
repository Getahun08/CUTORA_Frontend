"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { ConfirmDialog } from "@/features/orders/confirm-dialog";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";

export default function TeamPage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("BARBER");
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);

  const { data: members, isLoading, refetch } = useApi(() => shopAdminApi.getMembers(shopId), [shopId]);

  const handleInvite = async () => {
    try {
      await shopAdminApi.inviteMember(shopId, { email: inviteEmail, role: inviteRole });
      toast.success("Invitation sent");
      setShowInvite(false);
      setInviteEmail("");
      refetch();
    } catch {
      toast.error("Failed to send invitation");
    }
  };

  const handleRemove = async () => {
    if (!removeId) return;
    setRemoving(true);
    try {
      await shopAdminApi.removeMember(shopId, removeId);
      toast.success("Member removed");
      setRemoveId(null);
      refetch();
    } catch {
      toast.error("Failed to remove member");
    } finally {
      setRemoving(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="Team" />
        <Button size="sm" onClick={() => setShowInvite(true)}>
          <PlusIcon className="h-4 w-4" /> Invite Member
        </Button>
      </div>

      <div className="mt-6 divide-y rounded-xl border bg-surface">
        {members?.map((m) => (
          <div key={m.id} className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Avatar name={m.user.name} size="sm" />
              <div>
                <p className="font-medium text-gray-900">{m.user.name}</p>
                <p className="text-sm text-gray-500">{m.user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge color={m.role === "SHOP_ADMIN" ? "purple" : "blue"}>{m.role.replace("_", " ")}</Badge>
              {!m.is_active && <Badge color="red">Inactive</Badge>}
              <Button size="sm" variant="ghost" onClick={() => setRemoveId(m.id)}>
                <TrashIcon className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={showInvite} onClose={() => setShowInvite(false)} title="Invite Team Member">
        <div className="space-y-4">
          <Input label="Email" type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
          <Select
            label="Role"
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value)}
            options={[
              { value: "BARBER", label: "Barber" },
              { value: "SHOP_ADMIN", label: "Shop Admin" },
            ]}
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowInvite(false)}>Cancel</Button>
            <Button onClick={handleInvite}>Send Invitation</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!removeId}
        onClose={() => setRemoveId(null)}
        onConfirm={handleRemove}
        title="Remove Member"
        message="Are you sure you want to remove this team member?"
        confirmLabel="Remove"
        loading={removing}
        destructive
      />
    </div>
  );
}

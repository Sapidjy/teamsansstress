"use client";

import { Trash2 } from "lucide-react";
import { deleteTeamMember } from "./actions";
import { Button } from "@/components/ui/button";

export default function DeleteButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteTeamMember}
      onSubmit={(e) => {
        if (!window.confirm(`Retire ${name} nan team nan? Aksyon sa a pa ka anile.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive">
        <Trash2 className="size-4" />
        Retire
      </Button>
    </form>
  );
}
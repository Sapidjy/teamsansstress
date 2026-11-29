"use client";

import { useActionState, useEffect, useRef } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save, UserPlus } from "lucide-react";

import { saveTeamMember } from "./actions";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type TeamFormMember = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  position: number;
  isMicroMember: boolean;
  visible: boolean;
  hasPhoto: boolean;
};

export default function TeamForm({ member }: { member?: TeamFormMember }) {
  const [state, action, pending] = useActionState(saveTeamMember, undefined);
  const ref = useRef<HTMLFormElement>(null);
  const uid = member?.id ?? "new";

  useEffect(() => {
    if (state?.success && !member) ref.current?.reset();
  }, [state, member]);

  return (
    <form ref={ref} action={action} className="space-y-4">
      {member && <input type="hidden" name="id" value={member.id} />}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`name-${uid}`}>
            Non konplè <span className="text-destructive">*</span>
          </Label>
          <Input
            id={`name-${uid}`}
            name="name"
            defaultValue={member?.name}
            required
            maxLength={80}
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`role-${uid}`}>
            Wòl / pozisyon <span className="text-destructive">*</span>
          </Label>
          <Input
            id={`role-${uid}`}
            name="role"
            defaultValue={member?.role}
            placeholder="Egzanp: Prezidan, Trezorye, Manm"
            required
            maxLength={60}
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`position-${uid}`}>Pozisyon nan lis la</Label>
          <Input
            id={`position-${uid}`}
            name="position"
            type="number"
            min={0}
            max={999}
            defaultValue={member?.position ?? 0}
            disabled={pending}
          />
          <p className="text-[11px] text-muted-foreground">Pi piti nimewo a, pi byen li parèt (0 = premye).</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`photo-${uid}`}>Foto</Label>
          <Input
            id={`photo-${uid}`}
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={pending}
          />
          <p className="text-[11px] text-muted-foreground">
            JPG, PNG oswa WEBP, maksimòm 3 MB.
            {member?.hasPhoto && " Chwazi yon nouvo foto sèlman si w vle ranplase l."}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`bio-${uid}`}>Bio kout (opsyonèl)</Label>
        <Textarea
          id={`bio-${uid}`}
          name="bio"
          defaultValue={member?.bio ?? ""}
          rows={3}
          maxLength={300}
          disabled={pending}
        />
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="isMicroMember"
            defaultChecked={member?.isMicroMember ?? false}
            className="size-4 accent-primary"
          />
          Li gen yon kont mikwo kredi tou
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="visible"
            defaultChecked={member?.visible ?? true}
            className="size-4 accent-primary"
          />
          Montre sou paj piblik la
        </label>
      </div>

      {state?.error && (
        <Alert variant="destructive" role="alert">
          <AlertCircle className="size-4" />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      {state?.success && (
        <Alert className="border-green-500/30 bg-green-500/5 text-green-700 dark:text-green-400">
          <CheckCircle2 className="size-4" />
          <AlertDescription>{member ? "Chanjman yo sove." : "Manm team nan ajoute."}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={pending} className="gap-2">
        {pending ? (
          <Loader2 className="size-4 animate-spin" />
        ) : member ? (
          <Save className="size-4" />
        ) : (
          <UserPlus className="size-4" />
        )}
        {member ? "Sove chanjman yo" : "Ajoute nan team nan"}
      </Button>
    </form>
  );
}
import { EyeOff, Users } from "lucide-react";

import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { photoUrl } from "@/lib/storage";
import TeamForm from "./team-form";
import DeleteButton from "./delete-button";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const instant = false;

const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default async function AdminTeamPage() {
  await requireAdmin();

  const team = await db.teamMember.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Users className="size-5 text-primary" />
          <h1 className="text-xl font-bold">Team Sans Stress</h1>
          <Badge variant="secondary">{team.length} manm</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Moun ki parèt nan seksyon "Team nan" sou paj piblik la.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ajoute yon manm team</CardTitle>
          <CardDescription>Pa bliye mande moun nan pèmisyon anvan w mete foto l sou sit la.</CardDescription>
        </CardHeader>
        <CardContent>
          <TeamForm />
        </CardContent>
      </Card>

      <div className="space-y-3">
        {team.length === 0 && <p className="text-sm text-muted-foreground">Pa gen manm team ankò.</p>}

        {team.map((m) => (
          <Card key={m.id}>
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-12">
                    <AvatarImage src={photoUrl(m.photoPath) ?? undefined} alt={m.name} className="object-cover" />
                    <AvatarFallback>{initialsOf(m.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{m.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{m.role}</p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                  {m.isMicroMember && <Badge variant="secondary">Manm mikwo kredi</Badge>}
                  {!m.visible && (
                    <Badge variant="outline" className="gap-1">
                      <EyeOff className="size-3" />
                      Kache
                    </Badge>
                  )}
                  <DeleteButton id={m.id} name={m.name} />
                </div>
              </div>

              <details className="rounded-lg border p-3">
                <summary className="cursor-pointer text-sm font-medium">Modifye</summary>
                <div className="pt-4">
                  <TeamForm
                    key={`${m.id}-${m.updatedAt.getTime()}`}
                    member={{
                      id: m.id,
                      name: m.name,
                      role: m.role,
                      bio: m.bio,
                      position: m.position,
                      isMicroMember: m.isMicroMember,
                      visible: m.visible,
                      hasPhoto: Boolean(m.photoPath),
                    }}
                  />
                </div>
              </details>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
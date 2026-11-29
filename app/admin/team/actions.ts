"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { removePhoto, uploadPhoto } from "@/lib/storage";

type State = { error?: string; success?: boolean } | undefined;

const schema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(80),
  role: z.string().trim().min(2).max(60),
  bio: z.string().trim().max(300).optional(),
  position: z.coerce.number().int().min(0).max(999),
});

function photoError(e: unknown) {
  const m = e instanceof Error ? e.message : "";
  if (m === "TOO_BIG") return "Foto a two gwo (maksimòm 3 MB).";
  if (m === "BAD_TYPE") return "Foto a dwe se yon JPG, PNG oswa WEBP.";
  return "Pa t kapab voye foto a. Eseye ankò.";
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin/team");
}

export async function saveTeamMember(_prev: State, formData: FormData): Promise<State> {
  const admin = await requireAdmin();

  const parsed = schema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    role: formData.get("role"),
    bio: formData.get("bio") || undefined,
    position: formData.get("position") || 0,
  });
  if (!parsed.success) {
    return { error: "Verifye non an ak wòl la (omwen 2 lèt), pozisyon an, ak bio a (maksimòm 300 karaktè)." };
  }

  const { id, bio, ...rest } = parsed.data;
  const data = {
    ...rest,
    bio: bio ?? null,
    isMicroMember: formData.get("isMicroMember") === "on",
    visible: formData.get("visible") === "on",
  };

  const file = formData.get("photo");
  let newPath: string | null = null;
  if (file instanceof File && file.size > 0) {
    try {
      newPath = await uploadPhoto(file);
    } catch (e) {
      return { error: photoError(e) };
    }
  }

  try {
    if (id) {
      const old = await db.teamMember.findUnique({ where: { id } });
      if (!old) {
        if (newPath) await removePhoto(newPath);
        return { error: "Manm team nan pa egziste." };
      }
      await db.teamMember.update({
        where: { id },
        data: { ...data, ...(newPath ? { photoPath: newPath } : {}) },
      });
      if (newPath && old.photoPath) await removePhoto(old.photoPath);
    } else {
      await db.teamMember.create({ data: { ...data, photoPath: newPath } });
    }

    await db.auditLog.create({
      data: {
        actorId: admin.id,
        action: id ? "TEAM_UPDATED" : "TEAM_CREATED",
        details: data.name,
      },
    });
  } catch (e) {
    if (newPath) await removePhoto(newPath);
    console.error(e);
    return { error: "Yon erè rive. Eseye ankò." };
  }

  refresh();
  return { success: true };
}

export async function deleteTeamMember(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id"));

  const member = await db.teamMember.findUnique({ where: { id } });
  if (!member) return;

  await db.teamMember.delete({ where: { id } });
  if (member.photoPath) await removePhoto(member.photoPath);

  await db.auditLog.create({
    data: { actorId: admin.id, action: "TEAM_DELETED", details: member.name },
  });

  refresh();
}
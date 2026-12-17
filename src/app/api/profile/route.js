import { prisma } from "@/lib/prisma";
import { requireLogin } from "@/lib/session";
export async function GET() {
  const { user, error } = await requireLogin();
  if (error) return error;

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      fullName: true,
      username: true,
      bio: true,
      avatarUrl: true,
    },
  });

  return Response.json({ user: profile });
}

export async function PATCH(request) {
  // Vérifier que l'utilisateur est connecté
  const { user, error } = await requireLogin();
  if (error) return error;

  try {
    const body = await request.json();

    const fullName = body.fullName?.trim() || "";
    const username = body.username?.trim() || "";
    const bio = body.bio?.trim() || null;
    const avatarUrl = body.avatarUrl?.trim() || null;

    // Vérifier que le username est obligatoire
    if (!username) {
      return Response.json(
        { error: "Le username est obligatoire." },
        { status: 400 }
      );
    }

    // Username : minimum 3 caractères et maximum 50
    if (username.length < 3) {
      return Response.json(
        { error: "Le username doit contenir au moins 3 caractères." },
        { status: 400 }
      );
    }

    if (username.length > 50) {
      return Response.json(
        { error: "Le username ne doit pas dépasser 50 caractères." },
        { status: 400 }
      );
    }

    // Full Name : au moins deux mots, chacun contenant 2 caractères minimum
    const nameParts = fullName.split(/\s+/);

    if (
      nameParts.length < 2 ||
      nameParts.some((part) => part.length < 2)
    ) {
      return Response.json(
        {
          error:
            "Le nom complet doit contenir au moins deux mots, chacun de 2 caractères minimum.",
        },
        { status: 400 }
      );
    }

    // Full Name : maximum 100 caractères
    if (fullName.length > 100) {
      return Response.json(
        { error: "Le nom complet ne doit pas dépasser 100 caractères." },
        { status: 400 }
      );
    }

    // Bio : maximum 500 caractères
    if (bio && bio.length > 500) {
      return Response.json(
        { error: "La bio ne doit pas dépasser 500 caractères." },
        { status: 400 }
      );
    }

    // Photo : maximum 500 caractères
    if (avatarUrl && avatarUrl.length > 500) {
      return Response.json(
        { error: "L'URL de la photo est trop longue." },
        { status: 400 }
      );
    }

    // Vérifier si le username est déjà utilisé par un autre utilisateur
    const existingUser = await prisma.user.findFirst({
      where: {
        username,
        NOT: { id: user.id },
      },
    });

    if (existingUser) {
      return Response.json(
        { error: "Ce username est déjà utilisé." },
        { status: 409 }
      );
    }

    // Modifier le profil
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        fullName,
        username,
        bio,
        avatarUrl,
      },
      select: {
        id: true,
        fullName: true,
        username: true,
        bio: true,
        avatarUrl: true,
      },
    });

    return Response.json({
      message: "Profil modifié avec succès.",
      user: updatedUser,
    });
  } catch (err) {
    console.error("Erreur modification profil :", err);

    return Response.json(
      { error: "Une erreur est survenue lors de la modification." },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import { verifyAuthToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token");

    if (!token) {
      return NextResponse.json(
        { error: "Não autenticado." },
        { status: 401 }
      );
    }

    const decoded = verifyAuthToken(token.value);

    const user = await prisma.user.findUnique({
      select: { id: true, email: true, creatorName: true, createdAt: true },
      where: {
        id: decoded.id,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Usuário não encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        creatorName: user.creatorName,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Token inválido." },
      { status: 401 }
    );
  }
}
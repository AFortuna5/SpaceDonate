
import { NextResponse } from "next/server";
import { limited } from "@/lib/limits";
import bcrypt from "bcryptjs";
import { signAuthToken, sessionSecret } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const denied = await limited(req, "signup", 5);
    if (denied) return denied;
    const body = await req.json().catch(() => null);
    const creatorName = typeof body?.creatorName === "string" ? body.creatorName.trim() : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = body?.password;

    if (!creatorName || creatorName.length > 40 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
      return NextResponse.json(
        { error: "Informe um nome de até 40 caracteres, e-mail válido e senha de pelo menos 8 caracteres (até 72 bytes)." },
        { status: 400 }
      );
    }

    sessionSecret();
    const existingUser = await prisma.user.findFirst({
      select: { id: true },
      where: {
        OR: [{ email: { equals: email, mode: "insensitive" } }, { creatorName }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Usuário já existe." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      select: { id: true, email: true, creatorName: true },
      data: {
        creatorName,
        email,
        passwordHash,
      },
    });

    const token = signAuthToken({ id: user.id, email: user.email });
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        creatorName: user.creatorName,
        email: user.email,
      },
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Erro interno do servidor." },
      { status: 500 }
    );
  }
}

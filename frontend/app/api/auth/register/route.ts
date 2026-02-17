import { prisma } from "@/lib/prisma";
import { createUser, getUserByEmail } from "@/lib/userauth";
import { RegistrationScheme } from "@/types/scheme";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";

export async function POST(req: NextRequest) {
  try {
    const { success, data } = RegistrationScheme.safeParse(await req.json());
    if (!success) {
      return NextResponse.json(
        { message: "Write Credential Correctly" },
        { status: 400 },
      );
    }
    const existingUser = await getUserByEmail(data.email);
    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    if(!hashedPassword){
        return NextResponse.json(
            { message: "Failed to hash password" },
            { status: 500 },
          );
    }

    const createUserResult = await createUser({
      email: data.email,
      name: data.name,
      image: data.image || "oauth",
      password: hashedPassword,
    });

    if (!createUserResult) {
      return NextResponse.json(
        { message: "Failed to create user" },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { message: "User Created Successfully" },
      { status: 201 },
    );
  } catch (e) {
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

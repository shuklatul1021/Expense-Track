import GithubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { prisma } from "./prisma";
import bcrypt from "bcrypt";
import { NextAuthOptions } from "next-auth";

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const user = await prisma.user.findFirst({
    where: { email: email },
  });
  if (!user) {
    return null;
  }
  return user;
}

export async function createUser(data: {
  email: string;
  name: string;
  image: string;
  password?: string;
}): Promise<User | null> {
  const user = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      username: data.name.split(" ").join("").toLowerCase(),
      password: data.password || "oauth",
    },
  });
  if (!user) {
    return null;
  }
  return user;
}

export const authOptions: NextAuthOptions = {
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_ID!,
      clientSecret: process.env.GOOGLE_SECRET!,
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "email@example.com",
        },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const verifyuser = await getUserByEmail(credentials.email);
        if (!verifyuser) {
          throw new Error("Email Not Found");
        }

        const verifyPassword = await bcrypt.compare(
          credentials.password,
          verifyuser.password,
        );

        if (!verifyPassword) {
          throw new Error("Invalid password");
        }

        return {
          id: verifyuser.id,
          name: verifyuser.name,
          email: verifyuser.email,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "github" || account?.provider === "google") {
        let existingUser = await getUserByEmail(user.email!);

        if (!existingUser) {
          existingUser = await createUser({
            email: user.email!,
            name: user.name!,
            image: user.image || "oauth",
          });
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth",
    error: "/auth",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

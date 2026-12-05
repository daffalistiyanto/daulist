import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("daulist123", 10);

  await prisma.user.upsert({
    where: { email: "daffa@daulist.id" },
    update: {},
    create: {
      id: "user_daffa",
      email: "daffa@daulist.id",
      username: "Daffa Kurator",
      password_hash: passwordHash,
      avatar_url:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
      vibe_weights: {},
    },
  });

  console.log("DauList database seed ready. Initial playlists auto-seed on first API request.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

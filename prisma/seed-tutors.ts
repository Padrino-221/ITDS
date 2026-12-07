import { PrismaClient, Role } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

/**
 * Seed E-Learning tutor accounts.
 *
 * Tutors are `User` records with role `TUTOR`. They can sign into the staff
 * panel and author lessons on /learn (see LEARN_AUTHOR_ROLES in src/lib/auth.ts).
 *
 * Passwords are set to the prefix of each email (everything before @).
 * This script is idempotent: it uses upsert by email, so re-running it will
 * never duplicate accounts or overwrite existing passwords.
 *
 * Run:
 *   npx tsx prisma/seed-tutors.ts
 */
const tutors = [
  {
    name: "Ali Amal",
    phone: "0547588315",
    email: "amalali6535@gmail.com",
  },
  {
    name: "John Lopez Dossa",
    phone: "0535542438",
    email: "johnlopezdossa@gmail.com",
  },
  {
    name: "Aku-ina Isaac Awingura",
    phone: "0548906971",
    email: "akuinaisaac710@gmail.com",
  },
  {
    name: "Okrah Roland",
    phone: "0243995107",
    email: "rolandokrah15@gmail.com",
  },
  {
    name: "Ansu Damond Gyeabour",
    phone: "0559489824",
    email: "damondansu@gmail.com",
  },
  {
    name: "Shei Nkandobe Kwasi",
    phone: "0599876242",
    email: "sheinkandobekwasi@gmail.com",
  },
  {
    name: "Bannor Henry",
    phone: "0596667535",
    email: "kbrefobannor@gmail.com",
  },
  {
    name: "Lawrence Dodzie",
    phone: "0537851208",
    email: "Lawrencedodzi3@gmail.com",
  },
  {
    name: "Adzido Godsway",
    phone: "0244057733",
    email: "godsway702@gmail.com",
  },
  {
    name: "Adjei Kelvin",
    phone: "0202145199",
    email: "kyriejnr2610@gmail.com",
  },
];

/** Password = email prefix (everything before the @). */
function emailPrefix(email: string): string {
  return email.split("@")[0];
}

async function main() {
  console.log("Seeding E-Learning tutor accounts…\n");

  for (const t of tutors) {
    const password = emailPrefix(t.email);
    const passwordHash = await hash(password, 12);
    const user = await prisma.user.upsert({
      where: { email: t.email.toLowerCase() },
      update: {},
      create: {
        name: t.name,
        email: t.email.toLowerCase(),
        passwordHash,
        role: Role.TUTOR,
      },
    });
    console.log(`  ✅ ${user.name} (${user.email})`);
    console.log(`      Role: TUTOR | Password: ${password} | ID: ${user.id}\n`);
  }

  console.log(`\nSeeded ${tutors.length} tutor account(s).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

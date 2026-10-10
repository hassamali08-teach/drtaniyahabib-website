/**
 * One-time/idempotent seed script — migrates the site's original
 * hardcoded content (lib/data/services.ts, time-slots.ts, site-config.ts)
 * into the database, and creates the first admin account.
 *
 * Run with: npm run db:seed
 * Safe to re-run — uses upserts, won't duplicate rows.
 */
import "./env"; // must be first — see prisma/env.ts
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";

import { serviceCategories } from "../lib/data/services";
import { timeSlots } from "../lib/data/time-slots";
import { siteConfig } from "../lib/site-config";
import { prisma } from "../lib/db/prisma";

async function seedServices() {
  for (const [categoryIndex, category] of serviceCategories.entries()) {
    const dbCategory = await prisma.serviceCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        tagline: category.tagline,
        description: category.description,
        sortOrder: categoryIndex,
      },
      create: {
        name: category.name,
        slug: category.slug,
        tagline: category.tagline,
        description: category.description,
        sortOrder: categoryIndex,
      },
    });

    for (const [serviceIndex, service] of category.services.entries()) {
      await prisma.service.upsert({
        where: { slug: service.slug },
        update: {
          name: service.name,
          description: service.description,
          sortOrder: serviceIndex,
          categoryId: dbCategory.id,
        },
        create: {
          name: service.name,
          slug: service.slug,
          description: service.description,
          sortOrder: serviceIndex,
          categoryId: dbCategory.id,
        },
      });
    }
  }
  console.log(`Seeded ${serviceCategories.length} categories and their services.`);
}

async function seedTimeSlots() {
  for (const [i, slot] of timeSlots.entries()) {
    await prisma.timeSlotOption.upsert({
      where: { value: slot.value },
      update: { label: slot.label, timeRange: slot.range, sortOrder: i },
      create: {
        value: slot.value,
        label: slot.label,
        timeRange: slot.range,
        sortOrder: i,
      },
    });
  }
  console.log(`Seeded ${timeSlots.length} time slot options.`);
}

async function seedClinicSettings() {
  await prisma.clinicSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      openTime: "09:00",
      closeTime: "20:00",
      phone: siteConfig.phone,
      whatsappPhone: siteConfig.phone,
      email: siteConfig.email,
      instagramUrl: siteConfig.social.instagram,
      facebookUrl: siteConfig.social.facebook === "#" ? null : siteConfig.social.facebook,
      tiktokUrl: siteConfig.social.tiktok === "#" ? null : siteConfig.social.tiktok,
    },
  });
  console.log("Seeded clinic settings.");
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Admin";

  if (!email || !password) {
    console.warn(
      "\n⚠️  ADMIN_EMAIL / ADMIN_PASSWORD not set in .env — skipping admin " +
        "account creation. Add them and re-run `npm run db:seed` to create " +
        "the first admin login.\n"
    );
    return;
  }

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {}, // don't overwrite an existing admin's password on re-seed
    create: {
      name,
      email,
      passwordHash,
      role: Role.OWNER,
    },
  });
  console.log(`Seeded admin account: ${email}`);
}

async function main() {
  await seedServices();
  await seedTimeSlots();
  await seedClinicSettings();
  await seedAdmin();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

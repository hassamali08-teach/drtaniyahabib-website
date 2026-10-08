/**
 * Replaces the inherited WordPress service list with the practice's real
 * printed menu.
 *
 * Old services are deactivated rather than deleted: existing treatments,
 * appointments and package lines point at them, and the history has to stay
 * readable. Anything deactivated here simply stops appearing in pickers and
 * on the public site.
 *
 * Safe to re-run — everything is upserted by slug.
 *
 * Run with: npm run db:seed:catalogue
 */
import "./env";

import { prisma } from "../lib/db/prisma";
import { catalogue, packages, introductoryOffer } from "../lib/data/catalogue";

async function seedCategoriesAndServices() {
  const keptSlugs: string[] = [];

  for (const [categoryIndex, category] of catalogue.entries()) {
    const dbCategory = await prisma.serviceCategory.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        tagline: category.tagline,
        description: category.description,
        sortOrder: categoryIndex,
        active: true,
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
      keptSlugs.push(service.slug);
      await prisma.service.upsert({
        where: { slug: service.slug },
        update: {
          name: service.name,
          description: service.description,
          price: service.price,
          priceNote: service.priceNote ?? null,
          group: service.group ?? null,
          sortOrder: serviceIndex,
          active: true,
          categoryId: dbCategory.id,
        },
        create: {
          name: service.name,
          slug: service.slug,
          description: service.description,
          price: service.price,
          priceNote: service.priceNote ?? null,
          group: service.group ?? null,
          sortOrder: serviceIndex,
          categoryId: dbCategory.id,
        },
      });
    }
  }

  const retired = await prisma.service.updateMany({
    where: { slug: { notIn: keptSlugs }, active: true },
    data: { active: false },
  });

  const emptyCategories = await prisma.serviceCategory.updateMany({
    where: { slug: { notIn: catalogue.map((c) => c.slug) }, active: true },
    data: { active: false },
  });

  const total = catalogue.reduce((n, c) => n + c.services.length, 0);
  console.log(
    `Catalogue: ${catalogue.length} categories, ${total} services. ` +
      `Retired ${retired.count} old services, ${emptyCategories.count} old categories.`
  );
}

async function seedPackages() {
  for (const [index, pack] of packages.entries()) {
    const dbPackage = await prisma.package.upsert({
      where: { slug: pack.slug },
      update: {
        kind: pack.kind,
        name: pack.name,
        kicker: pack.kicker ?? null,
        description: pack.description ?? null,
        price: pack.price,
        sortOrder: index,
        active: true,
      },
      create: {
        kind: pack.kind,
        name: pack.name,
        slug: pack.slug,
        kicker: pack.kicker ?? null,
        description: pack.description ?? null,
        price: pack.price,
        sortOrder: index,
      },
    });

    // Items are positional, so replace them wholesale on each run.
    await prisma.packageItem.deleteMany({ where: { packageId: dbPackage.id } });
    for (const [itemIndex, label] of pack.items.entries()) {
      // Link to the catalogue where an item exists as a sellable service.
      const match = await prisma.service.findFirst({
        where: { name: { equals: label, mode: "insensitive" }, active: true },
        select: { id: true },
      });
      await prisma.packageItem.create({
        data: {
          packageId: dbPackage.id,
          serviceId: match?.id ?? null,
          label,
          sortOrder: itemIndex,
        },
      });
    }
  }
  console.log(`Packages: ${packages.length} seeded.`);
}

async function seedOffer() {
  await prisma.clinicSettings.update({
    where: { id: "default" },
    data: {
      offerActive: true,
      offerHeadline: introductoryOffer.headline,
      offerBody: introductoryOffer.body,
    },
  });
  console.log("Introductory offer enabled.");
}

async function main() {
  await seedCategoriesAndServices();
  await seedPackages();
  await seedOffer();

  const unlinked = await prisma.packageItem.findMany({
    where: { serviceId: null },
    select: { label: true },
  });
  const names = Array.from(new Set(unlinked.map((u) => u.label))).sort();
  if (names.length) {
    console.log(
      `\nPackage lines with no standalone service: ${names.join(", ")}` +
        `\n  (expected — these need prices from the practice before they can be sold alone.)`
    );
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

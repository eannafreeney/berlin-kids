import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./client";
import { categories, cities, events, schedules, venues } from "./schema";

async function seed() {
  // 1) Cities
  await db
    .insert(cities)
    .values([
      {
        name: "Berlin",
        slug: "berlin",
        timezone: "Europe/Berlin",
      },
      {
        name: "Potsdam",
        slug: "potsdam",
        timezone: "Europe/Berlin",
      },
    ])
    .onConflictDoNothing();

  const [berlin] = await db
    .select()
    .from(cities)
    .where(eq(cities.slug, "berlin"))
    .limit(1);

  if (!berlin) {
    throw new Error("Seed failed: Berlin city not found after insert");
  }

  // 2) Categories (parent + children)
  await db
    .insert(categories)
    .values([
      { name: "Kids Activities", slug: "kids-activities" },
      { name: "Cinema", slug: "cinema" },
      { name: "Museums", slug: "museums" },
    ])
    .onConflictDoNothing();

  const [kidsRoot] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, "kids-activities"))
    .limit(1);

  if (!kidsRoot) {
    throw new Error("Seed failed: root category not found after insert");
  }

  await db
    .insert(categories)
    .values([
      {
        name: "Indoor Playgrounds",
        slug: "indoor-playgrounds",
        parentId: kidsRoot.id,
      },
      {
        name: "Outdoor Adventures",
        slug: "outdoor-adventures",
        parentId: kidsRoot.id,
      },
    ])
    .onConflictDoNothing();

  const [cinemaCategory] = await db
    .select()
    .from(categories)
    .where(eq(categories.slug, "cinema"))
    .limit(1);

  if (!cinemaCategory) {
    throw new Error("Seed failed: cinema category not found after insert");
  }

  // 3) Venues
  await db
    .insert(venues)
    .values([
      {
        cityId: berlin.id,
        name: "Kino Family Berlin",
        slug: "kino-family-berlin",
        description: "Family-friendly cinema with weekend screenings.",
        address: "Alexanderplatz 1, 10178 Berlin",
        latitude: "52.521918",
        longitude: "13.413215",
        type: "cinema",
        coverImage: "https://picsum.photos/seed/venue-1/1200/800",
        workingHours: {
          monday: "10:00-20:00",
          saturday: "09:00-22:00",
          sunday: "09:00-20:00",
        },
      },
      {
        cityId: berlin.id,
        name: "Science Kids Museum",
        slug: "science-kids-museum",
        description: "Interactive exhibits designed for children.",
        address: "Museuminsel 2, 10117 Berlin",
        latitude: "52.516934",
        longitude: "13.401028",
        type: "museum",
        coverImage: "https://picsum.photos/seed/venue-2/1200/800",
        workingHours: {
          tuesday: "10:00-18:00",
          wednesday: "10:00-18:00",
          weekend: "10:00-19:00",
        },
      },
    ])
    .onConflictDoNothing();

  const [kinoVenue] = await db
    .select()
    .from(venues)
    .where(eq(venues.slug, "kino-family-berlin"))
    .limit(1);

  if (!kinoVenue) {
    throw new Error("Seed failed: venue not found after insert");
  }

  // 4) Events
  await db
    .insert(events)
    .values([
      {
        categoryId: cinemaCategory.id,
        title: "Animated Movie Morning",
        slug: "animated-movie-morning",
        description: "A curated animated film session for ages 6+.",
        ageRating: "6+",
        durationMinutes: 95,
        coverImage: "https://picsum.photos/seed/event-1/1200/800",
        backgroundImage: "https://picsum.photos/seed/event-1-bg/1400/900",
        isFeatured: true,
        scheduleType: "session_based",
        metadata: {
          language: "DE",
          subtitles: ["EN"],
        },
      },
    ])
    .onConflictDoNothing();

  const [movieEvent] = await db
    .select()
    .from(events)
    .where(eq(events.slug, "animated-movie-morning"))
    .limit(1);

  if (!movieEvent) {
    throw new Error("Seed failed: event not found after insert");
  }

  // 5) Schedules
  await db
    .insert(schedules)
    .values([
      {
        eventId: movieEvent.id,
        venueId: kinoVenue.id,
        hallName: "Hall A",
        startTime: new Date("2026-06-15T10:00:00.000Z"),
        endTime: new Date("2026-06-15T11:35:00.000Z"),
        minPrice: "8.50",
        maxPrice: "12.00",
        ticketBuyUrl: "https://example.com/tickets/animated-movie-morning",
      },
    ])
    .onConflictDoNothing();

  console.log("Database seeded successfully.");
}

seed()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exit(1);
  })
  .finally(() => process.exit(0));

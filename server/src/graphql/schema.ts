import { eq } from "drizzle-orm";
import { createSchema } from "graphql-yoga";
import { db } from "../db/client";
import { categories, cities, events, venues } from "../db/schema";

const typeDefs = /* GraphQL */ `
  type City {
    id: ID!
    name: String!
    slug: String!
    timezone: String!
  }

  type Category {
    id: ID!
    name: String!
    slug: String!
    parentId: ID
  }

  type Venue {
    id: ID!
    cityId: ID!
    name: String!
    slug: String!
    description: String
    address: String!
    type: String!
  }

  type Event {
    id: ID!
    categoryId: ID!
    title: String!
    slug: String!
    description: String
    ageRating: String
    durationMinutes: Int
    isFeatured: Boolean!
    scheduleType: String!
  }

  type Query {
    health: String!
    cities: [City!]!
    categories: [Category!]!
    venues(citySlug: String): [Venue!]!
    events(categorySlug: String): [Event!]!
  }
`;

const resolvers = {
  Query: {
    health: () => "ok",
    cities: async () => db.select().from(cities),
    categories: async () => db.select().from(categories),
    venues: async (_: unknown, args: { citySlug?: string }) => {
      if (!args.citySlug) return db.select().from(venues);

      const city = await db
        .select({ id: cities.id })
        .from(cities)
        .where(eq(cities.slug, args.citySlug))
        .limit(1);

      if (!city[0]) return [];

      return db.select().from(venues).where(eq(venues.cityId, city[0].id));
    },
    events: async (_: unknown, args: { categorySlug?: string }) => {
      if (!args.categorySlug) return db.select().from(events);

      const category = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, args.categorySlug))
        .limit(1);

      if (!category[0]) return [];

      return db
        .select()
        .from(events)
        .where(eq(events.categoryId, category[0].id));
    },
  },
};

export const graphqlSchema = createSchema({
  typeDefs,
  resolvers,
});

import { db } from "..";
import { feed_follows, feeds, User, users } from "../schema";
import { eq, and, sql } from "drizzle-orm";


export async function createFeed(name: string, url: string, userId: string) {
    const [result] = await db.insert(feeds).values({
        name,
        url,
        userId,
    }).returning();

    return result;
}

export async function getAllFeeds() {
    const result = await db.select().from(feeds);

    return result;
}

export async function getFeedByUrl(url: string) {
    const [result] = await db.select().from(feeds).where(eq(feeds.url, url));

    return result;
}

export async function createFeedFollow(userId: string, feedId: string) {
    const [newFollow] = await db.insert(feed_follows).values({
        userId,
        feedId,
    }).returning();

    const [result] = await db.select({
        id: feed_follows.id,
        createdAt: feed_follows.createdAt,
        updatedAt: feed_follows.updatedAt,
        feedName: feeds.name,
        userName: users.name,
    }).from(feed_follows)
        .innerJoin(feeds, eq(feed_follows.feedId, feeds.id))
        .innerJoin(users, eq(feed_follows.userId, users.id))
        .where(
            and(
                eq(feed_follows.id, newFollow.id),
                eq(users.id, newFollow.userId),
            ),
        );

    return result;

}

export async function markFeedFetched(feedId: string) {
    const [result] = await db.update(feeds)
                            .set({ lastFetchedAt: new Date(), })
                            .where(eq(feeds.id, feedId))
                            .returning();

    return result;
}

export async function getNextFeedToFetch() {
    const [result] = await db.select()
                            .from(feeds)
                            .orderBy(sql`last_fetched_at NULLS FIRST`)
                            .limit(1);

    return result;
}

export async function deleteFeedFollow(userId: string, feedId: string) {
    const [result] = await db.delete(feed_follows)
            .where(and(
                eq(feed_follows.feedId, feedId),
                eq(feed_follows.userId, userId),
            ),
        ).returning();

    return result;
}

export async function getFeedFollowsForUser(userId: string) {
    const result = await db.select({
        feedId: feeds.id,
        feedName: feeds.name,
    }).from(feed_follows)
        .innerJoin(feeds, eq(feeds.id, feed_follows.feedId))
        .where(eq(feed_follows.userId, userId))

    return result;
}
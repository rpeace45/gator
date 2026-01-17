import { RSSItem } from "src/lib/rss";
import { db } from "..";
import { NewPost, Post, posts } from "../schema";
import { eq } from "drizzle-orm";


export async function createPost(post: NewPost) {
    const [result] = await db.insert(posts).values(post).returning();

    return result;
}

export async function getPostsForUser(feedIds: string[], limit: number) {
    let allPosts: Post[] = [];
    for (const id of feedIds) {
        const feedPosts = await db.select().from(posts).where(eq(posts.feedId, id));
        allPosts.push(...feedPosts);
    }

    return allPosts.slice(0, limit);
}
import { getFeedFollowsForUser } from "src/lib/db/queries/feeds";
import { getPostsForUser } from "src/lib/db/queries/posts";
import { User } from "src/lib/db/schema";


export async function handlerBrowse(cmdName: string, user: User, ...args: string[]) {
    let postLimit = 2;
    if (args.length === 1) {
        postLimit = Number(args[0]);
    }

    const feeds = await getFeedFollowsForUser(user.id);
    const feedIds = [];
    for (const feed of feeds) {
        feedIds.push(feed.feedId);
    }
    if (feedIds.length === 0) {
        throw new Error("Posts not retrieved: You don't follow any feeds");
    }

    const posts = await getPostsForUser(feedIds, postLimit);

    for (const post of posts) {
        console.log(post.title);
        console.log(post.description);
        console.log(post.publishedAt);
        console.log("=============");
    }
}
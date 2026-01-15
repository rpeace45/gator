import { fetchFeed, parseDuration, printFeed, scrapeFeeds } from "../lib/rss";
import { getUserById } from "src/lib/db/queries/users";
import { createFeed, createFeedFollow, deleteFeedFollow, getAllFeeds, getFeedByUrl, getFeedFollowsForUser } from "src/lib/db/queries/feeds";
import { User } from "src/lib/db/schema";

export async function handlerAgg(cmdName: string, ...args: string[]) {
    if (args.length !== 1) {
        throw new Error(`Incorrect args\nUsage: ${cmdName} <duration>`);
    }

    const durationStr = args[0];
    const duration = parseDuration(durationStr);

    console.log(`Fetching feeds every ${durationStr}`);

    scrapeFeeds().catch(handleError);

    const interval = setInterval(() => {
        scrapeFeeds().catch(handleError);
    }, duration);

    await new Promise<void>((resolve) => {
        process.on("SIGINT", () => {
            console.log("Shutting down feed aggregator...");
            clearInterval(interval);
            resolve();
        });
    });
}

export async function handlerAddFeed(cmdName: string, user: User, ...args: string[]) {
    if (args.length !== 2) {
        throw new Error(`Missing 1 or more args\nUsage: ${cmdName} <name> <url>`);
    }

    const name = args[0];
    const url = args[1];

    const feed = await createFeed(name, url, user.id);
    if (!feed) {
        throw new Error('Failed to create feed');
    }

    await createFeedFollow(user.id, feed.id);
    console.log(`Success! Feed created and followed by ${user.name}`);
    printFeed(feed, user);
}

export async function handlerFeeds(_: string) {
    const feeds = await getAllFeeds();

    if (feeds.length === 0) {
        console.log('No feeds found');
        return;
    }

    for (const feed of feeds) {
        const user = await getUserById(feed.userId);
        if (!user) {
            throw new Error(`Failed to find user for feed ${feed.id}`);
        }
        
        console.log(feed.name);
        console.log(feed.url);
        console.log(user.name);
        console.log('===============');
    }
}

export async function handlerFollow(cmdName: string, user: User, ...args: string[]) {
    if (args.length !== 1) {
        throw new Error(`Incorrect args\nUsage: ${cmdName} <url>`);
    }

    const url = args[0];
    
    const feed = await getFeedByUrl(url);
    if (!feed) {
        throw new Error(`Follow failed: Feed ${url} not found`);
    }

    const feedFollow = await createFeedFollow(user.id, feed.id);
    if (!feedFollow) {
        throw new Error('Feed follow not created');
    }

    console.log('Follow created:')
    console.log(`Feed: ${feed.name}`);
    console.log(`User: ${user.name}`);
}

export async function handlerUnfollow(cmdName: string, user: User, ...args: string[]) {
    if (args.length !== 1) {
        throw new Error(`Incorrect args\nUsage: ${cmdName} <url>`);
    }

    const url = args[0];
    const feed = await getFeedByUrl(url);
    if (!feed) {
        throw new Error(`Feed ${url} not found`);
    }

    const result = await deleteFeedFollow(user.id, feed.id);
    if (!result) {
        throw new Error(`Failed to unfollow ${url}`);
    }

    console.log(`Success! Feed ${url} unfollowed`);
}

export async function handlerFollowing(_: string, user: User) {
    const feeds = await getFeedFollowsForUser(user.id);
    if (feeds.length === 0) {
        console.log('No feed follows found for this user');
        return;
    }

    console.log(`Feeds followed by ${user.name}:`);
    for (const feed of feeds) {
        console.log(`- ${feed.feedName}`);
    }
}

function handleError(err: unknown) {
    console.error(
        `Error scraping feeds: ${err instanceof Error ? err.message : err}`,
    );
}
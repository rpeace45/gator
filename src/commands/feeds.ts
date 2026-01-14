import { readConfig } from "src/config";
import { fetchFeed, printFeed } from "../lib/rss";
import { getUserById, getUserByName } from "src/lib/db/queries/users";
import { createFeed, createFeedFollow, getAllFeeds, getFeedByUrl, getFeedFollowsForUser } from "src/lib/db/queries/feeds";

export async function handlerAgg(cmdName: string, ...args: string[]) {
    const feed = await fetchFeed('https://www.wagslane.dev/index.xml');

    console.log(feed);
}

export async function handlerAddFeed(cmdName: string, ...args: string[]) {
    if (args.length !== 2) {
        throw new Error(`Missing 1 or more args\nUsage: ${cmdName} <name> <url>`);
    }

    const name = args[0];
    const url = args[1];
    const config = readConfig();
    const user = await getUserByName(config.currentUserName);
    if (!user) {
        throw new Error('User not found');
    }

    const feed = await createFeed(name, url, user.id);
    if (!feed) {
        throw new Error('Failed to create feed');
    }

    await createFeedFollow(user.id, feed.id);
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

export async function handlerFollow(cmdName: string, ...args: string[]) {
    if (args.length !== 1) {
        throw new Error(`Incorrect args\nUsage: ${cmdName} <url>`);
    }

    const url = args[0];
    const config = readConfig();
    const user = await getUserByName(config.currentUserName);
    if (!user) {
        throw new Error(`User ${config.currentUserName} not found`);
    }
    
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

export async function handlerFollowing(_: string) {
    const config = readConfig();
    const user = await getUserByName(config.currentUserName);
    if (!user) {
        throw new Error(`User ${config.currentUserName} not found`);
    }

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
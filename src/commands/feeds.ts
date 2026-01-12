import { readConfig } from "src/config";
import { fetchFeed, printFeed } from "../lib/rss";
import { getUserById, getUserByName } from "src/lib/db/queries/users";
import { createFeed, getAllFeeds } from "src/lib/db/queries/feeds";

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
import { XMLParser } from "fast-xml-parser";
import { Feed, User } from "./db/schema";
import { getNextFeedToFetch, markFeedFetched } from "./db/queries/feeds";
import { createPost } from "./db/queries/posts";

type RSSFeed = {
    channel: {
        title: string;
        link: string;
        description: string;
        item: RSSItem[];
    }
}

type RSSItem = {
    title: string;
    link: string;
    description: string;
    pubDate: string;
}

export async function fetchFeed(feedUrl: string) {
    const response = await fetch(feedUrl, {
        headers: {
            "User-Agent": 'gator'
        },
    });
    if (!response.ok) {
        throw new Error(`Failed to fetch feed: ${response.status} ${response.statusText}`);
    }

    const responseText = await response.text();
    const parser = new XMLParser;
    const parsedResponse = parser.parse(responseText);

    const channel = parsedResponse.rss?.channel;

    if (!channel) {
        throw new Error('Failed to parse channel');
    }

    if (!channel.title || !channel.link || !channel.description) {
        throw new Error('Missing channel field(s)');
    }

    const title = channel.title;
    const link = channel.link;
    const description = channel.description;
    
    const items = Array.isArray(channel.item) ? channel.item : [channel.item];

    const rssItems: RSSItem[] = [];
    for (const item of items) {
        if (!item.title || !item.link || !item.description || !item.pubDate) {
            continue;
        }

        rssItems.push({
            title: item.title,
            link: item.link,
            description: item.description,
            pubDate: item.pubDate,
        });
    }
    
    const rss: RSSFeed = {
        channel: {
            title,
            link,
            description,
            item: rssItems,
        },
    }

    return rss;
}

export async function scrapeFeeds() {
    const nextFeed = await getNextFeedToFetch();
    if (!nextFeed) {
        throw new Error('No feeds to fetch');
    }

    await markFeedFetched(nextFeed.id);

    const feed = await fetchFeed(nextFeed.url);

    for (const item of feed.channel.item) {
        await createPost({
            url: item.link,
            feedId: nextFeed.id,
            title: item.title,
            description: item.description,
            publishedAt: new Date(item.pubDate),
        });
    }

    console.log(`${feed.channel.item.length} posts retrieved successfully`);
}

export async function printFeed(feed: Feed, user: User) {
    console.log(user);
    console.log(feed);
}

export function parseDuration(durationStr: string): number {
    const regex = /^(\d+)(ms|s|m|h)$/;
    const match = durationStr.match(regex);
    if (!match) {
        throw new Error('Invalid time signature');
    }

    const timeSig = match[2];
    const duration = Number(match[1]);

    let msDuration: number;

    switch (timeSig) {
        case 'ms':
            msDuration = duration;
            break;
        case 's':
            msDuration = duration * 1000;
            break;
        case 'm':
            msDuration = duration * 60 * 1000;
            break;
        case 'h':
            msDuration = duration * 60 * 60 * 1000;
            break;
        default:
            throw new Error('No time signature');
    }

    return msDuration;
}
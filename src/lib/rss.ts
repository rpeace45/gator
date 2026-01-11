import { XMLParser } from "fast-xml-parser";
import { Feed, User } from "./db/schema";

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

export async function printFeed(feed: Feed, user: User) {
    console.log(user);
    console.log(feed);
}
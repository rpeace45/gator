import { createUser, getUserByName, getUsers } from "src/lib/db/queries/users";
import { readConfig, setUser } from "../config";

export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error(`Missing username\nUsage: ${cmdName} <name>`);
    }

    const existingUser = await getUserByName(args[0]);
    if (!existingUser) {
        throw new Error(`User '${args[0]}' not found`);   
    }

    setUser(existingUser.name);
    console.log(`Success! User set to ${args[0]}.`);
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error(`Missing username\nUsage: ${cmdName} <name>`);
    }

    const existingUser = await getUserByName(args[0]);
    if (existingUser) {
        console.log(existingUser);
        throw new Error(`Username '${args[0]}' already taken`)
    } else {
        const user = await createUser(args[0]);
        setUser(user.name);
        console.log(`User created successfully. Now logged in as: ${args[0]}`);
        for (const [key, val] of Object.entries(user)) {
            console.log(`${key}: ${val}`);
        }
    }
}

export async function handlerGetUsers(_: string) {
    const users = await getUsers();
    const config = readConfig();

    for (const user of users) {
        if (user.name === config.currentUserName) {
            console.log(`* ${user.name} (current)`);
        } else {
            console.log(`* ${user.name}`);
        }
    }
}
import { setUser } from "../config";

export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error(`Missing username\nUsage: ${cmdName} <name>`);
    }

    setUser(args[0]);

    console.log(`Success! User set to ${args[0]}.`);
}
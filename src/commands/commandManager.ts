import { readConfig } from "src/config";
import { getUserByName } from "src/lib/db/queries/users";
import { User } from "src/lib/db/schema";

type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void>;

export type CommandRegistry = Record<string, CommandHandler>;

type UserCommandHandler = (
    cmdName: string,
    user: User,
    ...args: string[]
) => Promise<void>;

type middlewareLoggedIn = (handler: UserCommandHandler) => CommandHandler;

export function registerCommand(registry: CommandRegistry, cmdName: string, handler: CommandHandler) {
    registry[cmdName] = handler;
}

export async function runCommand(registry: CommandRegistry, cmdName: string, ...args: string[]) {
    const cmd = registry[cmdName];

    await cmd(cmdName, ...args);
}

export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
    return async (cmdName: string, ...args: string[]): Promise<void> => {
        const config = readConfig();
        const userName = config.currentUserName;
        if (!userName) {
            throw new Error('User not logged in');
        }

        const user = await getUserByName(userName);
        if (!user) {
            throw new Error(`User ${config.currentUserName} not found`);
        }

        await handler(cmdName, user, ...args);
    }
}

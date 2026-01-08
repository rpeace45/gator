import { setUser } from "./config";

type CommandHandler = (cmdName: string, ...args: string[]) => void;
export type CommandRegistry = Record<string, CommandHandler>;

export function registerCommand(registry: CommandRegistry, cmdName: string, handler: CommandHandler) {
    registry[cmdName] = handler;
}

export function runCommand(registry: CommandRegistry, cmdName: string, ...args: string[]) {
    const cmd = registry[cmdName];

    cmd(cmdName, ...args);
}

export function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error(`Missing username\nUsage: ${cmdName} <name>`);
    }

    setUser(args[0]);

    console.log(`Success! User set to ${args[0]}.`);
}
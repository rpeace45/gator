import { CommandRegistry, registerCommand, runCommand, middlewareLoggedIn } from "./commands/commandManager";
import { handlerGetUsers, handlerLogin, handlerRegister } from "./commands/users";
import { handlerReset } from "./commands/reset";
import { handlerAddFeed, handlerAgg, handlerFeeds, handlerFollow, handlerFollowing, handlerUnfollow } from "./commands/feeds";
import { handlerBrowse } from "./commands/posts";

async function main() {
	const cmdReg: CommandRegistry = {};
	registerCommand(cmdReg, 'login', handlerLogin);
	registerCommand(cmdReg, 'register', handlerRegister);
	registerCommand(cmdReg, 'reset', handlerReset);
	registerCommand(cmdReg, 'users', handlerGetUsers);
	registerCommand(cmdReg, 'agg', handlerAgg);
	registerCommand(cmdReg, 'addfeed', middlewareLoggedIn(handlerAddFeed));
	registerCommand(cmdReg, 'feeds', handlerFeeds);
	registerCommand(cmdReg, 'follow', middlewareLoggedIn(handlerFollow));
	registerCommand(cmdReg, 'following', middlewareLoggedIn(handlerFollowing));
	registerCommand(cmdReg, 'unfollow', middlewareLoggedIn(handlerUnfollow));
	registerCommand(cmdReg, 'browse', middlewareLoggedIn(handlerBrowse));

	const input = process.argv.slice(2);

	if (input.length < 1) {
		console.log('Missing command');
		process.exit(1);
	}

	const cmd = input[0];
	const cmdArgs = input.slice(1);

	try {
		await runCommand(cmdReg, cmd, ...cmdArgs);
	} catch (error) {
		if (error instanceof Error) {
			console.error(`Error running command '${cmd}':`, error.message);
		} else {
			console.error(`Error running '${cmd}': ${error}`);
		}
		process.exit(1);
	}
	process.exit(0);
}

main();

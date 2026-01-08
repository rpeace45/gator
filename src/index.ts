import { readConfig } from "./config";
import { CommandRegistry, registerCommand, handlerLogin, runCommand } from "./commands";
import { exit } from "node:process";

function main() {
	const cmdReg: CommandRegistry = {};
	registerCommand(cmdReg, 'login', handlerLogin);

	const input = process.argv.slice(2);

	if (input.length < 1) {
		console.log('Missing command');
		process.exit(1);
	}

	const cmd = input[0];
	const cmdArgs = input.slice(1);

	try {
		runCommand(cmdReg, cmd, ...cmdArgs);
	} catch (error) {
		if (error instanceof Error) {
			console.error(`Error running command ${cmd}:`, error.message);
		} else {
			console.error(`Error running ${cmd}: ${error}`);
		}
		process.exit(1);
	}
}

main();

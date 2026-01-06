import { setUser, readConfig } from "./config";

function main() {
	setUser('Riley');

	const config = readConfig();

	console.log(config);
}

main();

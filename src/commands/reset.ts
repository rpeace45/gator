import { truncateUsers } from "src/lib/db/queries/users";

export async function handlerReset(_: string) {
    await truncateUsers();
    console.log('Database reset successfully!');
}
import fs from "fs";
import os from "os";
import path from "path";

type Config = {
    dbUrl: string;
    currentUserName: string;
}

// Sets the username in the config file
export function setUser(username: string): void {
    const currentConfig = readConfig();
    currentConfig.currentUserName = username;
    
    const configPath = getConfigFilePath();

    const config = JSON.stringify({
        db_url: currentConfig.dbUrl,
        current_user_name: currentConfig.currentUserName
    });

    fs.writeFileSync(configPath, config, {
        encoding: 'utf-8'
    })
}

// Reads the config file and parses the data, returning a Config object
export function readConfig() {
    const configPath = getConfigFilePath();

    const configData = fs.readFileSync(configPath, "utf-8");
    
    const rawConfig = JSON.parse(configData);
    const config = validateConfig(rawConfig);

    return config;
}

// Helper function to validate the config data
function validateConfig(rawConfig: any) {
    if (!rawConfig.db_url || typeof rawConfig.db_url !== "string") {
        throw new Error("Missing db_url");
    }

    if ((!rawConfig.current_user_name && rawConfig.current_user_name !== "") 
            || typeof rawConfig.current_user_name !== "string") {
        throw new Error("Missing current_user_name");
    }

    const config: Config = {
        dbUrl: rawConfig.db_url,
        currentUserName: rawConfig.current_user_name,
    };

    return config;
}

// Helper function to build the path to the config file
function getConfigFilePath(): string {
    const homeDir = os.homedir();

    const configPath = path.join(homeDir, ".gatorconfig.json");

    return configPath;
}
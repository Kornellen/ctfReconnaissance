import { exit } from "process";
import { EXITS } from "..";
import { isUsingResultFiles } from "../config/typeGuards";
import { FileHelper } from "./FileHelper";
import { exec } from "child_process";

export class PerformScanning {
  private static gobusterPorts: number[] | undefined =
    process.env.GOBUSTER_PORTS?.split(",").map((port) => Number(port));

  private static resultFilePath: string = isUsingResultFiles()
    ? String(process.env.RESULT_FILE_PATH)
    : __dirname;
  public static async performNmap(targetAddr: string): Promise<void> {
    try {
      console.log("Starting nmap scanning...");
      const command = `sudo nmap -sV -sC -p- ${targetAddr}`;

      const execResponse = exec(command, (stdout, error) => {
        if (error) {
          throw error;
        }

        return stdout;
      });

      if (!execResponse.stdout)
        throw new Error("nmap scanning result not found");

      const nmapResult = execResponse.stdout.read();

      this.formatNmapResponse(nmapResult);

      if (this.gobusterPorts === undefined) {
        throw new Error("Invalid ports or misconfigured .env file");
      }

      if (isUsingResultFiles()) {
        FileHelper.prepareResultFile(
          "nmap_result.txt",
          nmapResult,
          this.resultFilePath
        );
      }

      this.gobusterPorts.forEach(
        async (port) => await this.performGobuster(targetAddr, port)
      );
    } catch (error) {
      console.error(`There was an error: ${error}`);
      exit(EXITS.EXIT_FAILURE);
    }
  }

  public static formatNmapResponse(response: string): void {
    try {
      const lines = response.split("\n");

      const openPorts = lines
        .map((line) => line.trim())
        .filter((line) => /^\d+\//.test(line));

      console.log(`Open ports: \n${openPorts.join("\n")}`);

      const webPorts = openPorts
        .map((port) => parseInt(port.split("/")[0]))
        .filter((port) => [80, 443].includes(port));

      if (webPorts.length === 0)
        throw new Error("There wasn't any open ports like [80, 443]");

      this.gobusterPorts = webPorts;
    } catch (error) {
      if (error instanceof Error) console.warn(error.message);

      exit(EXITS.EXIT_WARN);
    }
  }

  public static async performGobuster(
    targetAddr: string,
    port: number
  ): Promise<void> {
    try {
      console.log("Starting Web Page scan via Gobuster...");
      const isHttps = port === 443;
      const url = `${isHttps ? "https" : "http"}://${targetAddr}:${port}`;

      const wordlist = process.env.WORDLIST;

      const command = `gobuster dir -u ${url} -w ${wordlist} ${
        isHttps ? "-k" : ""
      }`;

      const execResponse = exec(command, (stdout, error) => {
        if (error) {
          throw error;
        }

        return stdout;
      });

      if (execResponse.stdout) {
        if (isUsingResultFiles()) {
          FileHelper.prepareResultFile(
            "nmap_result.txt",
            execResponse.stdout?.read(),
            this.resultFilePath
          );
        }
        console.log(
          `Results for port [${port}]:\n${execResponse.stdout.read()}`
        );
      }
    } catch (error) {
      console.error(`There was an error: ${error}`);
      exit(EXITS.EXIT_FAILURE);
    }
  }
}

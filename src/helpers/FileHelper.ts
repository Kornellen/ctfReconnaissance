import fs from "fs";
import path from "path";
import { isError } from "../config/typeGuards";
import { EXITS } from "..";
import { exit } from "process";

export class FileHelper {
  public static async prepareResultFile(
    fileName: string,
    content: string,
    filePath: string
  ): Promise<void> {
    try {
      fs.writeFile(
        path.join(filePath, fileName),
        content,
        { encoding: "utf-8" },
        (error) => {
          if (error) throw new Error("There was an error creating result file");
        }
      );

      console.log(`Results are saved in: ${path.join(filePath, fileName)}`);
    } catch (error) {
      if (isError(error)) {
        console.error(error.message);
      }
      exit(EXITS.EXIT_FAILURE);
    }
  }
}

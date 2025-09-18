#!/usr/bin/env node

import colors from "colors";
import dotenv from "dotenv";
import { PerformScanning } from "./helpers/PerformScanning";

dotenv.config({ quiet: true });
colors.enabled;

export enum EXITS {
  EXIT_FAILURE = 1,
  EXIT_WARN = -1,
  EXIT_SUCCESS = 0,
}

const year = new Date().getFullYear();

const START_MESSAGE = `-----------------------------------------------------------
--------      Web Page reconnaissance tool    --------------
-----------------------------------------------------------
--------        Uses Nmap and Gobuster        -------------
-----------------------------------------------------------
--------        For legal purposes only       -------------
-----------------------------------------------------------
-------- \u00A9     Kornellen       ${year}   -------------
-----------------------------------------------------------
`;

class Program {
  private address: string;

  constructor() {
    this.address = process.argv[2];
  }

  public main(): void {
    console.log(START_MESSAGE);
    console.log("\n");
    console.log(`Target: ${this.address}`.green);

    PerformScanning.performNmap(this.address);
  }
}

new Program().main();

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const solc = require("solc");

const contractName = "ArcInvoiceReceiptRegistry";
const sourcePath = path.join(process.cwd(), "contracts", `${contractName}.sol`);
const source = readFileSync(sourcePath, "utf8");

const input = {
  language: "Solidity",
  sources: {
    [`${contractName}.sol`]: {
      content: source,
    },
  },
  settings: {
    optimizer: {
      enabled: true,
      runs: 200,
    },
    outputSelection: {
      "*": {
        "*": ["abi", "evm.bytecode.object"],
      },
    },
  },
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));
const errors = output.errors ?? [];
const blockingErrors = errors.filter((error) => error.severity === "error");

errors.forEach((error) => {
  const logger = error.severity === "error" ? console.error : console.warn;
  logger(error.formattedMessage);
});

if (blockingErrors.length > 0) {
  process.exit(1);
}

const compiled = output.contracts?.[`${contractName}.sol`]?.[contractName];

if (!compiled?.abi || !compiled?.evm?.bytecode?.object) {
  throw new Error(`Could not compile ${contractName}.`);
}

const artifact = {
  contractName,
  abi: compiled.abi,
  bytecode: `0x${compiled.evm.bytecode.object}`,
};

const artifactDir = path.join(process.cwd(), "artifacts");
mkdirSync(artifactDir, { recursive: true });
writeFileSync(
  path.join(artifactDir, `${contractName}.json`),
  JSON.stringify(artifact, null, 2),
);

console.log(`Compiled ${contractName}`);

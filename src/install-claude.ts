#!/usr/bin/env node

/**
 * One-line installer for Claude Code
 * Usage: npx nano-banana-mcp install --key YOUR_GEMINI_API_KEY
 */

import fs from "fs";
import path from "path";
import os from "os";

interface McpServerConfig {
  type: string;
  command: string;
  args: string[];
  env?: Record<string, string>;
}

interface ClaudeConfig {
  mcpServers?: Record<string, McpServerConfig>;
  [key: string]: unknown;
}

const CLAUDE_CONFIG_PATH = path.join(os.homedir(), ".claude.json");

function printUsage(): void {
  console.log(`
🍌 Nano-Banana MCP Installer for Claude Code

Usage:
  npx nano-banana-mcp install --key YOUR_GEMINI_API_KEY
  npx nano-banana-mcp install              # (will prompt or use GEMINI_API_KEY env var)
  npx nano-banana-mcp uninstall            # Remove from Claude Code

Options:
  --key, -k    Your Gemini API key from Google AI Studio
  --help, -h   Show this help message

Examples:
  npx nano-banana-mcp install --key AIzaSy...
  GEMINI_API_KEY=AIzaSy... npx nano-banana-mcp install
`);
}

function loadClaudeConfig(): ClaudeConfig {
  try {
    if (fs.existsSync(CLAUDE_CONFIG_PATH)) {
      const content = fs.readFileSync(CLAUDE_CONFIG_PATH, "utf-8");
      return JSON.parse(content);
    }
  } catch (error) {
    console.error("⚠️  Could not read existing Claude config, creating new one");
  }
  return {};
}

function saveClaudeConfig(config: ClaudeConfig): void {
  fs.writeFileSync(CLAUDE_CONFIG_PATH, JSON.stringify(config, null, 2));
}

function install(apiKey: string): void {
  console.log("🍌 Installing Nano-Banana MCP for Claude Code...\n");

  const config = loadClaudeConfig();

  if (!config.mcpServers) {
    config.mcpServers = {};
  }

  config.mcpServers["nano-banana"] = {
    type: "stdio",
    command: "npx",
    args: ["-y", "nano-banana-mcp"],
    env: {
      GEMINI_API_KEY: apiKey,
    },
  };

  saveClaudeConfig(config);

  console.log("✅ Nano-Banana MCP installed successfully!\n");
  console.log("📍 Config location: " + CLAUDE_CONFIG_PATH);
  console.log("\n🔄 Next steps:");
  console.log("   1. Restart Claude Code");
  console.log("   2. The nano-banana tools will be available:");
  console.log("      • generate_image - Create images from prompts");
  console.log("      • edit_image - Modify existing images");
  console.log("      • continue_editing - Refine the last image");
  console.log("\n💡 Try: \"Generate an image of a sunset over mountains\"");
}

function uninstall(): void {
  console.log("🍌 Uninstalling Nano-Banana MCP from Claude Code...\n");

  const config = loadClaudeConfig();

  if (config.mcpServers && config.mcpServers["nano-banana"]) {
    delete config.mcpServers["nano-banana"];
    saveClaudeConfig(config);
    console.log("✅ Nano-Banana MCP uninstalled successfully!");
    console.log("\n🔄 Restart Claude Code to apply changes.");
  } else {
    console.log("ℹ️  Nano-Banana MCP was not installed.");
  }
}

function main(): void {
  const args = process.argv.slice(2);

  // Check if this is the main MCP server process (no install/uninstall args)
  if (args.length === 0 || (!args.includes("install") && !args.includes("uninstall") && !args.includes("--help") && !args.includes("-h"))) {
    // Not an install command - let the main server handle it
    return;
  }

  if (args.includes("--help") || args.includes("-h")) {
    printUsage();
    process.exit(0);
  }

  if (args.includes("uninstall")) {
    uninstall();
    process.exit(0);
  }

  if (args.includes("install")) {
    // Get API key from args or environment
    let apiKey: string | undefined;

    const keyIndex = args.findIndex((a) => a === "--key" || a === "-k");
    if (keyIndex !== -1 && args[keyIndex + 1]) {
      apiKey = args[keyIndex + 1];
    } else {
      apiKey = process.env.GEMINI_API_KEY;
    }

    if (!apiKey) {
      console.error("❌ Error: Gemini API key required\n");
      console.error("Provide it via:");
      console.error("  --key YOUR_KEY");
      console.error("  or GEMINI_API_KEY environment variable");
      console.error("\nGet a key at: https://aistudio.google.com/");
      process.exit(1);
    }

    install(apiKey);
    process.exit(0);
  }
}

// Run if called directly
main();

export { install, uninstall };

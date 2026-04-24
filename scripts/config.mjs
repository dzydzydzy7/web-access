#!/usr/bin/env node
// config.mjs - 管理 CDP Proxy 配置开关
//
// 用法：
//   node config.mjs get                    # 查看当前配置
//   node config.mjs set disableClick true  # 禁止点击
//   node config.mjs set disableClick false # 允许点击
//   node config.mjs toggle disableClick    # 切换开关

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG_FILE = path.join(ROOT, 'config.json');

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
  } catch {
    return { disableClick: false };
  }
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2) + '\n');
}

function printUsage() {
  console.log(`
用法：
  node config.mjs get                    查看当前配置
  node config.mjs set <key> <value>      设置配置项
  node config.mjs toggle <key>           切换布尔开关

配置项：
  disableClick   是否禁止点击操作（true/false）
`);
}

function parseValue(v) {
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (!isNaN(Number(v))) return Number(v);
  return v;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === '-h' || args[0] === '--help') {
    printUsage();
    process.exit(0);
  }

  const cmd = args[0];
  const config = loadConfig();

  if (cmd === 'get') {
    console.log(JSON.stringify(config, null, 2));
    return;
  }

  if (cmd === 'set') {
    const key = args[1];
    const value = args[2];
    if (!key || value === undefined) {
      console.error('用法: node config.mjs set <key> <value>');
      process.exit(1);
    }
    config[key] = parseValue(value);
    saveConfig(config);
    console.log(`已设置 ${key} = ${config[key]}`);
    return;
  }

  if (cmd === 'toggle') {
    const key = args[1];
    if (!key || typeof config[key] !== 'boolean') {
      console.error('toggle 只能用于布尔值配置项');
      process.exit(1);
    }
    config[key] = !config[key];
    saveConfig(config);
    console.log(`已切换 ${key} = ${config[key]}`);
    return;
  }

  console.error(`未知命令: ${cmd}`);
  printUsage();
  process.exit(1);
}

main();

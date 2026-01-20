// import dotenv from 'dotenv';
// import path from 'path';

// // 优先读取 frontend/.env.local（部署脚本自动更新）
// dotenv.config({ path: path.resolve(__dirname, '../../frontend/.env.local') });

// export const RPC_URL = process.env.VITE_RPC_URL || 'http://127.0.0.1:8545';
// export const PRIVATE_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80'; // Anvil Account #0 (Operator)
// export const EXCHANGE_ADDRESS = process.env.VITE_EXCHANGE_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';
import dotenv from 'dotenv';
import path from 'path';

// 显式加载前端部署生成的环境变量
dotenv.config({
  path: path.resolve(__dirname, '../../frontend/.env.local'),
});

/**
 * RPC
 */
export const RPC_URL =
  process.env.VITE_RPC_URL ?? 'http://127.0.0.1:8545';

/**
 * Operator 私钥（课程固定）
 */
export const PRIVATE_KEY =
  '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';

/**
 * Exchange 合约地址（必须存在）
 * ❗ 不允许 silent fallback
 */
const exchangeAddress = process.env.VITE_EXCHANGE_ADDRESS;

if (!exchangeAddress) {
  throw new Error(
    '[Keeper config] VITE_EXCHANGE_ADDRESS is not set. ' +
    'Make sure frontend/.env.local contains it.'
  );
}

export const EXCHANGE_ADDRESS = exchangeAddress as `0x${string}`;

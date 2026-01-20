import { createPublicClient, createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { foundry } from 'viem/chains';
import { RPC_URL, PRIVATE_KEY } from './config';

export const account = privateKeyToAccount(PRIVATE_KEY as `0x${string}`);

export const publicClient = createPublicClient({
    chain: foundry,
    transport: http(RPC_URL)
});

export const walletClient = createWalletClient({
    account,
    chain: foundry,
    transport: http(RPC_URL)
});
// import { createPublicClient, createWalletClient, http } from 'viem';
// import { privateKeyToAccount } from 'viem/accounts';
// import { foundry } from 'viem/chains';
// import { RPC_URL, PRIVATE_KEY } from './config';

// // ========== 核心修复：增加配置校验 ==========
// if (!PRIVATE_KEY || PRIVATE_KEY.length !== 66 || !PRIVATE_KEY.startsWith('0x')) {
//     console.error('❌ PRIVATE_KEY 配置错误（必须是 0x 开头的 64 位十六进制字符串）');
//     process.exit(1);
// }
// if (!RPC_URL) {
//     console.error('❌ RPC_URL 未配置，请检查 config.ts/.env');
//     process.exit(1);
// }

// // ========== 初始化账户（Operator 账户，需有 OPERATOR_ROLE） ==========
// export const account = privateKeyToAccount(PRIVATE_KEY as `0x${string}`);
// console.log(`✅ 已初始化 Operator 账户: ${account.address}`);

// // ========== 初始化 Public Client（只读） ==========
// export const publicClient = createPublicClient({
//     chain: foundry,
//     transport: http(RPC_URL),
//     // 增加超时配置，避免卡住
//     batch: { multicall: { batchSize: 1_000, wait: 100 } },
// });

// // ========== 初始化 Wallet Client（可写） ==========
// export const walletClient = createWalletClient({
//     account: account, // 绑定账户（关键：之前可能未正确绑定）
//     chain: foundry,
//     transport: http(RPC_URL),
//     // 增加交易配置
//     pollingInterval: 1_000,
// });

// console.log(`✅ Client 初始化完成 | RPC: ${RPC_URL}`);
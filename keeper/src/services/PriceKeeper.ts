import { walletClient, publicClient } from '../client';
import { EXCHANGE_ABI } from '../abi';
import { EXCHANGE_ADDRESS as ADDRESS } from '../config';

/**
 * PriceKeeper Service - 脚手架版本
 * 
 * 这个服务负责定期更新交易所的指数价格。
 * 
 * TODO: 学生需要实现 updatePrice 函数：
 * 1. 从 Pyth Network 获取 ETH/USD 价格
 * 2. 转换为合约精度 (1e18)
 * 3. 调用合约的 updateIndexPrice 函数更新价格
 */
export class PriceKeeper {
    private intervalId: NodeJS.Timeout | null = null;
    private isRunning = false;

    // Pyth ETH/USD Price Feed ID
    private readonly PYTH_ETH_ID = '0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace';

    constructor(private intervalMs: number = 5000) { }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        console.log(`[PriceKeeper] Starting price updates every ${this.intervalMs}ms...`);

        this.updatePrice();
        this.intervalId = setInterval(() => this.updatePrice(), this.intervalMs);
    }

    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
        console.log('[PriceKeeper] Stopped.');
    }

    /**
     * 更新价格
     * 
     * TODO: 实现此函数，参考 day4-guide.md Step 5
     */
   private async updatePrice() {
    try {
        // 1. 从 Pyth 获取价格
        const res = await fetch(`https://hermes.pyth.network/v2/updates/price/latest?ids[]=${this.PYTH_ETH_ID}`);
        const data = await res.json();
        const priceInfo = data.parsed[0].price;

        // 2. 解析价格 (price = p * 10^expo)
        const p = BigInt(priceInfo.price);
        const expo = priceInfo.expo;

        // 3. 转换为 1e18 精度 (Wei)
        // 公式: p * 10^expo * 10^18 = p * 10^(18 + expo)
        const priceWei = p * (10n ** BigInt(18 + expo));

        console.log(`[PriceKeeper] Fetched ETH price: $${Number(p) * Math.pow(10, expo)} -> ${priceWei} wei`);

        // 4. 调用合约更新价格
        const hash = await walletClient.writeContract({
            address: ADDRESS as `0x${string}`,
            abi: EXCHANGE_ABI,
            functionName: 'updateIndexPrice',
            args: [priceWei]
        });
        await publicClient.waitForTransactionReceipt({ hash });
        console.log(`[PriceKeeper] cdPrice updated on-chain, tx: ${hash}`);

    } catch (e) {
        console.error('[PriceKeeper] Error updating price:', e);
    }
}
// private async updatePrice() {
//     try {
//         const res = await fetch(
//             `https://hermes.pyth.network/v2/updates/price/latest?ids[]=${this.PYTH_ETH_ID}`
//         );
//         const data = await res.json();
//         const priceInfo = data.parsed[0].price;

//         const p = BigInt(priceInfo.price); // e.g. 319947443980
//         const expo = priceInfo.expo;       // e.g. -8

//         // ✅ 正确处理 expo
//         let priceWei: bigint;
//         if (expo >= 0) {
//             priceWei = p * (10n ** BigInt(18 + expo));
//         } else {
//             priceWei = p * (10n ** 18n) / (10n ** BigInt(-expo));
//         }

//         console.log(
//             `[PriceKeeper] Fetched ETH price: $${Number(p) * Math.pow(10, expo)} -> ${priceWei} wei`
//         );

//         // ✅ 强校验，防止 silent bug
//         if (priceWei <= 0n) {
//             throw new Error(`Invalid priceWei: ${priceWei.toString()}`);
//         }

//         const hash = await walletClient.writeContract({
//             address: ADDRESS as `0x${string}`,
//             abi: EXCHANGE_ABI,
//             functionName: 'updateIndexPrice',
//             args: [priceWei],
//         });

//         await publicClient.waitForTransactionReceipt({ hash });
//         console.log(`[PriceKeeper] Price updated on-chain, tx: ${hash}`);

//     } catch (e) {
//         console.error('[PriceKeeper] Error updating price:', e);
//     }
// }

}
// import { walletClient, publicClient } from '../client';
// import { EXCHANGE_ABI } from '../abi';
// import { EXCHANGE_ADDRESS as ADDRESS } from '../config';

// /**
//  * PriceKeeper Service - 修复版
//  */
// export class PriceKeeper {
//     private intervalId: NodeJS.Timeout | null = null;
//     private isRunning = false;

//     // Pyth ETH/USD Price Feed ID
//     private readonly PYTH_ETH_ID = '0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace';

//     constructor(private intervalMs: number = 5000) { }

//     start() {
//         if (this.isRunning) return;
//         this.isRunning = true;
//         console.log(`[PriceKeeper] Starting price updates every ${this.intervalMs}ms...`);

//         this.updatePrice();
//         this.intervalId = setInterval(() => this.updatePrice(), this.intervalMs);
//     }

//     stop() {
//         if (this.intervalId) {
//             clearInterval(this.intervalId);
//             this.intervalId = null;
//         }
//         this.isRunning = false;
//         console.log('[PriceKeeper] Stopped.');
//     }

//     /**
//      * 更新价格（修复核心错误）
//      */
//     private async updatePrice() {
//         try {
//             // ========== 前置校验（解决 undefined 核心问题） ==========
//             if (!ADDRESS || ADDRESS === '0x') {
//                 throw new Error('EXCHANGE_ADDRESS 未配置，请检查 config.ts/.env');
//             }
//             if (!EXCHANGE_ABI || !Array.isArray(EXCHANGE_ABI)) {
//                 throw new Error('EXCHANGE_ABI 格式错误，必须是数组');
//             }
//             if (!walletClient || !publicClient) {
//                 throw new Error('walletClient/publicClient 初始化失败');
//             }

//             // ========== 1. 从 Pyth 获取价格（增加异常处理） ==========
//             const res = await fetch(`https://hermes.pyth.network/v2/updates/price/latest?ids[]=${this.PYTH_ETH_ID}`);
//             if (!res.ok) throw new Error(`Pyth API 请求失败: ${res.status} ${res.statusText}`);
            
//             const data = await res.json();
//             // 校验 Pyth 返回数据结构
//             if (!data.parsed || data.parsed.length === 0 || !data.parsed[0].price) {
//                 throw new Error('Pyth 返回价格数据为空或格式错误');
//             }
//             const priceInfo = data.parsed[0].price;

//             // ========== 2. 解析价格（修复大数计算） ==========
//             // 兼容 Pyth 返回的价格格式（可能是字符串/数字）
//             const rawPrice = Number(priceInfo.price);
//             const expo = Number(priceInfo.expo);
//             if (isNaN(rawPrice) || isNaN(expo)) {
//                 throw new Error('Pyth 价格/指数解析失败（非数字）');
//             }

//             // 计算原始美元价格（p * 10^expo）
//             const ethPriceUsd = rawPrice * Math.pow(10, expo);
//             // 转换为 1e18 精度（合约要求）- 改用更安全的方式
//             const priceWei = BigInt(Math.round(ethPriceUsd * 1e18));

//             console.log(`[PriceKeeper] Fetched ETH price: $${ethPriceUsd.toFixed(6)} -> ${priceWei} wei`);

//             // ========== 3. 调用合约更新价格（核心修复 ABI 编码） ==========
//             // 显式合并 updateIndexPrice 的 ABI（避免全局 ABI 缺失）
//             const fullAbi = [
//                 // 基础 ABI（保留原有）
//                 ...EXCHANGE_ABI,
//                 // 显式添加 updateIndexPrice 函数（确保编码成功）
//                 {
//                     inputs: [{ name: "newIndexPrice", type: "uint256" }],
//                     name: "updateIndexPrice",
//                     outputs: [],
//                     stateMutability: "nonpayable",
//                     type: "function"
//                 }
//             ];

//             const hash = await walletClient.writeContract({
//                 address: ADDRESS as `0x${string}`, // 强制合法地址格式
//                 abi: fullAbi,
//                 functionName: 'updateIndexPrice',
//                 args: [priceWei], // 确保是 BigInt 类型
//             });

//             // 等待交易上链确认
//             const receipt = await publicClient.waitForTransactionReceipt({ hash, timeout: 10_000 });
//             if (receipt.status === 'success') {
//                 console.log(`[PriceKeeper] 价格更新成功 | TX: ${hash}`);
//             } else {
//                 throw new Error(`交易失败 | TX: ${hash}`);
//             }

//         } catch (e) {
//             console.error('[PriceKeeper] Error updating price:', (e as Error).message);
//         }
//     }
// }
// Auto-generated ABI from forge build output
// This file is updated automatically by run-anvil-deploy.sh
// Run `./run-anvil-deploy.sh` or `./quickstart.sh` to regenerate

// 核心修改：默认导入 JSON 文件，再重命名为 EXCHANGE_ABI
import ABI from './ExchangeABI.json';

// 导出供其他文件使用（保持原有导出名，不影响其他代码）
export const EXCHANGE_ABI = ABI;

// 类型定义（TypeScript 用）
export type ExchangeAbi = typeof EXCHANGE_ABI;
import type { DeviceRow } from './ledger';

/**
 * 当前后端：
 * - NEXT_PUBLIC_TARGET 显式指定时以它为准；
 * - 未指定时，如果只有 CloudBase 配置，则自动走 CloudBase；
 * - 其余情况默认 Supabase。
 */
export type BackendTarget = 'supabase' | 'cloudbase';

export function getBackendTarget(): BackendTarget {
  const target = (process.env.NEXT_PUBLIC_TARGET ?? '').toLowerCase();
  if (target === 'cloudbase' || target === 'supabase') return target;

  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
  const hasCloudBase = Boolean(
    process.env.NEXT_PUBLIC_CLOUDBASE_ENV_ID &&
      process.env.NEXT_PUBLIC_CLOUDBASE_PUBLISHABLE_KEY,
  );

  if (!hasSupabase && hasCloudBase) return 'cloudbase';
  return 'supabase';
}

type TcbModule = typeof import('@cloudbase/js-sdk');
type TcbApp = ReturnType<TcbModule['init']>;

let cloudbaseApp: TcbApp | null = null;

function errorMessageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message) return message;
  }
  return '查询 ledger 失败';
}

/** Supabase 客户端按需加载，CloudBase 构建不需要 Supabase 环境变量 */
async function loadSupabaseClient() {
  const { getSupabaseClient } = await import('./supabaseClient');
  return getSupabaseClient();
}

/** CloudBase JS SDK 按需加载，避免在 Next.js 预渲染阶段执行 Node 适配器 */
async function getCloudBaseApp(): Promise<TcbApp> {
  if (cloudbaseApp) return cloudbaseApp;

  const envId = process.env.NEXT_PUBLIC_CLOUDBASE_ENV_ID;
  const publishableKey = process.env.NEXT_PUBLIC_CLOUDBASE_PUBLISHABLE_KEY;

  if (!envId || !publishableKey) {
    throw new Error(
      'CloudBase 配置缺失：请设置 NEXT_PUBLIC_CLOUDBASE_ENV_ID 和 NEXT_PUBLIC_CLOUDBASE_PUBLISHABLE_KEY',
    );
  }

  const mod = await import('@cloudbase/js-sdk');
  const cloudbase = (mod as TcbModule & { default?: TcbModule }).default ?? mod;

  cloudbaseApp = cloudbase.init({
    env: envId,
    region: process.env.NEXT_PUBLIC_CLOUDBASE_REGION || 'ap-shanghai',
    accessKey: publishableKey,
  });

  return cloudbaseApp;
}

/**
 * 统一读取 ledger 整张表，返回数组给页面使用。
 *
 * Supabase:  supabase.from('ledger').select('*')
 * CloudBase: app.rdb().from('ledger').select()
 *
 * 注意：CloudBase 的 database().collection() 是文档型数据库写法；
 * PostgreSQL 版必须用 rdb()，两者不能混用。
 */
export async function fetchLedgerData(): Promise<DeviceRow[]> {
  if (getBackendTarget() === 'cloudbase') {
    const app = await getCloudBaseApp();

    // CloudBase 有两种数据库：PostgreSQL 用 rdb()，文档型才用 database().collection()
    const cloudbaseDb = (process.env.NEXT_PUBLIC_CLOUDBASE_DB ?? 'postgres').toLowerCase();

    if (cloudbaseDb === 'document') {
      const { data } = await app.database().collection('ledger').get();
      return Array.isArray(data) ? (data as DeviceRow[]) : [];
    }

    const { data, error } = await app.rdb().from('ledger').select();
    if (error) throw new Error(errorMessageOf(error));
    return Array.isArray(data) ? (data as DeviceRow[]) : [];
  }

  const supabase = await loadSupabaseClient();
  if (!supabase) {
    throw new Error(
      'Supabase 未配置：请设置 NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY，或改用 NEXT_PUBLIC_TARGET=cloudbase',
    );
  }

  const { data, error } = await supabase.from('ledger').select('*');

  if (error) throw new Error(errorMessageOf(error));
  return Array.isArray(data) ? (data as DeviceRow[]) : [];
}

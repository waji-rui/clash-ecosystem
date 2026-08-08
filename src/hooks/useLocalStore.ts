import { useEffect, useState } from 'react';

/** 极简 localStorage 状态：自动持久化 */
export function useLocalStore<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key);
      return s ? (JSON.parse(s) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* 忽略写入失败（如隐私模式） */
    }
  }, [key, value]);

  return [value, setValue] as const;
}

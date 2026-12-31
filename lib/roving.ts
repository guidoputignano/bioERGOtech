/** The tab that a key leads to, for a list of tabs that wraps around. Undefined for any other key. */
export function nextTab(key: string, active: number, count: number): number | undefined {
  const last = count - 1;
  return {
    ArrowRight: active === last ? 0 : active + 1,
    ArrowDown: active === last ? 0 : active + 1,
    ArrowLeft: active === 0 ? last : active - 1,
    ArrowUp: active === 0 ? last : active - 1,
    Home: 0,
    End: last,
  }[key];
}

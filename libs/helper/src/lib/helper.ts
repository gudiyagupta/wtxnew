export function helper(): string {
  return 'helper';
}

export const isOwner = (role: string) => role === 'OWNER';
export const isEditor = (role: string) => role === 'EDITOR';
export const isViewer = (role: string) => role === 'VIEWER';
import type { ChatSession, FileRecord, ApiKeyRecord, TeamMember } from "@/types";

const KEYS = {
  chats: "neuroflow-demo-chats",
  files: "neuroflow-demo-files",
  apiKeys: "neuroflow-demo-api-keys",
  team: "neuroflow-demo-team",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

export const demoChats = {
  list: (): ChatSession[] => read(KEYS.chats, []),
  save: (chats: ChatSession[]) => write(KEYS.chats, chats),
  upsert: (chat: ChatSession) => {
    const list = demoChats.list();
    const i = list.findIndex((c) => c.id === chat.id);
    if (i >= 0) list[i] = chat;
    else list.unshift(chat);
    demoChats.save(list);
    return list;
  },
};

export const demoFiles = {
  list: (): FileRecord[] => read(KEYS.files, []),
  add: (file: FileRecord) => {
    const list = [file, ...demoFiles.list()];
    write(KEYS.files, list);
    return list;
  },
};

export const demoApiKeys = {
  list: (): ApiKeyRecord[] => read(KEYS.apiKeys, []),
  add: (key: ApiKeyRecord) => {
    const list = [key, ...demoApiKeys.list()];
    write(KEYS.apiKeys, list);
    return list;
  },
  remove: (id: string) => {
    const list = demoApiKeys.list().filter((k) => k.id !== id);
    write(KEYS.apiKeys, list);
    return list;
  },
};

export const demoTeam = {
  list: (): TeamMember[] => read(KEYS.team, []),
  add: (member: TeamMember) => {
    const list = [...demoTeam.list(), member];
    write(KEYS.team, list);
    return list;
  },
};

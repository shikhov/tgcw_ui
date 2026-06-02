export interface Rule {
  regex: string;
  eval: string;
}

export interface ExRule {
  regex: string;
  eval: string;
}

export interface Output {
  rules?: Rule[];
  any_matching?: boolean;
  hide_forward?: boolean;
  filter_dupes?: boolean;
  all_messages?: boolean;
  ex_rules?: ExRule[];
  exec?: boolean;
  exec_code?: string;
  output_channel: string | number;
}

export interface Profile {
  _id?: string;
  name: string;
  enable: boolean;
  channels: (string | number)[];
  output: Output[];
  lastupdate?: string | Date | number;
}

export interface ProfileInSettings {
  name: string;
  enable: boolean;
}

export interface Settings {
  _id: string;
  profiles: ProfileInSettings[];
  sleeptimer: number | string;
  logchatid?: number | null;
  api_id?: number | null;
  api_hash?: string | null;
  session?: string | null;
  telethon_loglevel?: number;
  debug: boolean;
}

export interface LogEntry {
  _id: string;
  ts: number;
  level: string | number;
  message: string;
}


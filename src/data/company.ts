export const STATES = {
  DL: 'Delhi',
  GJ: 'Gujarat',
  KA: 'Karnataka',
  KL: 'Kerala',
  MH: 'Maharashtra',
  RJ: 'Rajasthan',
  TN: 'Tamil Nadu',
  TG: 'Telangana',
  UP: 'Uttar Pradesh',
  WB: 'West Bengal',
} as const;

export const STATUSES = ['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation'] as const;

export type State = (typeof STATES)[keyof typeof STATES];
export type Status = (typeof STATUSES)[number];

export type Company = {
  number: string;
  name: string;
  oldName: string | null;
  state: State;
  /** Date of incorporation, as YYYY-MM-DD. */
  incorporated: string;
  status: Status;
  /** Paid-up capital in rupees. */
  capital: number;
};

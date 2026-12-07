export type Rep = {
  _id: string;
  name: string;
  initials: string;
  role: string;
  quota: number;
  region: string;
};

export type Account = {
  _id: string;
  name: string;
  industry: string;
  region: string;
  size: string;
  ownerId: string;
  health: 'healthy' | 'watch' | 'risk';
  arr: number;
  since: string;
};

export type Contact = {
  _id: string;
  accountId: string;
  name: string;
  title: string;
  email: string;
  phone?: string;
  ownerId: string;
  lastTouchAt: Date | null;
  stage: string;
  source: string;
};

export type Deal = {
  _id: string;
  accountId: string;
  contactId: string;
  ownerId: string;
  name: string;
  stage: 'discovery' | 'evaluation' | 'proposal' | 'negotiation' | 'won' | 'lost';
  amount: number;
  probability: number;
  createdAt: Date;
  expectedCloseAt: Date;
  closedAt?: Date | null;
  source: string;
};

export type Activity = {
  _id: string;
  contactId: string;
  accountId: string;
  repId: string;
  kind: 'call' | 'email' | 'meeting' | 'note' | 'task';
  at: Date;
  summary: string;
  minutes?: number;
};

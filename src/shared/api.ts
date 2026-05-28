export type InitResponse = {
  type: 'init';
  username: string;
  isMod: boolean;
};

export type FlaggedComment = {
  id: string;
  author: string;
  body: string;
  score: number;
  createdAt: number;
  permalink: string;
};

export type DashboardResponse = {
  type: 'dashboard';
  flagged: FlaggedComment[];
  username: string;
  isMod: boolean;
};

export type ActionResponse = {
  type: 'action';
  success: boolean;
  message: string;
};
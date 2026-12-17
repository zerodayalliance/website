export interface ITenureSummary {
  _id: string;
  sys: {
    id: string;
  };
  id: string | number;
  name: string;
  slug: string;
}

export interface ITeamWithLinks extends ITeam {
  linkedFrom?: {
    entryCollection: {
      items: Array<{
        sys: {
          id: string;
        };
      }>;
    };
  };
}

export interface ITeamCollection {
  total: number;
  skip: number;
  limit: number;
  items: ITeamWithLinks[];
}

export interface ITenuresCollectionQuery {
  tenuresCollection: {
    total: number;
    skip: number;
    limit: number;
    items: ITenureSummary[];
  };
  teams202425Collection: ITeamCollection;
  teams202526Collection: ITeamCollection;
  teams202627Collection: ITeamCollection;
}

export interface ITenure {
  _id: string;
  id: string | number;
  name: string;
  slug: string;
  teamsCollection: {
    total: number;
    skip: number;
    limit: number;
    items: ITeam[];
  };
}

export interface ITeam {
  _id: string;
  id: string | number | null;
  name: string;
  membersCollection: {
    total: number;
    skip: number;
    limit: number;
    items: IMember[];
  };
}

export interface IMember {
  _id: string;
  uid: string | number | null;
  name: string;
  role: string;
  bio: string | null;
  linkedin: string | null;
  github: string | null;
  twitter: string | null;
  threads: string | null;
  instagram: string | null;
  facebook: string | null;
  website: string | null;
  email: string | null;
  pfp: {
    title: string;
    description: string;
    contentType: string;
    size: number;
    url: string;
    width: number;
    height: number;
  };
}

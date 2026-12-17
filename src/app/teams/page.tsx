import { graphqlClient } from "@/lib/graphql/client";
import StartHelix from "./_components/StartHelix";
import Info from "./_components/Info";
import EndHelix from "./_components/EndHelix";
import ExpandableCard from "./_components/ExpandableCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ITeam, ITenuresCollectionQuery } from "@/types/teams";
import { GetTeams } from "./gql";

export const revalidate = 86400; // 24 Hours fallback (revalidated on-demand via webhook)

function compareTeamOrder(a: ITeam, b: ITeam): number {
  if (a.id == null && b.id == null) return 0;
  if (a.id == null) return 1;
  if (b.id == null) return -1;
  return Number(a.id) - Number(b.id);
}

export default async function Teams() {
  const data: ITenuresCollectionQuery = await graphqlClient.request(GetTeams);

  const allTeams = [
    ...data.teams202425Collection.items,
    ...data.teams202526Collection.items,
    ...data.teams202627Collection.items,
  ];

  const tenures = data.tenuresCollection.items
    .map((tenure) => ({
      ...tenure,
      teams: allTeams
        .filter((team) =>
          team.linkedFrom?.entryCollection.items.some(
            (entry) => entry.sys.id === tenure.sys.id
          )
        )
        .sort(compareTeamOrder),
    }))
    .sort((a, b) => Number(a.id) - Number(b.id));

  const defaultTenureSlug = tenures[tenures.length - 1]?.slug;

  return (
    <>
      <StartHelix className="absolute top-0 right-0 z-0 opacity-70 max-w-full" />
      <div className="relative z-10 full-width">
        <div className="mt-10">
          <Info />
        </div>
        <div className="mt-10"></div>
        <Tabs defaultValue={defaultTenureSlug}>
          <TabsList className="mx-auto mb-10 p-1.5 gap-1.5 rounded-full bg-onhold dark:bg-primary">
            {tenures.map((tenure) => (
              <TabsTrigger
                key={tenure._id}
                value={tenure.slug}
                className="rounded-full data-[state=active]:bg-quaternary dark:data-[state=active]:bg-secondary"
              >
                {tenure.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {tenures.map((tenure) => (
            <TabsContent key={tenure._id} value={tenure.slug}>
              {tenure.teams.map((team) => (
                <div key={team._id} className="mb-10">
                  <h1 className="font-gidugu text-6xl text-hero text-center mb-2">
                    {team.name}
                  </h1>
                  <ExpandableCard team={team} />
                </div>
              ))}
            </TabsContent>
          ))}
        </Tabs>
      </div>
      <EndHelix className="float-left -mt-[24rem] opacity-50 max-w-full" />
    </>
  );
}

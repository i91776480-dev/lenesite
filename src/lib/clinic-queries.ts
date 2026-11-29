import { queryOptions } from "@tanstack/react-query";
import { getPublicData } from "./clinic.functions";

export const publicDataQuery = queryOptions({
  queryKey: ["public-data"],
  queryFn: () => getPublicData(),
});
export type PublicData = Awaited<ReturnType<typeof getPublicData>>;
export const STUDIO = {
  phone: "(38) 9247-2356",
  wa: "553892472356",
  instagram: "https://www.instagram.com/studiolenepinheiro/",
  address: "Av. Bio Lopes, 1044 – Renascença",
  owner: "Lene Pinheiro",
  instagramHandle: "@studiolenepinheiro",
};

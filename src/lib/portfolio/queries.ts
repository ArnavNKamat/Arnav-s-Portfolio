import { queryOptions } from "@tanstack/react-query";
import { getPublicPortfolio, getOwnerPortfolio } from "./functions";
export const portfolioQuery = queryOptions({
  queryKey: ["portfolio", "public"],
  queryFn: () => getPublicPortfolio(),
  staleTime: 30000,
});
export const ownerQuery = queryOptions({
  queryKey: ["portfolio", "owner"],
  queryFn: () => getOwnerPortfolio(),
  staleTime: 0,
});

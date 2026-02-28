import useSWR from "swr";
export function useTeams() {
  const { data, error, mutate } = useSWR("/api/teams");
  return {
    teams: data ? data : [],
    isLoading: !data && !error,
    isError: error,
    mutate,
  };
}

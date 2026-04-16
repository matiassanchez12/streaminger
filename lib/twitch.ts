import { TwitchUser, TwitchFollowResponse, TwitchStreamsResponse, TwitchUserResponse } from "@/types";

const TWITCH_API_BASE = "https://api.twitch.tv/helix";

async function twitchFetch<T>(
  endpoint: string,
  accessToken: string,
  clientId: string
): Promise<T> {
  const response = await fetch(`${TWITCH_API_BASE}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Client-Id": clientId,
    },
  });

  if (!response.ok) {
    const error = await response.text();
    console.log(error)
    throw new Error(`Twitch API error: ${response.status} - ${error}`);
  }

  return response.json();
}

export async function getTwitchUser(accessToken: string, clientId: string): Promise<TwitchUser | null> {
  const data = await twitchFetch<TwitchUserResponse>("/users", accessToken, clientId);
  return data.data[0] || null;
}

export async function getTwitchFollows(
  accessToken: string,
  clientId: string,
  userId: string,
  limit: number = 100
): Promise<{ follows: TwitchFollowResponse["data"]; cursor?: string }> {
  let allFollows: TwitchFollowResponse["data"] = [];
  let cursor: string | undefined;
  let hasMore = true;

  while (hasMore) {
    const endpoint = `/users/follows?from_id=${userId}&first=${limit}${cursor ? `&after=${cursor}` : ""}`;
    const data = await twitchFetch<TwitchFollowResponse>(endpoint, accessToken, clientId);
    
    allFollows = [...allFollows, ...data.data];
    cursor = data.pagination.cursor;
    hasMore = !!cursor && data.data.length === limit;
  }

  return { follows: allFollows, cursor };
}

export async function getLiveStreams(
  accessToken: string,
  clientId: string,
  userIds: string[]
): Promise<TwitchStreamsResponse["data"]> {
  if (userIds.length === 0) return [];

  const chunks = [];
  for (let i = 0; i < userIds.length; i += 100) {
    chunks.push(userIds.slice(i, i + 100));
  }

  const allStreams: TwitchStreamsResponse["data"] = [];

  for (const chunk of chunks) {
    const userIdsParam = chunk.map(id => `user_id=${id}`).join("&");
    const data = await twitchFetch<TwitchStreamsResponse>(
      `/streams?${userIdsParam}`,
      accessToken,
      clientId
    );
    allStreams.push(...data.data);
  }

  return allStreams;
}

export async function getUserFollowsAndLive(
  accessToken: string,
  clientId: string
): Promise<{
  user: TwitchUser | null;
  following: { to_id: string; to_name: string }[];
  live: TwitchStreamsResponse["data"];
}> {
  const user = await getTwitchUser(accessToken, clientId);
  
  if (!user) {
    return { user: null, following: [], live: [] };
  }

  const { follows } = await getTwitchFollows(accessToken, clientId, user.id);
  
  const userIds = follows.map((f) => f.to_id);
  const live = await getLiveStreams(accessToken, clientId, userIds);

  return {
    user,
    following: follows.map((f) => ({ to_id: f.to_id, to_name: f.to_name })),
    live,
  };
}

export async function searchUsersByUsername(
  accessToken: string,
  clientId: string,
  usernames: string[]
): Promise<TwitchUser[]> {
  if (usernames.length === 0) return [];
  
  const chunks: string[][] = [];
  for (let i = 0; i < usernames.length; i += 100) {
    chunks.push(usernames.slice(i, i + 100));
  }

  const allUsers: TwitchUser[] = [];

  for (const chunk of chunks) {
    const logins = chunk.map(u => `login=${u}`).join("&");
    try {
      const data = await twitchFetch<TwitchUserResponse>(
        `/users?${logins}`,
        accessToken,
        clientId
      );
      allUsers.push(...data.data);
    } catch (error) {
      console.error("Error searching users:", error);
    }
  }

  return allUsers;
}

export async function getLiveStreamsFromUsernames(
  accessToken: string,
  clientId: string,
  usernames: string[]
): Promise<TwitchStreamsResponse["data"]> {
  if (usernames.length === 0) return [];

  console.log("getLiveStreamsFromUsernames: searching for", usernames.length, "usernames")
  
  const users = await searchUsersByUsername(accessToken, clientId, usernames);
  console.log("getLiveStreamsFromUsernames: found", users.length, "users")
  
  const userIds = users.map((u) => u.id);
  console.log("getLiveStreamsFromUsernames: userIds:", userIds.slice(0, 5))
  
  return getLiveStreams(accessToken, clientId, userIds);
}
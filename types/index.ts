export interface TwitchUser {
  id: string;
  login: string;
  display_name: string;
  profile_image_url: string;
  email?: string;
}

export interface TwitchFollow {
  from_id: string;
  from_name: string;
  to_id: string;
  to_name: string;
  followed_at: string;
}

export interface TwitchFollowResponse {
  data: TwitchFollow[];
  pagination: {
    cursor?: string;
  };
  total: number;
}

export interface TwitchStream {
  id: string;
  user_id: string;
  user_login: string;
  user_name: string;
  game_id: string;
  game_name: string;
  type: "live" | "";
  title: string;
  viewer_count: number;
  started_at: string;
  thumbnail_url: string;
  language: string;
}

export interface TwitchStreamsResponse {
  data: TwitchStream[];
}

export interface TwitchUserResponse {
  data: TwitchUser[];
}

export interface Session {
  user: TwitchUser;
  accessToken: string;
  expires: string;
}
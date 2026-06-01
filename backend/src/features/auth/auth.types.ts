import { PublicUser } from "./user.model";

export interface AuthResponse {
    user: PublicUser;
    access_token: string;
    refresh_token?: string;
}

export interface JwtPayload {
    sub: string;
    username: string;
    email: string;
    iat?: number;
    exp?: number;
}
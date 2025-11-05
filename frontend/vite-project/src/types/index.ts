export interface Report {
    coordinates: number[];
    _id?: string;
    text:string;
    location: string;
    lat?: number;
    long?: number;
    timestamp?: string;
    is_hazard?: boolean;
    hazard_type?: string;
    hazard_score:number;
    sentiment:string;
    urgency:string;
}

export interface SocialPost {
    coordinates: [number, number];
    platform: string;
    username: string;
    text?: string;
    timestamp: string;
    lat?: number;
    long?: number;
    sentiment: string;
    urgency: string;
    url: string;
    is_hazard?: boolean;
    hazard_type?: string;
    hazard_score?: number;
}

export interface ApiResponse<T> {
    status?: string;
    report?: T;
    inserted:number;
    posts?: T[];
    message?: string;
}
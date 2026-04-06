import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Activity {
    id: bigint;
    subcategory: string;
    date: string;
    note: string;
    co2kg: number;
    unit: string;
    quantity: number;
    category: string;
}
export interface ActivityInput {
    subcategory: string;
    date: string;
    note: string;
    co2kg: number;
    unit: string;
    quantity: number;
    category: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addActivity(activity: ActivityInput): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteActivity(id: bigint): Promise<boolean>;
    getActivities(): Promise<Array<Activity>>;
    getCO2ByCategory(): Promise<Array<[string, number]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMonthlyGoal(): Promise<number>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setMonthlyGoal(goal: number): Promise<void>;
}

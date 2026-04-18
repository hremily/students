// src/types/subject.ts
export interface Subject {
    id: string;
    name: string;
    description?: string | null;
    createdAt?: string;
    updatedAt?: string;
}

export interface SubjectUser {
    id: string;
    name?: string;
    fullName?: string;
    email?: string;
}

export interface SubjectsCountResponse {
    count: number;
}
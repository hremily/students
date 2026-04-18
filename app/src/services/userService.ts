import { api } from "../api/api.ts";

export const UsersAPI = {
    getAll: (params?: Record<string, unknown>) => api.get("/users", { params }),

    getById: (id: string) => api.get(`/users/${id}`),

    create: (data: {
        name: string;
        email: string;
        role: string;
        speciality: string;
        course_number: number;
    }) => api.post("/users", data),

    update: (
        id: string,
        data: {
            name?: string;
            email?: string;
            role?: string;
            speciality?: string;
            course_number?: number;
        },
    ) => api.patch(`/users/${id}`, data),

    delete: (id: string) => api.delete(`/users/${id}`),

    assignSubject: (id: string, subjectId: string) =>
        api.post(`/users/${id}/subject`, { subjectId }),

    assignGrade: (
        id: string,
        data: {
            subjectId: string;
            grade: number;
        },
    ) => api.post(`/users/${id}/grade`, data),

    assignAbsence: (
        id: string,
        data: {
            subjectId: string;
            reason: string;
        },
    ) => api.post(`/users/${id}/absence`, data),
};
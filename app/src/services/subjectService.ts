import { api } from "../api/api.ts";

export const SubjectsAPI = {
    getAll: (params?: { skip?: number; take?: number }) =>
        api.get("/subjects", { params }),

    getById: (id: string) => api.get(`/subjects/${id}`),

    create: (data: { name: string; description?: string }) =>
        api.post("/subjects", data),

    update: (id: string, data: { name?: string; description?: string }) =>
        api.patch(`/subjects/${id}`, data),

    delete: (id: string) => api.delete(`/subjects/${id}`),

    getUsers: (id: string) => api.get(`/subjects/${id}/users`),

    countAll: () => api.get(`/subjects/count/all`),
};
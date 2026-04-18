// src/components/users/UserList.tsx
// fixed: додано світлий ніжний дизайн, картки користувачів, hover ефект, loading стан

import { useEffect, useState } from "react";
import { UsersAPI } from "../../services/userService.ts";

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
}

export const UserList = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        UsersAPI.getAll()
            .then((res) => setUsers(res.data.data))
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div style={styles.wrapper}>
                <div style={styles.card}>Loading users...</div>
            </div>
        );
    }

    return (
        <div style={styles.wrapper}>
            <h2 style={styles.title}>Users</h2>

            <div style={styles.grid}>
                {users.map((u) => (
                    <div key={u.id} style={styles.userCard}>
                        <div style={styles.userName}>{u.name}</div>

                        <div style={styles.userInfo}>
                            <span style={styles.label}>Email:</span> {u.email}
                        </div>

                        <div style={styles.userInfo}>
                            <span style={styles.label}>Role:</span> {u.role}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const styles: Record<string, React.CSSProperties> = {
    wrapper: {
        padding: "20px",
        background: "#f8fafc",
        borderRadius: "14px",
    },

    title: {
        marginBottom: "16px",
        fontSize: "22px",
        color: "#374151",
        fontWeight: 600,
    },

    grid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
        gap: "16px",
    },

    userCard: {
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "16px",
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        transition: "all 0.15s ease",
        cursor: "default",
    },

    userName: {
        fontSize: "16px",
        fontWeight: 600,
        color: "#1f2937",
    },

    userInfo: {
        fontSize: "14px",
        color: "#4b5563",
    },

    label: {
        fontWeight: 500,
        color: "#6b7280",
    },

    card: {
        background: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "16px",
    },
};
import { useEffect, useState } from "react";
import { UsersAPI } from "../../services/userService.ts";

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    grades?: any[];
    attendances?: any[];
    absences?: any[];
}

export const UserDetails = ({ userId }: { userId: string }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!userId) return;

        const fetchUser = async () => {
            try {
                setLoading(true);
                const res = await UsersAPI.getById(userId);
                setUser(res.data);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [userId]);

    if (!userId) {
        return (
            <div style={styles.wrapper}>
                <div style={styles.card}>Select user</div>
            </div>
        );
    }

    if (loading || !user) {
        return (
            <div style={styles.wrapper}>
                <div style={styles.card}>Loading user...</div>
            </div>
        );
    }

    return (
        <div style={styles.wrapper}>
            <div style={styles.card}>
                <div style={styles.header}>
                    <div>
                        <h3 style={styles.name}>{user.name}</h3>
                        <p style={styles.role}>{user.role}</p>
                    </div>
                </div>

                <div style={styles.infoBlock}>
                    <span style={styles.label}>Email</span>
                    <span style={styles.value}>{user.email}</span>
                </div>

                <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>Grades</h4>
                    <div style={styles.dataBox}>{JSON.stringify(user.grades ?? [], null, 2)}</div>
                </div>

                <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>Attendances</h4>
                    <div style={styles.dataBox}>{JSON.stringify(user.attendances ?? [], null, 2)}</div>
                </div>

                <div style={styles.section}>
                    <h4 style={styles.sectionTitle}>Absences</h4>
                    <div style={styles.dataBox}>{JSON.stringify(user.absences ?? [], null, 2)}</div>
                </div>
            </div>
        </div>
    );
};

const styles: Record<string, React.CSSProperties> = {
    wrapper: {
        padding: "20px",
        background: "#f8fafc",
        borderRadius: "16px",
    },

    card: {
        background: "#ffffff",
        border: "1px solid #e7e5e4",
        borderRadius: "16px",
        padding: "20px",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        maxWidth: "700px",
    },

    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "12px",
    },

    name: {
        margin: 0,
        fontSize: "24px",
        fontWeight: 600,
        color: "#374151",
    },

    role: {
        margin: "6px 0 0 0",
        color: "#9ca3af",
        fontSize: "14px",
    },

    infoBlock: {
        display: "flex",
        flexDirection: "column",
        gap: "4px",
        padding: "12px 14px",
        background: "#fdf8ff",
        border: "1px solid #f3e8ff",
        borderRadius: "12px",
    },

    label: {
        fontSize: "13px",
        color: "#a78bfa",
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
    },

    value: {
        fontSize: "15px",
        color: "#4b5563",
    },

    section: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },

    sectionTitle: {
        margin: 0,
        fontSize: "16px",
        fontWeight: 600,
        color: "#6b7280",
    },

    dataBox: {
        background: "#fffdf7",
        border: "1px solid #fef3c7",
        borderRadius: "12px",
        padding: "12px",
        fontSize: "13px",
        lineHeight: 1.5,
        color: "#4b5563",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        overflowX: "auto",
    },
};
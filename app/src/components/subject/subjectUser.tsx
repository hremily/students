import { useEffect, useState } from "react";
import { SubjectsAPI } from "../../services/subjectService";
import type { SubjectUser } from "../../types/subject";

type SubjectUsersProps = {
    subjectId: string;
};

export default function SubjectUsers({ subjectId }: SubjectUsersProps) {
    const [users, setUsers] = useState<SubjectUser[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await SubjectsAPI.getUsers(subjectId);
            const payload = response.data;

            if (Array.isArray(payload)) {
                setUsers(payload);
            } else if (Array.isArray(payload?.data)) {
                setUsers(payload.data);
            } else {
                setUsers([]);
            }
        } catch (err: any) {
            setError(err?.response?.data?.message || "Failed to load users");
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchUsers();
    }, [subjectId]);

    return (
        <div style={styles.wrapper}>
            <div style={styles.header}>
                <h3 style={styles.title}>Users in subject</h3>
                <button onClick={() => void fetchUsers()} disabled={loading} style={styles.button}>
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {error && <div style={styles.error}>{error}</div>}

            {!loading && !error && users.length === 0 && <div style={styles.empty}>No users found</div>}

            <div style={styles.list}>
                {users.map((user) => (
                    <div key={user.id} style={styles.userCard}>
                        <div style={styles.userName}>{user.fullName || user.name || "Unnamed user"}</div>
                        <div style={styles.userMeta}>{user.email || "No email"}</div>
                        <div style={styles.userId}>ID: {user.id}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}

const styles: Record<string, React.CSSProperties> = {
    wrapper: {
        marginTop: 16,
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: 16,
        background: "#fff",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    title: {
        margin: 0,
        fontSize: 18,
        color: "#111827",
    },
    button: {
        padding: "8px 12px",
        borderRadius: 8,
        border: "1px solid #d1d5db",
        background: "#fff",
        cursor: "pointer",
        color: "#111827"
    },
    error: {
        padding: 12,
        borderRadius: 8,
        background: "#fee2e2",
        color: "#991b1b",
    },
    empty: {
        color: "#6b7280",
    },
    list: {
        display: "grid",
        gap: 12,
    },
    userCard: {
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        padding: 12,
    },
    userName: {
        fontWeight: 600,
        color: "#111827",
        marginBottom: 4,
    },
    userMeta: {
        color: "#374151",
        marginBottom: 4,
    },
    userId: {
        color: "#6b7280",
        fontSize: 12,
    },
};
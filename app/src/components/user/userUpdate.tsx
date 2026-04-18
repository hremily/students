import { useEffect, useState } from "react";
import { UsersAPI } from "../../services/userService.ts";

export const UserUpdate = ({ userId }: { userId: string }) => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [loading, setLoading] = useState(false);
    const [loadingUser, setLoadingUser] = useState(false);

    useEffect(() => {
        if (!userId) return;

        const loadUser = async () => {
            try {
                setLoadingUser(true);
                const res = await UsersAPI.getById(userId);
                const user = res.data;

                setName(user.name ?? "");
                setEmail(user.email ?? "");
                setRole(user.role ?? "");
            } finally {
                setLoadingUser(false);
            }
        };

        loadUser();
    }, [userId]);

    const handleUpdate = async () => {
        if (!userId) return;

        try {
            setLoading(true);
            await UsersAPI.update(userId, { name, email, role });
            alert("User updated");
        } finally {
            setLoading(false);
        }
    };

    if (!userId) {
        return (
            <div style={styles.wrapper}>
                <div style={styles.card}>Select user to update</div>
            </div>
        );
    }

    if (loadingUser) {
        return (
            <div style={styles.wrapper}>
                <div style={styles.card}>Loading user...</div>
            </div>
        );
    }

    return (
        <div style={styles.wrapper}>
            <div style={styles.card}>
                <h3 style={styles.title}>Update User</h3>

                <input
                    style={styles.input}
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />

                <input
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <input
                    style={styles.input}
                    placeholder="Role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                />

                <button style={styles.button} onClick={handleUpdate} disabled={loading}>
                    {loading ? "Updating..." : "Update User"}
                </button>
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

    card: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        background: "#ffffff",
        padding: "20px",
        borderRadius: "12px",
        border: "1px solid #e5e7eb",
        maxWidth: "420px",
    },

    title: {
        margin: 0,
        fontSize: "20px",
        color: "#374151",
        fontWeight: 600,
    },

    input: {
        padding: "10px 12px",
        borderRadius: "8px",
        border: "1px solid #d1d5db",
        fontSize: "14px",
        outline: "none",
        background: "#fdfefe",
    },

    button: {
        marginTop: "6px",
        padding: "10px",
        borderRadius: "8px",
        border: "none",
        background: "#e0f2fe",
        color: "#0369a1",
        fontWeight: 500,
        cursor: "pointer",
    },
};
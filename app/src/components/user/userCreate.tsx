import { useState } from "react";
import { UsersAPI } from "../../services/userService.ts";

export const UserCreate = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setLoading(true);
            await UsersAPI.create({ name, email, role });
            alert("User created");

            setName("");
            setEmail("");
            setRole("");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.wrapper}>
            <form onSubmit={handleSubmit} style={styles.card}>
                <h3 style={styles.title}>Create User</h3>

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

                <button style={styles.button} type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create User"}
                </button>
            </form>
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
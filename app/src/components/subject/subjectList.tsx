import type { Subject } from "../../types/subject";

type SubjectListProps = {
    subjects: Subject[];
    loading?: boolean;
    deletingId?: string | null;
    selectedId?: string | null;
    onEdit: (subject: Subject) => void;
    onDelete: (id: string) => void;
    onViewUsers: (subject: Subject) => void;
    onSelect?: (subject: Subject) => void;
};

export default function SubjectList({
                                        subjects,
                                        loading = false,
                                        deletingId = null,
                                        selectedId = null,
                                        onEdit,
                                        onDelete,
                                        onViewUsers,
                                        onSelect,
                                    }: SubjectListProps) {
    if (loading) {
        return <div style={styles.state}>Loading subjects...</div>;
    }

    if (!subjects.length) {
        return <div style={styles.state}>No subjects found</div>;
    }

    return (
        <div style={styles.grid}>
            {subjects.map((subject) => (
                <div
                    key={subject.id}
                    style={{
                        ...styles.card,
                        ...(selectedId === subject.id ? styles.selectedCard : {}),
                    }}
                    onClick={() => onSelect?.(subject)}
                >
                    <div style={styles.cardHeader}>
                        <h3 style={styles.name}>{subject.name}</h3>
                        <span style={styles.id}>ID: {subject.id}</span>
                    </div>

                    <p style={styles.description}>{subject.description || "No description"}</p>

                    <div style={styles.actions}>
                        <button type="button" style={styles.secondaryButton} onClick={() => onEdit(subject)}>
                            Edit
                        </button>
                        <button type="button" style={styles.secondaryButton} onClick={() => onViewUsers(subject)}>
                            Users
                        </button>
                        <button
                            type="button"
                            style={styles.dangerButton}
                            disabled={deletingId === subject.id}
                            onClick={() => onDelete(subject.id)}
                        >
                            {deletingId === subject.id ? "Deleting..." : "Delete"}
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

const styles: Record<string, React.CSSProperties> = {
    state: {
        padding: 16,
        border: "1px dashed #d1d5db",
        borderRadius: 12,
        color: "#6b7280",
        background: "#fff",
    },
    grid: {
        display: "grid",
        gap: 16,
    },
    card: {
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: 16,
        background: "#fff",
        cursor: "pointer",
    },
    selectedCard: {
        border: "1px solid #111827",
    },
    cardHeader: {
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        alignItems: "flex-start",
        marginBottom: 8,
    },
    name: {
        margin: 0,
        fontSize: 18,
        color: "#111827",
    },
    id: {
        fontSize: 12,
        color: "#6b7280",
        wordBreak: "break-all",
    },
    description: {
        margin: "0 0 16px 0",
        color: "#374151",
    },
    actions: {
        display: "flex",
        flexWrap: "wrap",
        gap: 10,
    },
    secondaryButton: {
        padding: "8px 12px",
        borderRadius: 8,
        border: "1px solid #d1d5db",
        background: "#fff",
        color: "#111827",
        cursor: "pointer",
    },
    dangerButton: {
        padding: "8px 12px",
        borderRadius: 8,
        border: "none",
        background: "#dc2626",
        color: "#fff",
        cursor: "pointer",
    },
};
// src/components/users/UserAssign.tsx
// fixed: змінено дизайн на світлий, ніжний UI з картками, кнопками та відступами

import { useState } from "react";
import { UsersAPI } from "../../services/userService.ts";

export const UserAssign = ({ userId }: { userId: string }) => {
    const [subjectId, setSubjectId] = useState("");
    const [grade, setGrade] = useState(0);
    const [reason, setReason] = useState("");

    return (
        <div style={styles.wrapper}>
            <h3 style={styles.title}>User Assignments</h3>

            <div style={styles.card}>
                <h4 style={styles.subtitle}>Assign Subject</h4>

                <input
                    style={styles.input}
                    placeholder="Subject ID"
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                />

                <button
                    style={styles.button}
                    onClick={() => UsersAPI.assignSubject(userId, subjectId)}
                >
                    Assign Subject
                </button>
            </div>

            <div style={styles.card}>
                <h4 style={styles.subtitle}>Assign Grade</h4>

                <input
                    style={styles.input}
                    placeholder="Grade"
                    type="number"
                    value={grade}
                    onChange={(e) => setGrade(Number(e.target.value))}
                />

                <button
                    style={styles.button}
                    onClick={() => UsersAPI.assignGrade(userId, subjectId, grade)}
                >
                    Assign Grade
                </button>
            </div>

            <div style={styles.card}>
                <h4 style={styles.subtitle}>Assign Absence</h4>

                <input
                    style={styles.input}
                    placeholder="Reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                />

                <button
                    style={styles.button}
                    onClick={() => UsersAPI.assignAbsence(userId, subjectId, reason)}
                >
                    Assign Absence
                </button>
            </div>
        </div>
    );
};

const styles: Record<string, React.CSSProperties> = {
    wrapper: {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        padding: "20px",
        background: "#f9fafc",
        borderRadius: "14px",
    },

    title: {
        margin: 0,
        fontSize: "20px",
        color: "#374151",
        fontWeight: 600,
    },

    subtitle: {
        margin: "0 0 10px 0",
        fontSize: "16px",
        color: "#4b5563",
    },

    card: {
        background: "#ffffff",
        padding: "18px",
        borderRadius: "12px",
        border: "1px solid #e5e7eb",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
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
        padding: "10px",
        borderRadius: "8px",
        border: "none",
        background: "#e0f2fe",
        color: "#0369a1",
        fontWeight: 500,
        cursor: "pointer",
    },
};
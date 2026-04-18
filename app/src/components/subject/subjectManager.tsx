import { useEffect, useMemo, useState } from "react";
import { SubjectsAPI } from "../../services/subjectService";
import type { Subject } from "../../types/subject";
import SubjectForm from "./subjectForm.tsx";
import SubjectList from "./subjectList.tsx";
import SubjectUsers from "./subjectUser.tsx";

type Mode = "create" | "edit";

export default function SubjectManager() {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [totalCount, setTotalCount] = useState<number>(0);
    const [skip, setSkip] = useState(0);
    const [take, setTake] = useState(10);
    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
    const [usersSubject, setUsersSubject] = useState<Subject | null>(null);
    const [mode, setMode] = useState<Mode>("create");

    const queryParams = useMemo(() => ({ skip, take }), [skip, take]);

    const normalizeSubjects = (payload: any): Subject[] => {
        if (Array.isArray(payload)) return payload;
        if (Array.isArray(payload?.data)) return payload.data;
        if (Array.isArray(payload?.items)) return payload.items;
        return [];
    };

    const normalizeCount = (payload: any): number => {
        if (typeof payload === "number") return payload;
        if (typeof payload?.count === "number") return payload.count;
        if (typeof payload?.data?.count === "number") return payload.data.count;
        return 0;
    };

    const fetchSubjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await SubjectsAPI.getAll(queryParams);
            setSubjects(normalizeSubjects(response.data));
        } catch (err: any) {
            setError(err?.response?.data?.message || "Failed to load subjects");
            setSubjects([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchCount = async () => {
        try {
            const response = await SubjectsAPI.countAll();
            setTotalCount(normalizeCount(response.data));
        } catch {
            setTotalCount(0);
        }
    };

    const refreshAll = async () => {
        await Promise.all([fetchSubjects(), fetchCount()]);
    };

    useEffect(() => {
        void refreshAll();
    }, [skip, take]);

    const resetMessages = () => {
        setError("");
        setSuccess("");
    };

    const handleCreate = async (values: { name: string; description: string }) => {
        try {
            resetMessages();
            setSubmitting(true);

            await SubjectsAPI.create({
                name: values.name,
                description: values.description || undefined,
            });

            setSuccess("Subject created successfully");
            setMode("create");
            setSelectedSubject(null);
            await refreshAll();
        } catch (err: any) {
            setError(err?.response?.data?.message || "Failed to create subject");
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdate = async (values: { name: string; description: string }) => {
        if (!selectedSubject) return;

        try {
            resetMessages();
            setSubmitting(true);

            await SubjectsAPI.update(selectedSubject.id, {
                name: values.name || undefined,
                description: values.description || undefined,
            });

            setSuccess("Subject updated successfully");
            await refreshAll();

            const updatedResponse = await SubjectsAPI.getById(selectedSubject.id);
            setSelectedSubject(updatedResponse.data);
        } catch (err: any) {
            setError(err?.response?.data?.message || "Failed to update subject");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        const confirmed = window.confirm("Are you sure you want to delete this subject?");
        if (!confirmed) return;

        try {
            resetMessages();
            setDeletingId(id);

            await SubjectsAPI.delete(id);

            if (selectedSubject?.id === id) {
                setSelectedSubject(null);
                setMode("create");
            }

            if (usersSubject?.id === id) {
                setUsersSubject(null);
            }

            setSuccess("Subject deleted successfully");
            await refreshAll();
        } catch (err: any) {
            setError(err?.response?.data?.message || "Failed to delete subject");
        } finally {
            setDeletingId(null);
        }
    };

    const handleEditSelect = async (subject: Subject) => {
        try {
            resetMessages();
            setSubmitting(true);

            const response = await SubjectsAPI.getById(subject.id);
            setSelectedSubject(response.data);
            setMode("edit");
        } catch (err: any) {
            setError(err?.response?.data?.message || "Failed to get subject");
        } finally {
            setSubmitting(false);
        }
    };

    const handleCancelEdit = () => {
        setMode("create");
        setSelectedSubject(null);
    };

    const canGoPrev = skip > 0;
    const canGoNext = skip + take < totalCount;

    return (
        <div style={styles.page}>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>Subject Page</h1>
                    <p style={styles.pageSubtitle}>Light and clean subject management panel</p>
                </div>
            </div>

            {error && <div style={styles.errorMessage}>{error}</div>}
            {success && <div style={styles.successMessage}>{success}</div>}

            <div style={styles.grid}>
                <div style={styles.leftColumn}>
                    <div style={styles.card}>
                        <div style={styles.sectionHeader}>
                            <h3 style={styles.cardTitle}>
                                {mode === "create" ? "Create Subject" : "Update Subject"}
                            </h3>
                            <p style={styles.cardSubtitle}>
                                {mode === "create"
                                    ? "Add a new subject to the system"
                                    : "Edit selected subject information"}
                            </p>
                        </div>

                        <SubjectForm
                            initialValues={
                                mode === "edit" && selectedSubject
                                    ? {
                                        name: selectedSubject.name,
                                        description: selectedSubject.description ?? "",
                                    }
                                    : { name: "", description: "" }
                            }
                            loading={submitting}
                            submitText={mode === "create" ? "Create Subject" : "Update Subject"}
                            onSubmit={mode === "create" ? handleCreate : handleUpdate}
                            onCancel={mode === "edit" ? handleCancelEdit : undefined}
                        />
                    </div>

                    {usersSubject && (
                        <div style={styles.card}>
                            <div style={styles.sectionHeader}>
                                <h3 style={styles.cardTitle}>Subject Users</h3>
                                <p style={styles.cardSubtitle}>
                                    Users assigned to selected subject
                                </p>
                            </div>

                            <div style={styles.selectedInfoCard}>
                                <div style={styles.selectedInfoLabel}>Subject</div>
                                <div style={styles.selectedInfoValue}>{usersSubject.name}</div>
                            </div>

                            <SubjectUsers subjectId={usersSubject.id} />
                        </div>
                    )}

                    <div style={styles.card}>
                        <div style={styles.sectionHeader}>
                            <h3 style={styles.cardTitle}>Subjects Overview</h3>
                            <p style={styles.cardSubtitle}>Quick summary of current data</p>
                        </div>

                        <div style={styles.infoGrid}>
                            <div style={styles.softBox}>
                                <span style={styles.infoLabel}>Total Subjects</span>
                                <span style={styles.infoValue}>{totalCount}</span>
                            </div>

                            <div style={styles.softBox}>
                                <span style={styles.infoLabel}>Page Size</span>
                                <span style={styles.infoValue}>{take}</span>
                            </div>

                            <div style={styles.softBox}>
                                <span style={styles.infoLabel}>Current Offset</span>
                                <span style={styles.infoValue}>{skip}</span>
                            </div>

                            <div style={styles.softBox}>
                                <span style={styles.infoLabel}>Loaded On Page</span>
                                <span style={styles.infoValue}>{subjects.length}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={styles.rightColumn}>
                    <div style={styles.card}>
                        <div style={styles.rowBetween}>
                            <div>
                                <h3 style={styles.cardTitle}>Subjects</h3>
                                <p style={styles.cardSubtitle}>Browse, edit and manage subjects</p>
                            </div>

                            <div style={styles.controls}>
                                <button
                                    style={styles.secondaryButton}
                                    onClick={() => void refreshAll()}
                                    disabled={loading}
                                >
                                    Refresh
                                </button>

                                <button
                                    style={styles.secondaryButton}
                                    onClick={() => setSkip((prev) => Math.max(prev - take, 0))}
                                    disabled={!canGoPrev}
                                >
                                    Prev
                                </button>

                                <button
                                    style={styles.secondaryButton}
                                    onClick={() => setSkip((prev) => prev + take)}
                                    disabled={!canGoNext}
                                >
                                    Next
                                </button>
                            </div>
                        </div>

                        <SubjectList
                            subjects={subjects}
                            loading={loading}
                            deletingId={deletingId}
                            selectedId={selectedSubject?.id ?? null}
                            onEdit={(subject) => void handleEditSelect(subject)}
                            onDelete={(id) => void handleDelete(id)}
                            onViewUsers={(subject) => setUsersSubject(subject)}
                            onSelect={(subject) => setSelectedSubject(subject)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles: Record<string, React.CSSProperties> = {
    page: {
        minHeight: "100vh",
        padding: "32px",
        background:
            "linear-gradient(180deg, #fffafc 0%, #f9fbff 38%, #f7f9fc 100%)",
    },

    pageHeader: {
        marginBottom: "28px",
    },

    pageTitle: {
        margin: 0,
        fontSize: "36px",
        lineHeight: 1.1,
        fontWeight: 700,
        color: "#6b7280",
        letterSpacing: "-0.02em",
    },

    pageSubtitle: {
        margin: "10px 0 0 0",
        fontSize: "15px",
        color: "#9ca3af",
    },

    grid: {
        display: "grid",
        gridTemplateColumns: "minmax(320px, 400px) minmax(0, 1fr)",
        gap: "24px",
        alignItems: "start",
    },

    leftColumn: {
        display: "flex",
        flexDirection: "column",
        gap: "24px",
    },

    rightColumn: {
        display: "flex",
        flexDirection: "column",
        gap: "24px",
    },

    card: {
        background: "rgba(255, 255, 255, 0.92)",
        border: "1px solid #ece8f3",
        borderRadius: "24px",
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        boxShadow: "0 12px 32px rgba(131, 147, 173, 0.08)",
        backdropFilter: "blur(8px)",
    },

    sectionHeader: {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
    },

    cardTitle: {
        margin: 0,
        fontSize: "24px",
        fontWeight: 700,
        color: "#7c83a3",
        letterSpacing: "-0.01em",
    },

    cardSubtitle: {
        margin: 0,
        color: "#a8b0c3",
        fontSize: "14px",
    },

    rowBetween: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        flexWrap: "wrap",
    },

    controls: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        flexWrap: "wrap",
    },

    secondaryButton: {
        padding: "11px 16px",
        borderRadius: "14px",
        border: "1px solid #e6e9f5",
        background: "#fbfcff",
        color: "#8a94ac",
        fontWeight: 600,
        cursor: "pointer",
    },

    errorMessage: {
        marginBottom: "16px",
        padding: "14px 16px",
        borderRadius: "16px",
        background: "#fff4f5",
        border: "1px solid #ffdadd",
        color: "#c26b77",
        boxShadow: "0 8px 18px rgba(255, 190, 198, 0.08)",
    },

    successMessage: {
        marginBottom: "16px",
        padding: "14px 16px",
        borderRadius: "16px",
        background: "#f4fff8",
        border: "1px solid #d8f5e4",
        color: "#6ca285",
        boxShadow: "0 8px 18px rgba(181, 235, 204, 0.08)",
    },

    infoGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "12px",
    },

    softBox: {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        padding: "16px",
        borderRadius: "18px",
        background: "linear-gradient(180deg, #fffefe 0%, #faf7ff 100%)",
        border: "1px solid #efe8f7",
    },

    infoLabel: {
        fontSize: "12px",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        color: "#b1a7c8",
        fontWeight: 700,
    },

    infoValue: {
        fontSize: "15px",
        color: "#677085",
        wordBreak: "break-word",
    },

    selectedInfoCard: {
        display: "flex",
        flexDirection: "column",
        gap: "6px",
        padding: "16px",
        borderRadius: "18px",
        background: "linear-gradient(180deg, #fffefe 0%, #faf7ff 100%)",
        border: "1px solid #efe8f7",
    },

    selectedInfoLabel: {
        fontSize: "12px",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        color: "#b1a7c8",
        fontWeight: 700,
    },

    selectedInfoValue: {
        fontSize: "16px",
        fontWeight: 600,
        color: "#677085",
        wordBreak: "break-word",
    },
};
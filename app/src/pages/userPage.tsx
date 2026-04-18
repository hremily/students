import { useCallback, useEffect, useMemo, useState } from "react";
import { UsersAPI } from "../services/userService.ts";
import { SubjectsAPI } from "../services/subjectService.ts";

type GradeItem = {
    id: string;
    user_id: string;
    subject_id: string;
    grade: number;
};

type AttendanceItem = {
    id: string;
    user_id: string;
    subject_id: string;
    attended_at: string;
};

type AbsenceItem = {
    id: string;
    user_id: string;
    subject_id: string;
    reason: string;
    created_at?: string;
};

type User = {
    id: string;
    name: string;
    email: string;
    role: string;
    speciality: string;
    course_number: number;
    grades?: GradeItem[];
    attendances?: AttendanceItem[];
    absences?: AbsenceItem[];
};

type Subject = {
    id: string;
    name: string;
    description?: string;
};

const formatDate = (value?: string) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString();
};

const UserCreate = ({ onCreated }: { onCreated: () => void }) => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [speciality, setSpeciality] = useState("");
    const [courseNumber, setCourseNumber] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            setLoading(true);
            await UsersAPI.create({
                name,
                email,
                role,
                speciality,
                course_number: Number(courseNumber),
            });
            setName("");
            setEmail("");
            setRole("");
            setSpeciality("");
            setCourseNumber("");
            onCreated();
            alert("User created");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={styles.card}>
            <div style={styles.sectionHeader}>
                <h3 style={styles.cardTitle}>Create User</h3>
                <p style={styles.cardSubtitle}>Add a new user to the system</p>
            </div>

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

            <input
                style={styles.input}
                placeholder="Speciality"
                value={speciality}
                onChange={(e) => setSpeciality(e.target.value)}
            />

            <input
                style={styles.input}
                placeholder="Course number"
                type="number"
                value={courseNumber}
                onChange={(e) => setCourseNumber(e.target.value)}
            />

            <button
                style={styles.primaryButton}
                type="submit"
                disabled={
                    loading ||
                    !name.trim() ||
                    !email.trim() ||
                    !role.trim() ||
                    !speciality.trim() ||
                    !courseNumber.trim()
                }
            >
                {loading ? "Creating..." : "Create User"}
            </button>
        </form>
    );
};

const UserList = ({
                      users,
                      loading,
                      selectedUserId,
                      onSelect,
                      onRefresh,
                  }: {
    users: User[];
    loading: boolean;
    selectedUserId: string;
    onSelect: (userId: string) => void;
    onRefresh: () => void;
}) => {
    return (
        <div style={styles.card}>
            <div style={styles.rowBetween}>
                <div>
                    <h3 style={styles.cardTitle}>Users</h3>
                    <p style={styles.cardSubtitle}>Select a user to manage details</p>
                </div>

                <button style={styles.secondaryButton} onClick={onRefresh}>
                    Refresh
                </button>
            </div>

            {loading ? (
                <div style={styles.emptyState}>Loading...</div>
            ) : users.length === 0 ? (
                <div style={styles.emptyState}>No users found</div>
            ) : (
                <ul style={styles.list}>
                    {users.map((u) => (
                        <li
                            key={u.id}
                            style={{
                                ...styles.listItem,
                                ...(selectedUserId === u.id ? styles.selectedListItem : {}),
                            }}
                            onClick={() => onSelect(u.id)}
                        >
                            <div style={styles.userNameRow}>
                                <strong style={styles.userName}>{u.name}</strong>
                                <span style={styles.roleBadge}>{u.role}</span>
                            </div>

                            <div style={styles.userMeta}>{u.email}</div>
                            <div style={styles.userExtraMeta}>
                                {u.speciality} · Course {u.course_number}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

const UserDetails = ({
                         userId,
                         refreshKey,
                     }: {
    userId: string;
    refreshKey: number;
}) => {
    const [user, setUser] = useState<User | null>(null);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!userId) {
            setUser(null);
            setError("");
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                setError("");

                const [userRes, subjectsRes] = await Promise.all([
                    UsersAPI.getById(userId),
                    SubjectsAPI.getAll(),
                ]);

                const userData = userRes?.data?.data ?? userRes?.data ?? null;
                const subjectsData = subjectsRes?.data?.data ?? subjectsRes?.data ?? [];

                setUser(userData);
                setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
            } catch (err) {
                console.error("Failed to fetch user details:", err);
                setUser(null);
                setSubjects([]);
                setError("Failed to load user details");
            } finally {
                setLoading(false);
            }
        };

        void fetchData();
    }, [userId, refreshKey]);

    const getSubjectName = (subjectId: string) => {
        return subjects.find((subject) => subject.id === subjectId)?.name ?? subjectId;
    };

    const sessionStats = useMemo(() => {
        const grades = user?.grades ?? [];

        if (!grades.length) {
            return {
                average: 0,
                totalSubjects: 0,
                failedSubjects: 0,
                passedSubjects: 0,
                minGrade: 0,
                maxGrade: 0,
                willPass: false,
                verdict: "Недостатньо даних для прогнозу",
                verdictType: "neutral" as const,
            };
        }

        const values = grades
            .map((item) => Number(item.grade))
            .filter((value) => !Number.isNaN(value));

        if (!values.length) {
            return {
                average: 0,
                totalSubjects: 0,
                failedSubjects: 0,
                passedSubjects: 0,
                minGrade: 0,
                maxGrade: 0,
                willPass: false,
                verdict: "Недостатньо даних для прогнозу",
                verdictType: "neutral" as const,
            };
        }

        const total = values.reduce((sum, value) => sum + value, 0);
        const average = total / values.length;
        const failedSubjects = values.filter((value) => value < 60).length;
        const passedSubjects = values.filter((value) => value >= 60).length;
        const minGrade = Math.min(...values);
        const maxGrade = Math.max(...values);

        const willPass = average >= 60 && failedSubjects === 0;

        return {
            average,
            totalSubjects: values.length,
            failedSubjects,
            passedSubjects,
            minGrade,
            maxGrade,
            willPass,
            verdict: willPass
                ? "Ймовірно здасть сесію"
                : "Є ризик не здати сесію",
            verdictType: willPass ? ("success" as const) : ("danger" as const),
        };
    }, [user]);

    if (!userId) return <div style={styles.placeholderCard}>Select user</div>;
    if (loading) return <div style={styles.placeholderCard}>Loading user...</div>;
    if (error) return <div style={styles.placeholderCard}>{error}</div>;
    if (!user) return <div style={styles.placeholderCard}>User not found</div>;

    return (
        <div style={styles.card}>
            <div style={styles.sectionHeader}>
                <h3 style={styles.cardTitle}>User Details</h3>
                <p style={styles.cardSubtitle}>Overview and assigned data</p>
            </div>

            <div style={styles.infoGrid}>
                <div style={styles.softBox}>
                    <span style={styles.infoLabel}>Name</span>
                    <span style={styles.infoValue}>{user.name || "-"}</span>
                </div>

                <div style={styles.softBox}>
                    <span style={styles.infoLabel}>Email</span>
                    <span style={styles.infoValue}>{user.email || "-"}</span>
                </div>

                <div style={styles.softBox}>
                    <span style={styles.infoLabel}>Role</span>
                    <span style={styles.infoValue}>{user.role || "-"}</span>
                </div>

                <div style={styles.softBox}>
                    <span style={styles.infoLabel}>Speciality</span>
                    <span style={styles.infoValue}>{user.speciality || "-"}</span>
                </div>

                <div style={styles.softBox}>
                    <span style={styles.infoLabel}>Course Number</span>
                    <span style={styles.infoValue}>{user.course_number ?? "-"}</span>
                </div>
            </div>

            <div style={styles.dataSection}>
                <h4 style={styles.smallTitle}>Session Prediction</h4>

                <div style={styles.sessionCard}>
                    <div
                        style={{
                            ...styles.sessionVerdict,
                            ...(sessionStats.verdictType === "success"
                                ? styles.sessionVerdictSuccess
                                : sessionStats.verdictType === "danger"
                                    ? styles.sessionVerdictDanger
                                    : styles.sessionVerdictNeutral),
                        }}
                    >
                        {sessionStats.verdict}
                    </div>

                    <div style={styles.infoGrid}>
                        <div style={styles.softBox}>
                            <span style={styles.infoLabel}>Average Grade</span>
                            <span style={styles.infoValue}>
                                {sessionStats.totalSubjects
                                    ? sessionStats.average.toFixed(2)
                                    : "-"}
                            </span>
                        </div>

                        <div style={styles.softBox}>
                            <span style={styles.infoLabel}>Subjects With Grades</span>
                            <span style={styles.infoValue}>
                                {sessionStats.totalSubjects || "-"}
                            </span>
                        </div>

                        <div style={styles.softBox}>
                            <span style={styles.infoLabel}>Passed Subjects</span>
                            <span style={styles.infoValue}>
                                {sessionStats.totalSubjects
                                    ? sessionStats.passedSubjects
                                    : "-"}
                            </span>
                        </div>

                        <div style={styles.softBox}>
                            <span style={styles.infoLabel}>Failed Subjects</span>
                            <span style={styles.infoValue}>
                                {sessionStats.totalSubjects
                                    ? sessionStats.failedSubjects
                                    : "-"}
                            </span>
                        </div>

                        <div style={styles.softBox}>
                            <span style={styles.infoLabel}>Min Grade</span>
                            <span style={styles.infoValue}>
                                {sessionStats.totalSubjects
                                    ? sessionStats.minGrade
                                    : "-"}
                            </span>
                        </div>

                        <div style={styles.softBox}>
                            <span style={styles.infoLabel}>Max Grade</span>
                            <span style={styles.infoValue}>
                                {sessionStats.totalSubjects
                                    ? sessionStats.maxGrade
                                    : "-"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.dataSection}>
                <h4 style={styles.smallTitle}>Grades</h4>
                {!user.grades?.length ? (
                    <div style={styles.emptyState}>No grades</div>
                ) : (
                    <div style={styles.entityList}>
                        {user.grades.map((item) => (
                            <div key={item.id} style={styles.entityCard}>
                                <div style={styles.entityRow}>
                                    <span style={styles.entityLabel}>Subject</span>
                                    <span style={styles.entityValue}>
                                        {getSubjectName(item.subject_id)}
                                    </span>
                                </div>

                                <div style={styles.entityRow}>
                                    <span style={styles.entityLabel}>Grade</span>
                                    <span style={styles.entityValue}>{item.grade}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div style={styles.dataSection}>
                <h4 style={styles.smallTitle}>Attendances</h4>
                {!user.attendances?.length ? (
                    <div style={styles.emptyState}>No attendances</div>
                ) : (
                    <div style={styles.entityList}>
                        {user.attendances.map((item) => (
                            <div key={item.id} style={styles.entityCard}>
                                <div style={styles.entityRow}>
                                    <span style={styles.entityLabel}>Subject</span>
                                    <span style={styles.entityValue}>
                                        {getSubjectName(item.subject_id)}
                                    </span>
                                </div>

                                <div style={styles.entityRow}>
                                    <span style={styles.entityLabel}>Attended At</span>
                                    <span style={styles.entityValue}>
                                        {formatDate(item.attended_at)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div style={styles.dataSection}>
                <h4 style={styles.smallTitle}>Absences</h4>
                {!user.absences?.length ? (
                    <div style={styles.emptyState}>No absences</div>
                ) : (
                    <div style={styles.entityList}>
                        {user.absences.map((item) => (
                            <div key={item.id} style={styles.entityCard}>
                                <div style={styles.entityRow}>
                                    <span style={styles.entityLabel}>Subject</span>
                                    <span style={styles.entityValue}>
                                        {getSubjectName(item.subject_id)}
                                    </span>
                                </div>

                                <div style={styles.entityRow}>
                                    <span style={styles.entityLabel}>Reason</span>
                                    <span style={styles.entityValue}>{item.reason || "-"}</span>
                                </div>

                                <div style={styles.entityRow}>
                                    <span style={styles.entityLabel}>Created At</span>
                                    <span style={styles.entityValue}>
                                        {formatDate(item.created_at)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const UserUpdate = ({
                        userId,
                        onUpdated,
                    }: {
    userId: string;
    onUpdated: () => void;
}) => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [speciality, setSpeciality] = useState("");
    const [courseNumber, setCourseNumber] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!userId) return;

        const fetchUser = async () => {
            try {
                const res = await UsersAPI.getById(userId);
                const user = res?.data?.data ?? res?.data;

                setName(user?.name ?? "");
                setEmail(user?.email ?? "");
                setRole(user?.role ?? "");
                setSpeciality(user?.speciality ?? "");
                setCourseNumber(String(user?.course_number ?? ""));
            } catch (error) {
                console.error("Failed to fetch user:", error);
            }
        };

        void fetchUser();
    }, [userId]);

    const handleUpdate = async () => {
        if (!userId) return;

        try {
            setLoading(true);
            await UsersAPI.update(userId, {
                name,
                email,
                role,
                speciality,
                course_number: Number(courseNumber),
            });
            onUpdated();
            alert("User updated");
        } finally {
            setLoading(false);
        }
    };

    if (!userId) return <div style={styles.placeholderCard}>Select user for update</div>;

    return (
        <div style={styles.card}>
            <div style={styles.sectionHeader}>
                <h3 style={styles.cardTitle}>Update User</h3>
                <p style={styles.cardSubtitle}>Edit selected user information</p>
            </div>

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

            <input
                style={styles.input}
                placeholder="Speciality"
                value={speciality}
                onChange={(e) => setSpeciality(e.target.value)}
            />

            <input
                style={styles.input}
                placeholder="Course number"
                type="number"
                value={courseNumber}
                onChange={(e) => setCourseNumber(e.target.value)}
            />

            <button
                style={styles.primaryButton}
                onClick={handleUpdate}
                disabled={
                    loading ||
                    !name.trim() ||
                    !email.trim() ||
                    !role.trim() ||
                    !speciality.trim() ||
                    !courseNumber.trim()
                }
            >
                {loading ? "Updating..." : "Update User"}
            </button>
        </div>
    );
};

const UserAssign = ({
                        userId,
                        onAssigned,
                    }: {
    userId: string;
    onAssigned: () => void;
}) => {
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loadingSubjects, setLoadingSubjects] = useState(false);

    const [subjectIdForSubject, setSubjectIdForSubject] = useState("");
    const [subjectIdForGrade, setSubjectIdForGrade] = useState("");
    const [subjectIdForAbsence, setSubjectIdForAbsence] = useState("");
    const [subjectIdForAttendance, setSubjectIdForAttendance] = useState("");

    const [grade, setGrade] = useState("");
    const [reason, setReason] = useState("");

    const [loadingAssignSubject, setLoadingAssignSubject] = useState(false);
    const [loadingAssignGrade, setLoadingAssignGrade] = useState(false);
    const [loadingAssignAbsence, setLoadingAssignAbsence] = useState(false);
    const [loadingAssignAttendance, setLoadingAssignAttendance] = useState(false);

    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                setLoadingSubjects(true);
                const res = await SubjectsAPI.getAll();
                const subjectList = res?.data?.data ?? res?.data ?? [];
                setSubjects(Array.isArray(subjectList) ? subjectList : []);
            } catch (error) {
                console.error("Failed to fetch subjects:", error);
                setSubjects([]);
            } finally {
                setLoadingSubjects(false);
            }
        };

        void fetchSubjects();
    }, []);

    const handleAssignSubject = async () => {
        if (!userId || !subjectIdForSubject) return;

        try {
            setLoadingAssignSubject(true);
            await UsersAPI.assignSubject(userId, subjectIdForSubject);
            onAssigned();
            alert("Subject assigned");
        } finally {
            setLoadingAssignSubject(false);
        }
    };

    const handleAssignGrade = async () => {
        if (!userId || !subjectIdForGrade || !grade.trim()) return;

        try {
            setLoadingAssignGrade(true);
            await UsersAPI.assignGrade(userId, {
                subjectId: subjectIdForGrade,
                grade: Number(grade),
            });
            setGrade("");
            onAssigned();
            alert("Grade assigned");
        } finally {
            setLoadingAssignGrade(false);
        }
    };

    const handleAssignAbsence = async () => {
        if (!userId || !subjectIdForAbsence || !reason.trim()) return;

        try {
            setLoadingAssignAbsence(true);
            await UsersAPI.assignAbsence(userId, {
                subjectId: subjectIdForAbsence,
                reason,
            });
            setReason("");
            onAssigned();
            alert("Absence assigned");
        } finally {
            setLoadingAssignAbsence(false);
        }
    };

    const handleAssignAttendance = async () => {
        if (!userId || !subjectIdForAttendance) return;

        try {
            setLoadingAssignAttendance(true);
            await UsersAPI.assignAttendance(userId, {
                subjectId: subjectIdForAttendance,
            });
            onAssigned();
            alert("Attendance assigned");
        } finally {
            setLoadingAssignAttendance(false);
        }
    };

    if (!userId) return <div style={styles.placeholderCard}>Select user for assignments</div>;

    return (
        <div style={styles.card}>
            <div style={styles.sectionHeader}>
                <h3 style={styles.cardTitle}>Assignments</h3>
                <p style={styles.cardSubtitle}>Manage subjects, grades, attendance and absences</p>
            </div>

            <div style={styles.assignCard}>
                <h4 style={styles.smallTitle}>Assign Subject</h4>

                <select
                    style={styles.input}
                    value={subjectIdForSubject}
                    onChange={(e) => setSubjectIdForSubject(e.target.value)}
                    disabled={loadingSubjects || loadingAssignSubject}
                >
                    <option value="">
                        {loadingSubjects ? "Loading subjects..." : "Select subject"}
                    </option>
                    {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                            {subject.name}
                        </option>
                    ))}
                </select>

                <div style={styles.actionBlock}>
                    <button
                        style={styles.primaryButton}
                        onClick={handleAssignSubject}
                        disabled={loadingAssignSubject || !subjectIdForSubject}
                    >
                        {loadingAssignSubject ? "Assigning..." : "Assign Subject"}
                    </button>
                </div>
            </div>

            <div style={styles.assignCard}>
                <h4 style={styles.smallTitle}>Assign Grade</h4>

                <select
                    style={styles.input}
                    value={subjectIdForGrade}
                    onChange={(e) => setSubjectIdForGrade(e.target.value)}
                    disabled={loadingSubjects || loadingAssignGrade}
                >
                    <option value="">
                        {loadingSubjects ? "Loading subjects..." : "Select subject"}
                    </option>
                    {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                            {subject.name}
                        </option>
                    ))}
                </select>

                <input
                    style={styles.input}
                    placeholder="Grade"
                    type="number"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                />

                <div style={styles.actionBlock}>
                    <button
                        style={styles.primaryButton}
                        onClick={handleAssignGrade}
                        disabled={loadingAssignGrade || !subjectIdForGrade || !grade.trim()}
                    >
                        {loadingAssignGrade ? "Assigning..." : "Assign Grade"}
                    </button>
                </div>
            </div>

            <div style={styles.assignCard}>
                <h4 style={styles.smallTitle}>Assign Attendance</h4>

                <select
                    style={styles.input}
                    value={subjectIdForAttendance}
                    onChange={(e) => setSubjectIdForAttendance(e.target.value)}
                    disabled={loadingSubjects || loadingAssignAttendance}
                >
                    <option value="">
                        {loadingSubjects ? "Loading subjects..." : "Select subject"}
                    </option>
                    {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                            {subject.name}
                        </option>
                    ))}
                </select>

                <div style={styles.actionBlock}>
                    <button
                        style={styles.primaryButton}
                        onClick={handleAssignAttendance}
                        disabled={loadingAssignAttendance || !subjectIdForAttendance}
                    >
                        {loadingAssignAttendance ? "Assigning..." : "Assign Attendance"}
                    </button>
                </div>
            </div>

            <div style={styles.assignCard}>
                <h4 style={styles.smallTitle}>Assign Absence</h4>

                <select
                    style={styles.input}
                    value={subjectIdForAbsence}
                    onChange={(e) => setSubjectIdForAbsence(e.target.value)}
                    disabled={loadingSubjects || loadingAssignAbsence}
                >
                    <option value="">
                        {loadingSubjects ? "Loading subjects..." : "Select subject"}
                    </option>
                    {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                            {subject.name}
                        </option>
                    ))}
                </select>

                <input
                    style={styles.input}
                    placeholder="Absence reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                />

                <div style={styles.actionBlock}>
                    <button
                        style={styles.primaryButton}
                        onClick={handleAssignAbsence}
                        disabled={loadingAssignAbsence || !subjectIdForAbsence || !reason.trim()}
                    >
                        {loadingAssignAbsence ? "Assigning..." : "Assign Absence"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default function UserPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [selectedUserId, setSelectedUserId] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const fetchUsers = useCallback(async () => {
        try {
            setLoadingUsers(true);
            const res = await UsersAPI.getAll();
            setUsers(res.data?.data ?? []);
        } finally {
            setLoadingUsers(false);
        }
    }, []);

    useEffect(() => {
        void fetchUsers();
    }, [fetchUsers]);

    const handleAfterChange = async () => {
        setRefreshKey((prev) => prev + 1);
        await fetchUsers();
    };

    return (
        <div style={styles.page}>
            <div style={styles.pageHeader}>
                <div>
                    <h1 style={styles.pageTitle}>User Page</h1>
                    <p style={styles.pageSubtitle}>Light and clean user management panel</p>
                </div>
            </div>

            <div style={styles.grid}>
                <div style={styles.leftColumn}>
                    <UserCreate onCreated={handleAfterChange} />

                    <UserList
                        users={users}
                        loading={loadingUsers}
                        selectedUserId={selectedUserId}
                        onSelect={setSelectedUserId}
                        onRefresh={() => void fetchUsers()}
                    />
                </div>

                <div style={styles.rightColumn}>
                    <UserDetails userId={selectedUserId} refreshKey={refreshKey} />
                    <UserUpdate userId={selectedUserId} onUpdated={handleAfterChange} />
                    <UserAssign userId={selectedUserId} onAssigned={handleAfterChange} />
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

    placeholderCard: {
        background: "rgba(255, 255, 255, 0.82)",
        border: "1px solid #ece8f3",
        borderRadius: "22px",
        padding: "26px 24px",
        color: "#94a3b8",
        fontSize: "16px",
        textAlign: "center",
        boxShadow: "0 10px 24px rgba(131, 147, 173, 0.06)",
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

    input: {
        width: "100%",
        padding: "14px 16px",
        borderRadius: "16px",
        border: "1px solid #e8eaf3",
        outline: "none",
        boxSizing: "border-box",
        background: "#ffffff",
        color: "#5b6478",
        fontSize: "15px",
        boxShadow: "inset 0 1px 2px rgba(148, 163, 184, 0.05)",
    },

    primaryButton: {
        padding: "13px 18px",
        borderRadius: "16px",
        border: "1px solid #d9dcff",
        background: "linear-gradient(180deg, #eef2ff 0%, #e9f7ff 100%)",
        color: "#6d77c5",
        fontWeight: 700,
        fontSize: "14px",
        cursor: "pointer",
        boxShadow: "0 8px 18px rgba(167, 188, 255, 0.18)",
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

    rowBetween: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
    },

    list: {
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "flex",
        flexDirection: "column",
        gap: "12px",
    },

    listItem: {
        border: "1px solid #eceef8",
        borderRadius: "18px",
        padding: "16px",
        cursor: "pointer",
        background: "linear-gradient(180deg, #ffffff 0%, #fcfcff 100%)",
        transition: "all 0.2s ease",
        boxShadow: "0 4px 14px rgba(148, 163, 184, 0.05)",
    },

    selectedListItem: {
        border: "1px solid #d9dcff",
        background: "linear-gradient(180deg, #f8f6ff 0%, #f4faff 100%)",
        boxShadow: "0 10px 20px rgba(188, 198, 255, 0.16)",
    },

    userNameRow: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        marginBottom: "8px",
    },

    userName: {
        color: "#6d748d",
        fontSize: "16px",
    },

    roleBadge: {
        padding: "6px 10px",
        borderRadius: "999px",
        background: "#f4f1ff",
        color: "#8b7fd6",
        fontSize: "12px",
        fontWeight: 700,
        border: "1px solid #ebe7ff",
        whiteSpace: "nowrap",
    },

    userMeta: {
        color: "#9aa3b8",
        fontSize: "14px",
        wordBreak: "break-word",
    },

    userExtraMeta: {
        marginTop: "6px",
        color: "#a3abc0",
        fontSize: "13px",
        wordBreak: "break-word",
    },

    emptyState: {
        padding: "22px",
        borderRadius: "18px",
        textAlign: "center",
        color: "#a1a9bb",
        background: "#fcfcff",
        border: "1px dashed #e7eaf5",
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

    dataSection: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },

    smallTitle: {
        margin: 0,
        fontSize: "15px",
        fontWeight: 700,
        color: "#8b93aa",
    },

    assignCard: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        padding: "16px",
        borderRadius: "20px",
        background: "linear-gradient(180deg, #fffefe 0%, #f9fbff 100%)",
        border: "1px solid #eceef8",
    },

    actionBlock: {
        display: "flex",
        gap: "12px",
    },

    entityList: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
    },

    entityCard: {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        padding: "14px 16px",
        borderRadius: "18px",
        background: "linear-gradient(180deg, #fffefe 0%, #faf7ff 100%)",
        border: "1px solid #efe8f7",
    },

    entityRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "12px",
    },

    entityLabel: {
        fontSize: "13px",
        color: "#a3abc0",
        fontWeight: 600,
        minWidth: "90px",
    },

    entityValue: {
        fontSize: "14px",
        color: "#677085",
        textAlign: "right",
        wordBreak: "break-word",
    },

    sessionCard: {
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        padding: "16px",
        borderRadius: "20px",
        background: "linear-gradient(180deg, #fffefe 0%, #f9fbff 100%)",
        border: "1px solid #eceef8",
    },

    sessionVerdict: {
        padding: "12px 14px",
        borderRadius: "16px",
        fontSize: "14px",
        fontWeight: 700,
        textAlign: "center",
    },

    sessionVerdictSuccess: {
        background: "#ecfdf3",
        color: "#027a48",
        border: "1px solid #abefc6",
    },

    sessionVerdictDanger: {
        background: "#fef3f2",
        color: "#b42318",
        border: "1px solid #fecdca",
    },

    sessionVerdictNeutral: {
        background: "#f8fafc",
        color: "#475467",
        border: "1px solid #e2e8f0",
    },
};
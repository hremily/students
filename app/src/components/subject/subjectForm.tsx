import { useEffect, useState } from "react";

type SubjectFormValues = {
    name: string;
    description: string;
};

type SubjectFormProps = {
    initialValues?: Partial<SubjectFormValues>;
    loading?: boolean;
    submitText?: string;
    onSubmit: (values: SubjectFormValues) => Promise<void> | void;
    onCancel?: () => void;
};

export default function SubjectForm({
                                        initialValues,
                                        loading = false,
                                        submitText = "Save",
                                        onSubmit,
                                        onCancel,
                                    }: SubjectFormProps) {
    const [values, setValues] = useState<SubjectFormValues>({
        name: initialValues?.name ?? "",
        description: initialValues?.description ?? "",
    });

    useEffect(() => {
        setValues({
            name: initialValues?.name ?? "",
            description: initialValues?.description ?? "",
        });
    }, [initialValues]);

    const handleChange =
        (field: keyof SubjectFormValues) =>
            (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                setValues((prev) => ({ ...prev, [field]: e.target.value }));
            };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        await onSubmit({
            name: values.name.trim(),
            description: values.description.trim(),
        });
    };

    return (
        <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
                <label htmlFor="subject-name" style={styles.label}>
                    Name
                </label>
                <input
                    id="subject-name"
                    type="text"
                    value={values.name}
                    onChange={handleChange("name")}
                    placeholder="Enter subject name"
                    disabled={loading}
                    required
                    style={styles.input}
                />
            </div>

            <div style={styles.field}>
                <label htmlFor="subject-description" style={styles.label}>
                    Description
                </label>
                <textarea
                    id="subject-description"
                    value={values.description}
                    onChange={handleChange("description")}
                    placeholder="Enter subject description"
                    disabled={loading}
                    rows={5}
                    style={styles.textarea}
                />
            </div>

            <div style={styles.actions}>
                <button
                    type="submit"
                    disabled={loading || !values.name.trim()}
                    style={{
                        ...styles.primaryButton,
                        ...(loading || !values.name.trim() ? styles.disabledButton : {}),
                    }}
                >
                    {loading ? "Saving..." : submitText}
                </button>

                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        style={{
                            ...styles.secondaryButton,
                            ...(loading ? styles.disabledButton : {}),
                        }}
                    >
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}

const styles: Record<string, React.CSSProperties> = {
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "16px",
    },

    field: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },

    label: {
        fontSize: "13px",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        color: "#b1a7c8",
        fontWeight: 700,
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

    textarea: {
        width: "100%",
        minHeight: "120px",
        padding: "14px 16px",
        borderRadius: "16px",
        border: "1px solid #e8eaf3",
        outline: "none",
        boxSizing: "border-box",
        background: "#ffffff",
        color: "#5b6478",
        fontSize: "15px",
        lineHeight: 1.5,
        resize: "vertical",
        boxShadow: "inset 0 1px 2px rgba(148, 163, 184, 0.05)",
    },

    actions: {
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
        marginTop: "4px",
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
        transition: "all 0.2s ease",
    },

    secondaryButton: {
        padding: "11px 16px",
        borderRadius: "14px",
        border: "1px solid #e6e9f5",
        background: "#fbfcff",
        color: "#8a94ac",
        fontWeight: 600,
        cursor: "pointer",
        transition: "all 0.2s ease",
    },

    disabledButton: {
        opacity: 0.6,
        cursor: "not-allowed",
        boxShadow: "none",
    },
};
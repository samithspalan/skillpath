import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react"
import { addPropertyControls, ControlType } from "framer"


type RawRecord = Record<string, unknown>

type CoursePayload = {
    courseName: string
    courseCode: string
    description: string
    mainCategory: string
    shortCourse: string
    courseType: string
    pricePaise: number
    priceUsdCents: number
    mangoId: string
    refundable: boolean
}

type CourseStatus = "loading" | "success" | "error"
type CountryStatus = "idle" | "loading" | "success" | "error"

interface MyComponentProps {
    sectionTitle: string
    cardCornerRadius: number
}

/**
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight auto
 */
export default function LiveCourses(props: MyComponentProps) {
    const { sectionTitle, cardCornerRadius } = props
    const [courses, setCourses] = useState<CoursePayload[]>([])
    const [courseStatus, setCourseStatus] = useState<CourseStatus>("loading")
    const [courseRefreshing, setCourseRefreshing] = useState(false)
    const [courseRefreshFailed, setCourseRefreshFailed] = useState(false)
    const [countryCode, setCountryCode] = useState<string | null>(null)
    const [countryStatus, setCountryStatus] = useState<CountryStatus>("idle")

    const normalizeString = useCallback((value: unknown): string => {
        return typeof value === "string" ? value : ""
    }, [])

    const normalizeNumber = useCallback((value: unknown): number => {
        const parsed = typeof value === "number" ? value : Number(value)
        return Number.isFinite(parsed) ? parsed : 0
    }, [])

    const normalizeBoolean = useCallback((value: unknown): boolean => {
        return typeof value === "boolean" ? value : false
    }, [])

    const normalizeCourse = useCallback(
        (entry: unknown): CoursePayload => {
            const row: RawRecord =
                typeof entry === "object" && entry !== null ? (entry as RawRecord) : {}
            return {
                courseName: normalizeString(row.courseName),
                courseCode: normalizeString(row.courseCode),
                description: normalizeString(row.description),
                mainCategory: normalizeString(row.mainCategory),
                shortCourse: normalizeString(row.shortCourse),
                courseType: normalizeString(row.courseType),
                pricePaise: normalizeNumber(row.pricePaise),
                priceUsdCents: normalizeNumber(row.priceUsdCents),
                mangoId: normalizeString(row.mangoId),
                refundable: normalizeBoolean(row.refundable),
            }
        },
        [normalizeBoolean, normalizeNumber, normalizeString]
    )

    const fetchCourses = useCallback(async (preserveVisibleCourses: boolean = false) => {
        if (preserveVisibleCourses) {
            setCourseRefreshing(true)
            setCourseRefreshFailed(false)
        } else {
            setCourseStatus("loading")
        }
        try {
            const response = await fetch("https://syncsphere-hiv6.onrender.com/assignment/course-data")
            if (!response.ok) throw new Error("course-data request failed")
            const payload: unknown = await response.json()
            if (!Array.isArray(payload)) throw new Error("course-data payload is not an array")
            const normalized = payload.map(normalizeCourse)
            setCourses(normalized)
            setCourseStatus("success")
            setCourseRefreshing(false)
            setCourseRefreshFailed(false)
        } catch (error) {
            console.error(error)
            if (preserveVisibleCourses) {
                setCourseRefreshing(false)
                setCourseRefreshFailed(true)
                return
            }
            setCourseStatus("error")
            setCourseRefreshing(false)
            setCourseRefreshFailed(false)
        }
    }, [normalizeCourse])

    const fetchCountry = useCallback(async () => {
        setCountryStatus("loading")
        try {
            const response = await fetch("https://syncsphere-hiv6.onrender.com/assignment/country-code")
            if (!response.ok) throw new Error("country-code request failed")
            const payload: unknown = await response.json()
            const codeRaw =
                typeof payload === "object" &&
                payload !== null &&
                typeof (payload as RawRecord).country_code === "string"
                    ? String((payload as RawRecord).country_code).toUpperCase()
                    : null
            if (!codeRaw) throw new Error("country_code missing or invalid")
            setCountryCode(codeRaw)
            setCountryStatus("success")
        } catch (error) {
            console.error(error)
            setCountryCode(null)
            setCountryStatus("error")
        }
    }, [])

    useEffect(() => {
        fetchCourses()
        fetchCountry()
    }, [fetchCourses, fetchCountry])

    const retryCourses = useCallback(() => {
        if (courseStatus === "loading" || courseRefreshing) return
        fetchCourses(courses.length > 0)
    }, [courseRefreshing, courseStatus, courses.length, fetchCourses])

    const retryCountry = useCallback(() => {
        if (countryStatus === "loading") return
        fetchCountry()
    }, [countryStatus, fetchCountry])

    const formatPrice = useCallback(
        (course: CoursePayload): string => {
            if (countryStatus === "loading") return "Loading price…"
            if (countryStatus !== "success" || !countryCode) return "Price unavailable"
            if (countryCode === "IN") {
                return new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0,
                }).format(course.pricePaise / 100)
            }
            if (countryCode === "US") {
                return new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                }).format(course.priceUsdCents / 100)
            }
            return "Price unavailable"
        },
        [countryCode, countryStatus]
    )

    const isLoadingInitial = courseStatus === "loading" && courses.length === 0
    const isCoursesError = courseStatus === "error"
    const isEmpty = courseStatus === "success" && courses.length === 0

    const theme = useMemo(
        () => ({
            background: "#FFF9F0",
            surface: "#FFFFFF",
            accent: "#2F5BFF",
            text: "#0F1C3D",
            border: "#DCE7FF",
            mint: "#7EE7C2",
        }),
        []
    )
    const sectionStyle: CSSProperties = {
        position: "relative",
        width: "100%",
        background: theme.background,
        padding: 20,
        boxSizing: "border-box",
        color: theme.text,
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    }
    const gridContainerStyle: CSSProperties & { containerType?: "inline-size" } = {
        width: "100%",
        containerType: "inline-size",
    }
    return (
        <section aria-label="Live courses" style={sectionStyle}>
            <style>{`
                .live-courses-grid {
                    display: grid;
                    grid-template-columns: repeat(1, minmax(0, 1fr));
                    gap: 14px;
                    list-style: none;
                    margin: 0;
                    padding: 0;
                }
                @container (min-width: 640px) {
                    .live-courses-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }
                @container (min-width: 1024px) {
                    .live-courses-grid {
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                    }
                }
                .live-course-description {
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
            `}</style>

            <h2
                style={{
                    margin: "0 0 16px 0",
                    fontSize: 24,
                    lineHeight: "1.1em",
                    letterSpacing: "-0.02em",
                    color: theme.text,
                }}
            >
                {sectionTitle}
            </h2>

            {isLoadingInitial && (
                <div style={gridContainerStyle}>
                    <div className="live-courses-grid" role="status" aria-live="polite">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div
                                key={`skeleton-${index}`}
                                style={{
                                    background: theme.surface,
                                    border: `1px solid ${theme.border}`,
                                    borderRadius: cardCornerRadius,
                                    minHeight: 206,
                                    padding: 16,
                                    boxSizing: "border-box",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 10,
                                }}
                            >
                                <div
                                    style={{
                                        width: "42%",
                                        height: 12,
                                        borderRadius: 6,
                                        background: "#ECF2FF",
                                    }}
                                />
                                <div
                                    style={{
                                        width: "80%",
                                        height: 18,
                                        borderRadius: 8,
                                        background: "#E5EEFF",
                                    }}
                                />
                                <div
                                    style={{
                                        width: "100%",
                                        height: 14,
                                        borderRadius: 7,
                                        background: "#F1F5FF",
                                    }}
                                />
                                <div
                                    style={{
                                        width: "74%",
                                        height: 14,
                                        borderRadius: 7,
                                        background: "#F1F5FF",
                                    }}
                                />
                                <div style={{ flex: 1 }} />
                                <div
                                    style={{
                                        width: "38%",
                                        height: 30,
                                        borderRadius: 999,
                                        background: "#E7EEFF",
                                    }}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {isCoursesError && (
                <div
                    role="alert"
                    aria-live="assertive"
                    style={{
                        background: theme.surface,
                        border: `1px solid ${theme.border}`,
                        borderRadius: cardCornerRadius,
                        padding: 18,
                    }}
                >
                    <p style={{ margin: "0 0 14px 0", fontSize: 15, lineHeight: "1.4em" }}>
                        Unable to load courses
                    </p>
                    <button
                        type="button"
                        onClick={retryCourses}
                        aria-label="Retry loading courses"
                        style={{
                            border: "none",
                            borderRadius: 99,
                            background: theme.accent,
                            color: "#FFFFFF",
                            padding: "10px 14px",
                            fontSize: 14,
                            fontWeight: 600,
                            cursor: "pointer",
                        }}
                    >
                        Retry
                    </button>
                </div>
            )}

            {isEmpty && (
                <div
                    role="status"
                    aria-live="polite"
                    style={{
                        background: theme.surface,
                        border: `1px solid ${theme.border}`,
                        borderRadius: cardCornerRadius,
                        padding: 18,
                        fontSize: 15,
                    }}
                >
                    No courses available right now.
                </div>
            )}

                {courseStatus === "success" && courses.length > 0 && (
                <>
                    {(courseRefreshing || courseRefreshFailed) && (
                        <div
                            role="status"
                            aria-live="polite"
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 12,
                                fontSize: 13,
                                color: theme.text,
                                opacity: 0.85,
                            }}
                        >
                            {courseRefreshing ? "Refreshing courses…" : "Unable to refresh courses."}
                            {courseRefreshFailed && (
                                <button
                                    type="button"
                                    onClick={retryCourses}
                                    aria-label="Retry refreshing courses"
                                    style={{
                                        border: "none",
                                        borderRadius: 999,
                                        background: `${theme.accent}1A`,
                                        color: theme.accent,
                                        padding: "6px 10px",
                                        fontSize: 12,
                                        fontWeight: 600,
                                        cursor: "pointer",
                                    }}
                                >
                                    Retry
                                </button>
                            )}
                        </div>
                    )}
                    {countryStatus === "loading" && (
                        <div
                            role="status"
                            aria-live="polite"
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 8,
                                marginBottom: 12,
                                fontSize: 13,
                                color: theme.text,
                                opacity: 0.85,
                            }}
                        >
                            <span
                                aria-hidden
                                style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: 999,
                                    background: theme.mint,
                                    flexShrink: 0,
                                }}
                            />
                            <span>Loading price…</span>
                        </div>
                    )}
                    {countryStatus === "error" && (
                        <div
                            role="status"
                            aria-live="polite"
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 10,
                                marginBottom: 12,
                                fontSize: 13,
                                color: theme.text,
                                opacity: 0.85,
                            }}
                        >
                            <span
                                aria-hidden
                                style={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: 999,
                                    background: theme.mint,
                                    flexShrink: 0,
                                }}
                            />
                            <span>Price unavailable</span>
                            <button
                                type="button"
                                onClick={retryCountry}
                                aria-label="Retry loading country pricing"
                                style={{
                                    border: "none",
                                    borderRadius: 999,
                                    background: `${theme.accent}1A`,
                                    color: theme.accent,
                                    padding: "6px 10px",
                                    fontSize: 12,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                }}
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    <div style={gridContainerStyle}>
                        <ul className="live-courses-grid">
                            {courses.map((course, index) => (
                                <li key={`${course.mangoId || course.courseCode || course.courseName}-${index}`}>
                                    <article
                                        style={{
                                            height: "100%",
                                            minHeight: 206,
                                            display: "flex",
                                            flexDirection: "column",
                                            justifyContent: "space-between",
                                            background: theme.surface,
                                            border: `1px solid ${theme.border}`,
                                            borderRadius: cardCornerRadius,
                                            padding: 16,
                                            boxSizing: "border-box",
                                        }}
                                    >
                                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                            <div
                                                style={{
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    gap: 8,
                                                    fontSize: 12,
                                                    color: theme.text,
                                                    opacity: 0.8,
                                                }}
                                            >
                                                <span
                                                    aria-hidden
                                                    style={{
                                                        width: 7,
                                                        height: 7,
                                                        borderRadius: 999,
                                                        background: theme.mint,
                                                        flexShrink: 0,
                                                    }}
                                                />
                                                {course.mainCategory}
                                            </div>
                                            <h3
                                                style={{
                                                    margin: 0,
                                                    fontSize: 18,
                                                    lineHeight: "1.2em",
                                                    letterSpacing: "-0.01em",
                                                    color: theme.text,
                                                }}
                                            >
                                                {course.courseName}
                                            </h3>
                                            <p
                                                className="live-course-description"
                                                style={{
                                                    margin: 0,
                                                    fontSize: 14,
                                                    lineHeight: "1.45em",
                                                    color: theme.text,
                                                    opacity: 0.86,
                                                }}
                                            >
                                                {course.description}
                                            </p>
                                        </div>

                                        <div
                                            style={{
                                                marginTop: 14,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "space-between",
                                                gap: 10,
                                            }}
                                        >
                                            <span
                                                style={{
                                                    background: `${theme.accent}15`,
                                                    color: theme.accent,
                                                    borderRadius: 999,
                                                    padding: "7px 10px",
                                                    fontSize: 13,
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {formatPrice(course)}
                                            </span>
                                            {course.refundable && (
                                                <span
                                                    style={{
                                                        fontSize: 12,
                                                        color: theme.text,
                                                        background: "#ECFFF6",
                                                        border: "1px solid #C9F5E4",
                                                        borderRadius: 999,
                                                        padding: "6px 10px",
                                                    }}
                                                >
                                                    Refundable
                                                </span>
                                            )}
                                        </div>
                                    </article>
                                </li>
                            ))}
                        </ul>
                    </div>
                </>
            )}
        </section>
    )
}

addPropertyControls(LiveCourses, {
    sectionTitle: {
        type: ControlType.String,
        title: "Title",
        defaultValue: "What learners are exploring now",
    },
    cardCornerRadius: {
        type: ControlType.Number,
        title: "Radius",
        defaultValue: 20,
        min: 0,
        max: 40,
        step: 1,
    },
})

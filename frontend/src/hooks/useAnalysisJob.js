import { useCallback, useEffect, useReducer, useRef, useMemo } from "react"
import { uploadFile, cancelJob } from "../api/client";

const STATUS = {
    IDLE: "idle",
    UPLOADING: "uploading",
    WAITING: "waiting",
    STREAMING: "streaming",
    CANCELLING: "cancelling",
    CANCEL_FAILED: "cancel_failed",
    CANCELLED: "job_cancelled",
    DONE: "done",
    ERROR: "error"
};

const EVENT_TYPES = ["start_upload", "upload_success", "job_started",
        "chunk_started", "llm_token", "chunk_done", "chunk_error", "job_done",
        "cancelling", "job_cancelled", "cancel_failed", "job_error"];
const TERMINAL = ["job_done", "job_cancelled", "job_error", "error"];

const initialState = {
    status: STATUS.IDLE,
    jobId: null,
    fileName: null,
    language: null,
    summary: "",
    chunks: {},
    totalChunks: 0,
    error: null,
    errorCode: null
};

function eventReducer(state, { type, payload = {} }) {
    console.log(payload); // temporary since it runs twice
    switch (type) {
        case "reset":
            return initialState;
        case "start_upload":
            return { ...initialState, status: STATUS.UPLOADING, fileName: payload.fileName };
        case "upload_success":
            return { ...state, status: STATUS.WAITING, jobId: payload.jobId };
        case "job_started":
            return { ...state, fileName: payload.filename, language: payload.language, totalChunks: payload.total_chunks };
        case "chunk_started":
            return { ...state, chunks: { ...state.chunks, [payload.chunk_index]: { startLine: payload.start_line, endLine: payload.end_line, status: "running", error: null } } };
        case "llm_token": {
            const status = state.status === STATUS.CANCELLING ? state.status : STATUS.STREAMING
            return { ...state, status: status, summary: state.summary + payload.text };
        }
        case "chunk_done":
            // just in case duplicate chunk_done event
            if (state.chunks[payload.chunk_index]?.status === "done") return state;
            return { ...state, chunks: { ...state.chunks, [payload.chunk_index]: { ...state.chunks[payload.chunk_index], status: "done"} } };
        case "chunk_error":
            return { ...state, chunks: { ...state.chunks, [payload.chunk_index]: { ...state.chunks[payload.chunk_index], status: "error", error: payload.message } } };
        case "job_done":
            return { ...state, status: STATUS.DONE };
        case "cancelling":
            return { ...state, status: STATUS.CANCELLING };
        case "cancel_failed":
            return { ...state, status: STATUS.CANCEL_FAILED };
        case "job_cancelled":
            return { ...state, status: STATUS.CANCELLED };
        case "job_error":
            return { ...state, status: STATUS.ERROR, error: payload.message, errorCode: payload.code };
        case "error":
            return { ...state, status: STATUS.ERROR, error: payload.message };
        default:
            return state;
    }
}

export function useAnalysisJob() {
    const [state, dispatch] = useReducer(eventReducer, initialState);
    const eventSourceRef = useRef(null);
    const jobIdRef = useRef(null);
    
    const closeStream = useCallback(() => {
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
        }
    }, []);

    const endJob = useCallback(() => {
        jobIdRef.current = null;
        closeStream();
    }, [closeStream]);

    // closes event stream and resets jobId on unmount
    useEffect(() => {
        return () => endJob();
    }, [endJob]);

    const startAnalysis = useCallback(async (file) => {
        endJob(); // just in case
        dispatch({ type: "start_upload", payload: { fileName: file.name } });
        try {
            const jobId = await uploadFile(file);
            jobIdRef.current = jobId;
            dispatch({ type: "upload_success", payload: { jobId } });
            
            const source = new EventSource(`/api/jobs/${jobId}/stream`);
            eventSourceRef.current = source;
            
            EVENT_TYPES.forEach((type) => {
                source.addEventListener(type, (e) => {
                    dispatch({ type, payload: JSON.parse(e.data) });
                    if (TERMINAL.includes(type)) endJob();
                });
            });
            source.addEventListener("error", (e) => {
                dispatch({ type: "error", payload: { message: "Lost connection to server." } });
                endJob();
            });
        } catch (err) {
            dispatch({ type: "error", payload: { message: err.message } });
            endJob();
        }
    }, [endJob]);

    const cancelAnalysis = useCallback(async () => {
        if (!jobIdRef.current) return;
        dispatch({ type: "cancelling" });
        try {
            await cancelJob(jobIdRef.current);
        } catch (err) {
            dispatch({ type: "cancel_failed" });
        }
    }, []);

    const reset = useCallback(() => {
        dispatch({ type: "reset" });
        endJob();
    }, [endJob])

    const jobProgress = useMemo(() => {
        const chunks = Object.values(state.chunks);
        const chunksCompleted = chunks.filter((c) => c.status === "done" || c.status === "error").length
        const percent = state.totalChunks ? Math.round((chunksCompleted / state.totalChunks) * 100) : 0;
        return percent;
    }, [state])

    return {
        state,
        jobProgress,
        startAnalysis,
        cancelAnalysis,
        reset
    }
}
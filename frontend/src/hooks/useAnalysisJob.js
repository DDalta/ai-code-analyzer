import { useCallback, useEffect, useReducer, useRef } from "react"
import { uploadFile, cancelJob } from "../api/client";

const STATUS = {
    IDLE: "idle",
    UPLOADING: "uploading",
    WAITING: "waiting",
    STREAMING: "streaming",
    CANCEL_REQUESTED: "cancel_requested",
    CANCEL_FAILED: "cancel_failed",
    CANCELLED: "cancelled",
    DONE: "done",
    ERROR: "error"
};

const EVENT_TYPES = ["start_upload", "upload_success", "job_created", "job_started",
        "chunk_started", "llm_token", "chunk_done", "chunk_error", "job_done",
        "cancel_requested", "cancelled", "cancel_failed", "job_error"];
const TERMINAL = ["job_done", "cancelled", "job_error", "error"];

const initialState = {
    status: STATUS.IDLE,
    jobId: null,
    fileName: null,
    language: null,
    summary: "",
    chunks: {},
    totalChunks: 0,
    completedChunks: 0,
    error: null,
    errorCode: null
};

function eventReducer(state, action) {
    console.log(action);
    switch (action.type) {
        case "reset":
            return initialState;
        case "start_upload":
            return { ...initialState, status: STATUS.UPLOADING};
        case "upload_success":
            return { ...state, status: STATUS.WAITING, jobId: action.job_id };
        case "job_created":
            return { ...state, jobId: action.job_id };
        case "job_started":
            return { ...state, fileName: action.filename, language: action.language, totalChunks: action.total_chunks };
        case "chunk_started":
            return { ...state, chunks: { ...state.chunks, [action.chunk_index]: { startLine: action.start_lines, endLine: action.end_line, status: "running", error: null } } };
        case "llm_token":
            return { ...state, status: STATUS.STREAMING, summary: state.summary + action.text };
        case "chunk_done":
            return { ...state, completedChunks: state.completedChunks + 1, chunks: { ...state.chunks, [action.chunk_index]: { ...state.chunks[action.chunk_index], status: "done"} } };
        case "chunk_error":
            return { ...state, chunks: { ...state.chunks, [action.chunk_index]: { ...state.chunks[action.chunk_index], status: "error", error: action.message } } };
        case "job_done":
            return { ...state, status: STATUS.DONE };
        case "cancel_requested":
            return state.status === STATUS.STREAMING ? { ...state, status: "cancel_requested" } : state;
        case "cancel_failed":
            return state.status === "cancel_requested" ? { ...state, status: "cancel_failed" } : state;
        case "cancelled":
            return { ...state, status: "cancelled" };
        case "job_error":
            return { ...state, status: STATUS.ERROR, error: action.message, errorCode: action.code };
        case "error":
            return { ...state, status: STATUS.ERROR, error: action.message };
        default:
            return state;
    }
}

export function useAnalysisJob() {
    const [state, dispatch] = useReducer(eventReducer, initialState);
    const eventSourceRef = useRef(null);
    
    const cleanupStream = useCallback(() => {
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
        }
    }, []);

    // cleanup event stream on unmount
    useEffect(() => {
        return () => cleanupStream();
    }, [cleanupStream]);

    // TODO: look into sending 'heartbeats' to the backend (abt every 15s) when an eventsource opens
    const startAnalysis = useCallback(async (file) => {
        cleanupStream();
        dispatch({ type: "start_upload" });
        try {
            const jobId = await uploadFile(file);
            dispatch({ type: "upload_success", job_id: jobId });
            
            const source = new EventSource(`/api/jobs/${jobId}/stream`);
            eventSourceRef.current = source;
            
            EVENT_TYPES.forEach((type) => {
                source.addEventListener(type, (e) => {
                    dispatch({ type, ...JSON.parse(JSON.parse(e.data)) });
                    if (TERMINAL.includes(type)) cleanupStream();
                });
            });
            source.addEventListener("error", (e) => {
                dispatch({ type: "error",  message: "Lost Connection" });
                cleanupStream();    
            });
        } catch (err) {
            dispatch({ type: "error", message: err.message });
            cleanupStream();
        }
    }, [cleanupStream]);

    const cancelAnalysis = useCallback(async () => {
        if (!state.jobId || state.status === STATUS.CANCEL_REQUESTED) return;
        dispatch({ type: "cancel_requested" });
        try {
            const res = await cancelJob(state.jobId);
            if (res) throw err;
            cleanupStream();
        } catch {
            dispatch({ type: "cancel_failed" });
        }
    });

    return {
        state,
        startAnalysis,
        cancelAnalysis
    }
}
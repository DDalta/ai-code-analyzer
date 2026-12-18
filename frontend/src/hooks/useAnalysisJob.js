import { useCallback, useEffect, useReducer, useRef } from "react"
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

const EVENT_TYPES = ["start_upload", "upload_success", "job_created", "job_started",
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
            const status = state.status === STATUS.CANCELLING ? state.status : STATUS.STREAMING
            return { ...state, status: status, summary: state.summary + action.text };
        case "chunk_done":
            return { ...state, completedChunks: state.completedChunks + 1, chunks: { ...state.chunks, [action.chunk_index]: { ...state.chunks[action.chunk_index], status: "done"} } };
        case "chunk_error":
            return { ...state, chunks: { ...state.chunks, [action.chunk_index]: { ...state.chunks[action.chunk_index], status: "error", error: action.message } } };
        case "job_done":
            return { ...state, status: STATUS.DONE };
        case "cancelling":
            return { ...state, status: STATUS.CANCELLING };
        case "cancel_failed":
            return { ...state, status: STATUS.CANCEL_FAILED };
        case "job_cancelled":
            return { ...state, status: STATUS.CANCELLED };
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
    
    const closeStream = useCallback(() => {
        if (eventSourceRef.current) {
            eventSourceRef.current.close();
            eventSourceRef.current = null;
        }
    }, []);

    // cleanup event stream on unmount
    useEffect(() => {
        return () => closeStream();
    }, [closeStream]);

    // TODO: look into sending 'heartbeats' to the backend (abt every 15s) when an eventsource opens
    const startAnalysis = useCallback(async (file) => {
        closeStream();
        dispatch({ type: "start_upload" });
        try {
            const jobId = await uploadFile(file);
            dispatch({ type: "upload_success", job_id: jobId });
            
            const source = new EventSource(`/api/jobs/${jobId}/stream`);
            eventSourceRef.current = source;
            
            EVENT_TYPES.forEach((type) => {
                source.addEventListener(type, (e) => {
                    dispatch({ type, ...JSON.parse(e.data) });
                    if (TERMINAL.includes(type)) closeStream();
                });
            });
            source.addEventListener("error", (e) => {
                dispatch({ type: "error",  message: "Lost Connection" });
                closeStream();
            });
        } catch (err) {
            dispatch({ type: "error", message: err.message });
            closeStream();
        }
    }, [closeStream]);

    const cancelAnalysis = useCallback(async () => {
        if (!state.jobId || state.status === STATUS.CANCELLING || state.status === STATUS.CANCELLED) return;
        dispatch({ type: "cancelling" });
        try {
            const res = await cancelJob(state.jobId);
            if (res.status !== 200) throw new Error(`Cancel request failed (${res.status})`);
        } catch (err) {
            console.error(err);
            dispatch({ type: "cancel_failed" });
        }
    }, [closeStream, state]);

    return {
        state,
        startAnalysis,
        cancelAnalysis
    }
}
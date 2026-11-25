import { useCallback, useEffect, useReducer, useRef } from "react"
import { uploadFile } from "../api/client";

const EVENT_TYPES = ["start_upload", "upload_success", "job_created", "job_started", "llm_response", "job_done", "cancelled", "job_error"]
const TERMINAL = ["job_done", "cancelled", "job_error", "error"]

const initialState = {
    event: "idle",
    jobId: null,
    fileName: null,
    language: null,
    summary: "",
    error: null,
    errorCode: null
}

function eventReducer(state, action) {
    console.log(action);
    switch (action.type) {
        case "reset":
            return initialState;
        case "start_upload":
            return { ...initialState, event: "start_upload" };
        case "upload_success":
            return { ...state, event: "upload_success" };
        case "job_created":
            return { ...state, event: "job_created", jobId: action.jobId };
        case "job_started":
            return { ...state, event: "job_started", fileName: action.filename, language: action.language };
        case "llm_response":
            return { ...state, event: "llm_response", summary: state.summary + (action.text || "") };
        case "job_done":
            return { ...state, event: "job_done" };
        case "job_error":
            return { ...state, event: "job_error", error: action.message, errorCode: action.code };
        case "error":   
            return { ...state, event: "error", error: action.message }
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
            dispatch({ type: "upload_success" });
            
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

    const resetAnalysis = useCallback(() => {
        cleanupStream();
        dispatch({ type: "reset" });
    }, [cleanupStream])

    return {
        state,
        startAnalysis,
        resetAnalysis
    }
}
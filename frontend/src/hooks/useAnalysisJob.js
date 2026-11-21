import { useCallback, useEffect, useReducer, useRef } from "react"
import { uploadFile, createEventStream } from "../api/client";

const initialState = {
    event: "idle",
    jobId: null,
    fileName: null,
    language: null,
    accumulatedText: "",
    error: null
}

function eventReducer(state, action) {
    let data = {}

    if (action?.payload?.data) {
        data = action?.payload?.data;
        while (typeof data === "string") {
            try {
                data = JSON.parse(data);
            } catch (error) {
                console.error("Failed to parse event payload", error);
                break;
            }
        }
    } else {
        data = action?.payload;
    }

    switch (action.type) {
        case "start_upload":
            return {
                ...initialState,
                event: "start_upload"
            };
        case "upload_success":
            return {
                ...state,
                event: "upload_success"
            };
        case "job_created":
            return {
                ...state,
                event: "job_created",
                jobId: data.jobId
            };
        case "job_started":
            console.log(data);
            return {
                ...state,
                event: "job_started",
                fileName: data.filename,
                language: data.language
            };
        case "llm_response":
            return {
                ...state,
                event: "llm_response",
                accumulatedText: state.accumulatedText + (data.text || "")
            };
        case "job_done":
            return {
                ...state,
                event: "job_done"
            }
        case "error":
            return {
                ...state,
                event: "error",
                error: data.message,
            };
        case "reset": {
            return initialState;
        }
        default:
            return state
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

    const startAnalysis = useCallback(async (file) => {
        cleanupStream();
        dispatch({ type: "start_upload" });
        try {
            const jobId = await uploadFile(file);
            dispatch({ type: "upload_success" });
            eventSourceRef.current = createEventStream(jobId,
                {
                    "job_created": (event) => {
                        dispatch({ type: "job_created", payload: event });
                    },
                    "job_started": (event) => {
                        dispatch({ type: "job_started", payload: event });
                    },
                    "llm_response": (event) => {
                        dispatch({ type: "llm_response", payload: event });
                    },
                    "job_done": (event) => {
                        dispatch({ type: "job_done" });
                        cleanupStream();
                    },
                    "error": (event) => {
                        if (event.data) {
                            // from server
                            dispatch({ type: "error", payload: event });
                        } else {
                            // from client
                            dispatch({ type: "error", payload: { message: "Connection Lost" } });
                        }
                        cleanupStream();
                    }
                }
            );
        } catch (err) {
            dispatch({ type: "error", payload: { error: err.message } });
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
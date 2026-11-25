import axios from "axios";

export async function uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await axios.post("/api/jobs", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });
        console.log(response);
        const jobId = response.data.job_id;
        return jobId;
    } catch (err) {
        console.error("Request failed: ", err);
        throw err;
    }
}

// export function createEventStream(jobId, eventHandlers) {
//     const eventSource = new EventSource(`/api/jobs/${jobId}/stream`);

//     Object.entries(eventHandlers).forEach(([eventName, handler]) => {
//         eventSource.addEventListener(eventName, handler);
//     });

//     return eventSource
// }
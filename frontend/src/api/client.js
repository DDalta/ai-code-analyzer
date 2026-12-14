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

export async function cancelJob(jobId) {
    const response = await axios.post(`/api/jobs/${jobId}/cancel`);
    return response.data;
}

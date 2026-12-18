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
    try {
        const response = await axios.post(`/api/jobs/${jobId}/cancel`);
        return response.data;
    } catch (err) {
        console.error("Cancel failed: ", err);
        throw err;
    }
}

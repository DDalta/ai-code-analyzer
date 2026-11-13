import axios from "axios";

export async function uploadFile(file) {
    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await axios.post("http://localhost:8000/api/jobs", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });
        console.log(response);
    } catch (error) {
        console.error("Request failed: ", error);
    }
    
}

export async function createStream(jobId) {

} 
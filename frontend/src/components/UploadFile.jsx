import React from 'react';
import { useAnalysisJob } from '../hooks/useAnalysisJob';

const UploadFile = () => {

  const { state, startAnalysis, resetAnalysis } = useAnalysisJob();
  const { event, fileName, language, accumulatedText, error } = state;

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      startAnalysis(file);
    }
  }

  return (
    <>
        <h3>Upload a File</h3>
        <form>
            <input type="file" accept=".txt" onChange={handleFileUpload}></input>
        </form>

        {
          event !== "idle" && (
            <div>
              <p> <strong>FILE:</strong> {fileName} </p>
              <p> <strong>LANGUAGE:</strong> {language} </p>
              <p>
                {event === "start_upload" && "Uploading file to server..."}
                {event === "llm_response" && "Receiving streamed analysis..."}
                {event === "job_done" && "Analysis complete successfully!"}
                {event === "error" && `Error: ${error}`}
              </p>
            </div>
        )}
        {accumulatedText && (
          <p>{accumulatedText}</p>
        )}
        {
          event !== "idle" && (
            <button onClick={resetAnalysis}> RESET </button>
          )
        }
    </>
  )
}

export default UploadFile
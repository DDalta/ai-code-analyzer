import UploadFile from '@components/UploadFile'
import AnalysisViewer from '@components/AnalysisViewer';
import { useAnalysisJob } from './hooks/useAnalysisJob';

function App() {

  const { state, startAnalysis, resetAnalysis } = useAnalysisJob();
  const { status, fileName, language, summary, error } = state;
  
  return (
    <>
      <h1>AI CODE ANALYZER</h1>
      {
        status === "idle" && (
          <UploadFile startAnalysis={startAnalysis}/>
        )
      }

      {
          status !== "idle" && (
            <div>
              <p> <strong>FILE:</strong> {fileName} </p>
              <p> <strong>LANGUAGE:</strong> {language} </p>
              <p>
                {status === "start_upload" && "Uploading file to server..."}
                {status === "waiting" && "Waiting for stream..."}
                {status === "streaming" && "Receiving streamed analysis..."}
                {status === "done" && "Analysis complete!"}
                {status === "error" && `Error: ${error}`}
                {status === "job_error" && `Error: ${error}`}
              </p>
            </div>
        )}
        <AnalysisViewer content={summary} status={status}/>
        {
          status !== "idle" && (
            <button onClick={resetAnalysis}> RESET </button>
          )
        }
    </>
  )
}

export default App
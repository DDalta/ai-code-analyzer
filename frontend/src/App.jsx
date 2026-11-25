import UploadFile from '@components/UploadFile'
import AnalysisViewer from '@components/AnalysisViewer';
import { useAnalysisJob } from './hooks/useAnalysisJob';

function App() {

  const { state, startAnalysis, resetAnalysis } = useAnalysisJob();
  const { event, fileName, language, summary, error } = state;
  
  return (
    <>
      <h1>AI CODE ANALYZER</h1>
      {
        event === "idle" && (
          <UploadFile startAnalysis={startAnalysis}/>
        )
      }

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
                {event === "job_error" && `Error: ${error}`}
              </p>
            </div>
        )}
        <AnalysisViewer content={summary} event={event}/>
        {
          event !== "idle" && (
            <button onClick={resetAnalysis}> RESET </button>
          )
        }
    </>
  )
}

export default App
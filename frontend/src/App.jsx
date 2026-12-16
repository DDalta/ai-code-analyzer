import UploadFile from '@components/UploadFile'
import AnalysisViewer from '@components/AnalysisViewer';
import { useAnalysisJob } from './hooks/useAnalysisJob';
import BottomMenu from '@components/BottomMenu';

function App() {

  const { state, startAnalysis, cancelAnalysis } = useAnalysisJob();
  const { status, fileName, language, summary, error } = state;
  
  return (
    <>
      <h1>AI CODE ANALYZER</h1>
      {
        status === "idle"
        ?
        (<UploadFile startAnalysis={startAnalysis}/>)
        :
        (
          <div className="flex flex-col w-fill">
            <p> <strong>FILE:</strong> {fileName} </p>
            <p> <strong>LANGUAGE:</strong> {language} </p>
            <p>
              { status === "start_upload" && "Uploading file to server..." }
              { status === "waiting" && "Waiting for stream..." }
              { status === "streaming" && "Receiving streamed analysis..." }
              { status === "cancel_requested" && "Cancelling..." }
              { status === "cancelled" && "Analysis cancelled!" }
              { status === "done" && "Analysis complete!" }
              { status === "error" && `Error: ${error}` }
              { status === "job_error" && `Error: ${error}` }
            </p>
            <AnalysisViewer content={summary} status={status}/>
            <BottomMenu/>
          </div>
        )
      }
    </>
  )
}

export default App
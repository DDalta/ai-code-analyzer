import UploadFile from '@components/UploadFile'
import AnalysisViewer from '@components/AnalysisViewer';
import { useAnalysisJob } from './hooks/useAnalysisJob';
import BottomMenu from '@components/BottomMenu';
import { useEffect, useState } from 'react';

function App() {

  const { state, startAnalysis, cancelAnalysis } = useAnalysisJob();
  const { status, fileName, language, summary, error } = state;

  return (
    <div className="flex flex-col w-full min-h-dvh">
      <h1>AI CODE ANALYZER</h1>
      
      {
        status === "idle"
        ?
        (<UploadFile startAnalysis={startAnalysis}/>)
        :
        (
          <div className="flex flex-col flex-1">
            <div className="flex-1">
              <h2>
                { status === "start_upload" && "Uploading file to server..." }
                { status === "waiting" && "Waiting for stream..." }
                { status === "streaming" && "Receiving streamed analysis..." }
                { status === "cancel_requested" && "Cancelling..." }
                {status === "cancelled" && "Analysis cancelled!" }
                { status === "done" && "Analysis complete!" }
                { status === "error" && `Error: ${error}` }
                { status === "job_error" && `Error: ${error}` }
              </h2>
              <AnalysisViewer content={summary} status={status}/>
            </div>
            <BottomMenu file={fileName} language={language}/>
          </div>
        )
      }
    </div>
  )
}

export default App
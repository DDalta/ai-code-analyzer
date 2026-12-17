import UploadFile from '@components/UploadFile'
import AnalysisViewer from '@components/AnalysisViewer';
import { useAnalysisJob } from './hooks/useAnalysisJob';
import BottomMenu from '@components/BottomMenu';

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
          <div className="flex flex-col flex-1 border-black">
            <div className="flex-1">
              <AnalysisViewer content={summary} status={status}/>
            </div>
            <BottomMenu status={status} file={fileName} language={language}/>
          </div>
        )
      }
    </div>
  )
}

export default App
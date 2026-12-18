import UploadFile from '@components/UploadFile'
import AnalysisViewer from '@components/AnalysisViewer';
import { useAnalysisJob } from './hooks/useAnalysisJob';
import BottomMenu from '@components/BottomMenu';

function App() {

  const { state, jobProgress, startAnalysis, cancelAnalysis, reset } = useAnalysisJob();
  const { status, summary } = state;

  return (
    <div className="flex flex-col w-full min-h-dvh">
      <h1>AI CODE ANALYZER</h1>
      
      {
        status === "idle"
        ?
        (<UploadFile startAnalysis={startAnalysis}/>)
        :
        (
          <div className="flex flex-col flex-1 w-(--code-width) mx-auto">
            <div className="flex-1 flex flex-col">
              <AnalysisViewer content={summary} status={status}/>
            </div>
            <BottomMenu state={state} jobProgress={jobProgress} cancelAnalysis={cancelAnalysis} reset={reset}/>
          </div>
        )
      }
    </div>
  )
}

export default App
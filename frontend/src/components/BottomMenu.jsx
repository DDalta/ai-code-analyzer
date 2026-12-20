import CancelIcon from "@/assets/icons/cancel-icon.svg?react";
import DownloadIcon from "@/assets/icons/download-icon.svg?react";
import ResetIcon from "@/assets/icons/reset-icon.svg?react";

import Button from "@components/common/Button";

import downloadMarkdown from "@/utils/download";

const TERMINAL = ["done", "job_cancelled", "job_error", "error"];

export default function BottomMenu({ state, jobProgress, cancelAnalysis, reset }) {

  const { status, fileName, language, summary, error } = state;

  return (
    <div className="fixed inset-x-0 bottom-0 mx-auto w-[calc(var(--code-width)*0.6)] pt-10 z-50 bg-linear-to-t to-transparent to-100% via-48% via-code-bg from-5% from-bg">
        <div className="relative mt-10 p-2 flex justify-between items-center bg-(--menu-bar-color) rounded-b-lg">
          <Button disabled={state.status !== "done"} onClick={() => downloadMarkdown(summary, fileName)}>
            <DownloadIcon/> 
          </Button>
          <div className="flex flex-col gap-1 px-5 pointer-events-none">
            <p>{fileName ? fileName : ""}</p>
            <p><strong>{language ? language.toUpperCase(): "Waiting..."}</strong></p>
          </div>
          {
            TERMINAL.includes(status) ? 
            (
              // reset
              <Button onClick={reset}>
                <ResetIcon/>
              </Button>
            ) 
            :
            (
              // cancel
              <Button onClick={cancelAnalysis}>
                <CancelIcon/>
              </Button>
            )
          }
          <span className="absolute -top-1 left-0 h-1 w-full bg-(--progress-bar-color) dark:bg-slate-400 rounded-sm transition-all duration-300 ease-out" style={{ width: `${jobProgress}%` }}></span>
        </div>
        <h3 className="my-auto py-1 text-center bg-bg">
          { status === "start_upload" && `Uploading ${fileName} to server...` }
          { status === "waiting" && "Waiting for stream..." }
          { status === "streaming" && "Receiving streamed analysis..." }
          { status === "cancelling" && "Cancelling..." }
          { status === "cancel_failed" && "Failed to cancel."}
          { status === "job_cancelled" && "Analysis cancelled!" }
          { status === "done" && "Analysis complete!" }
          { status === "error" && `Error: ${error}` }
          { status === "job_error" && `Error: ${error}` }
        </h3>
    </div>
  );
}
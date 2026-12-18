import { useEffect } from "react";

import CancelIcon from "@/assets/icons/cancel-icon.svg?react";
import DownloadIcon from "@/assets/icons/download-icon.svg?react";

const TERMINAL = ["done", "job_cancelled", "job_error", "error"];

export default function BottomMenu({ state, jobProgress, cancelAnalysis, reset }) {

  const { status, fileName, language, error } = state;

  const handleClick = () => {
    console.log("bruh");
  }

  return (
    <div className="fixed inset-x-0 bottom-0 mx-auto w-[calc(var(--code-width)*0.6)] pt-10 z-50 bg-linear-to-t to-transparent to-100% via-48% via-code-bg from-5% from-bge">
        <div className="relative mt-10 p-2 flex justify-between items-center bg-gray-800 rounded-lg pointer-events-auto">
          <button className="mx-2 p-1 aspect-square bg-slate-900 rounded-lg" onClick={handleClick}>
            <DownloadIcon/>
          </button>
          <div className="flex flex-col gap-1 px-5 pointer-events-none">
            <p>{fileName ? fileName : ""}</p>
            <p><strong>{language ? language.toUpperCase(): "Waiting..."}</strong></p>
          </div>
          {
            TERMINAL.includes(status) ? 
            (
              // reset
              <button className="mx-2 p-1 aspect-square bg-slate-900 rounded-md" onClick={reset}>
                <DownloadIcon/>
              </button>
            ) 
            :
            (
              // cancel
              <button className="mx-2 p-1 aspect-square bg-slate-900 rounded-md" onClick={cancelAnalysis}>
                <CancelIcon/>
              </button>
            )
          }
          <span className="absolute top-0 left-0 h-1 w-full bg-yellow-400 rounded-sm transition-all duration-300 ease-out" style={{ width: `${jobProgress}%` }}></span>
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
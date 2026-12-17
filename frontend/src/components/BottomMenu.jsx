import { useEffect } from "react";

import CancelIcon from "@/assets/icons/cancel-icon.svg?react";
import DownloadIcon from "@/assets/icons/download-icon.svg?react";

export default function BottomMenu({ status, file, language, error }) {
  // w-12/25
  return (
    <div className="fixed inset-x-0 bottom-0 mx-auto w-[calc(var(--code-width)*0.6)] pt-10 z-50 bg-linear-to-t to-transparent to-100% via-48% via-code-bg from-5% from-bg pointer-events-none">
        <div className="mt-10 p-1 flex justify-between items-center bg-gray-800 rounded-lg pointer-events-auto">
            <button className="mx-2 p-1 aspect-square bg-slate-900 rounded-md">
              <CancelIcon className="size-8"/>
            </button>
            <div className="flex flex-col gap-1 px-5">
              <p>{file ? file : ""}</p>
              <p><strong>{language ? language.toUpperCase(): "Waiting..."}</strong></p>
            </div>
            <button className="mx-2 p-1 aspect-square bg-slate-900 rounded-md">
              <CancelIcon className="size-8"/>
            </button>
        </div>
        <h3 className="my-auto py-1 text-center bg-bg">
          { status === "start_upload" && "Uploading file to server..." }
          { status === "waiting" && "Waiting for stream..." }
          { status === "streaming" && "Receiving streamed analysis..." }
          { status === "cancel_requested" && "Cancelling..." }
          { status === "cancelled" && "Analysis cancelled!" }
          { status === "done" && "Analysis complete!" }
          { status === "error" && `Error: ${error}` }
          { status === "job_error" && `Error: ${error}` }
        </h3>
    </div>
  );
}
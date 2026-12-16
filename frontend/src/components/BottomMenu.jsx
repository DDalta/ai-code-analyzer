import { useEffect } from "react";

import CancelIcon from "@/assets/icons/cancel-icon.svg?react";
import DownloadIcon from "@/assets/icons/download-icon.svg?react";

export default function BottomMenu({file, language}) {

  useEffect(() => {
    console.log("component mounted and rerendered!");
  });

  return (
    <div className="sticky bottom-0 z-50 bg-linear-to-t to-transparent from-65% from-bg">
        <div className="w-8/10 mx-auto mb-8 mt-10 p-2 flex justify-between items-center bg-gray-800 rounded-lg">
            <div className="flex gap-2 px-5">
              <p><strong>{language ? language.toUpperCase(): "Waiting..."}</strong></p>
              <p>|</p>
              <p>{file ? file : ""}</p>
            </div>
            <div className="flex gap-7 px-5">
              <button className="p-1 aspect-square bg-slate-900 rounded-md">
                <CancelIcon className="size-8"/>
              </button>
              <button className="p-1 aspect-square bg-slate-900 rounded-md">
                <CancelIcon className="size-8"/>
              </button>
            </div>
        </div>
    </div>
  );
}
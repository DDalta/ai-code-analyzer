import React from 'react';
import { useAnalysisJob } from '../hooks/useAnalysisJob';

const UploadFile = ({startAnalysis}) => {

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      startAnalysis(file);
    }
  }

  return (
    <>
        <h3>Upload a File</h3>
        <form>
            <input type="file" accept=".txt" onChange={handleFileUpload}></input>
        </form>
    </>
  )
}

export default UploadFile
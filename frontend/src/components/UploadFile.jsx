import React from 'react'
import { uploadFile } from '@/api/client';

const UploadFile = () => {

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadFile(file);
    }
  }

  return (
    <div>
        <h3>Upload a File</h3>
        <form>
            <input type="file" accept=".txt" onChange={handleFileUpload}></input>
        </form>
    </div>
  )
}

export default UploadFile
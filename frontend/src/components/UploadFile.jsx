import React from 'react'

const UploadFile = () => {
  return (
    <div>
        <h3>Upload a File</h3>
        <form>
            <input type="file" accept=".txt"></input>
        </form>
    </div>
  )
}

export default UploadFile
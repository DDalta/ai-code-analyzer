
const UploadFile = ({startAnalysis}) => {

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      startAnalysis(file);
    }
  }

  return (
    <>
        <h3>Upload a File!</h3>
        <form>
            <input 
              type="file"
              accept=".txt,.py,.json,.js,.jsx,.ts,.tsx,.java,.go,.rs,.c,.h,.cpp,.cs,.rb,.php,.sh,.sql,.html,.css,.yaml,.yml,.md"
              onChange={handleFileUpload}>
            </input>
        </form>
    </>
  )
}

export default UploadFile
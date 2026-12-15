
const FILE_TYPES = [
  { label: "PYTHON", style: "background-color: var(--box-red-bg) text-red-800" },
  { label: "RUST", style: "bg-blue-100 text-blue-800" },
  { label: "C/C++", style: "bg-yellow-100 text-yellow-800" },
  { label: "C#", style: "bg-green-100 text-green-800" },
  { label: "JAVA", style: "bg-red-100 text-red-800" },
  { label: "PHP", style: "bg-red-100 text-red-800" },
  { label: "MARKDOWN", style: "bg-red-100 text-red-800" },
  { label: "JAVASCRIPT", style: "bg-red-100 text-red-800" },
  { label: "TYPESCRIPT", style: "bg-red-100 text-red-800" },
  { label: "HTML/CSS", style: "bg-red-100 text-red-800" },
  { label: "YAML/YML", style: "bg-red-100 text-red-800" },
  { label: "JSON", style: "bg-red-100 text-red-800" },
  { label: "RUBY", style: "bg-red-100 text-red-800" },
  { label: "GO", style: "bg-red-100 text-red-800" },
  { label: "SQL", style: "bg-red-100 text-red-800" },
  { label: "BASH", style: "bg-red-100 text-red-800" },
]

const UploadFile = ({startAnalysis}) => {

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      startAnalysis(file);
    }
  }

  return (
    <>
        <div className="mt-5"></div>
        <h2>UPLOAD FILE</h2>
        <div className="mx-auto mt-2">
          <label className="cursor-pointer">
            <div className="w-64 aspect-square flex flex-col justify-center text-center border-2 border-dashed">
              <p>CLICK</p>
              <p>OR</p>
              <p>DRAG & DROP</p>
            </div>
            <input
              className="hidden"
              type="file"
              accept=".py,.json,.js,.jsx,.ts,.tsx,.java,.go,.rs,.c,.h,.cpp,.cs,.rb,.php,.sh,.sql,.html,.css,.yaml,.yml,.md"
              onChange={handleFileUpload}
            />
          </label>
        </div>
        {/* supported file format list */}
        <div className="mt-10">
          <h2>SUPPORTED FILES</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mt-5">
            {
              FILE_TYPES.map((type) => (
                <div key={type.label} className={`mx-auto rounded-lg border px-3 py-2 font-semibold tracking-wide`}>
                  {type.label}
                </div>
              ))
            }
          </div>
        </div>
    </>
  )
}

export default UploadFile

// TODO: refactor this to avoid repetition
const FILE_TYPES = [
  { label: "PYTHON", style: "bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-50 dark:border-red-500" },
  { label: "RUST", style: "bg-blue-50 text-blue-800 dark:bg-blue-800 dark:text-blue-50 dark:border-blue-500" },
  { label: "C/C++", style: "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-50 dark:border-yellow-500" },
  { label: "C#", style: "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-50 dark:border-green-500" },
  { label: "JAVA", style: "bg-emerald-100 text-emerald-800 dark:bg-emerald-800 dark:text-emerald-50 dark:border-emerald-500" },
  { label: "PHP", style: "bg-orange-100 text-orange-800 dark:bg-orange-800 dark:text-orange-50 dark:border-orange-500" },
  { label: "MARKDOWN", style: "bg-purple-100 text-purple-800 dark:bg-purple-800 dark:text-purple-50 dark:border-purple-500" },
  { label: "JAVASCRIPT", style: "bg-pink-100 text-pink-800 dark:bg-pink-800 dark:text-pink-50 dark:border-pink-500" },
  { label: "TYPESCRIPT", style: "bg-lime-100 text-lime-800 dark:bg-lime-800 dark:text-lime-50 dark:border-lime-500" },
  { label: "HTML/CSS", style: "bg-cyan-100 text-cyan-800 dark:bg-cyan-800 dark:text-cyan-50 dark:border-cyan-500" },
  { label: "YAML/YML", style: "bg-teal-100 text-teal-800 dark:bg-teal-800 dark:text-teal-50 dark:border-teal-500" },
  { label: "JSON", style: "bg-violet-100 text-violet-800 dark:bg-violet-800 dark:text-violet-50 dark:border-violet-500" },
  { label: "RUBY", style: "bg-rose-100 text-rose-800 dark:bg-rose-800 dark:text-rose-50 dark:border-rose-500" },
  { label: "GO", style: "bg-amber-100 text-amber-800 dark:bg-amber-800 dark:text-amber-50 dark:border-amber-500" },
  { label: "SQL", style: "bg-sky-100 text-sky-800 dark:bg-sky-800 dark:text-sky-50 dark:border-sky-500" },
  { label: "BASH", style: "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-800 dark:text-fuchsia-50 dark:border-fuchsia-500" },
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
                <div key={type.label} className={`mx-auto rounded-lg border px-3 py-2 font-semibold tracking-wide ${type.style}`}>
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
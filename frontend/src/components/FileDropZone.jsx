import { useRef, useState } from "react"

const ACCEPTED_EXTENSIONS = [
  ".py", ".json", ".js", ".jsx", ".ts", ".tsx", ".java", ".go", ".rs",
  ".c", ".h", ".cpp", ".cs", ".rb", ".php", ".sh", ".sql", ".html",
  ".css", ".yaml", ".yml", ".md",
];
const ACCEPTED_ATTR = ACCEPTED_EXTENSIONS.join(",");

const isSupportedFile = (file) => {
   const fileName = file.name.toLowerCase();
   const ext = fileName.slice(fileName.lastIndexOf(".")); // get index of last period, then slice name at the index

   // if ext exists, check if ext is included in extensions
   return ext ? ACCEPTED_EXTENSIONS.includes(ext) : false; 
}

export default function FileDropZone({ fileSubmit }) {

   const [isDragging, setIsDragging] = useState(false);
   // track entry depth with a counter (incements on every enter and decrements on every leave)
   // counter remains above 0 when inside the drop zone 
   const dragDepth = useRef(0);

   const handleFiles = (files) => {
      const file = files?.[0];
      if (!file) return;

      if (!isSupportedFile(file)) return;

      fileSubmit(file);
   };

   const handleDragEnter = (e) => {
      dragDepth.current += 1
      setIsDragging(true);
   };
   const handleDragLeave = (e) => {
      dragDepth.current -= 1;
      if (dragDepth.current === 0) setIsDragging(false);
   };

   const handleDragOver = (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy"; // + copy next to mouse
   };

   const handleDrop = (e) => {
      e.preventDefault();
      dragDepth.current = 0;
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
   };

   const handleOnChange = (e) => {
      handleFiles(e.target.files);
      e.target.value = "";
   };

   return (
      <div className="mx-auto mt-2">
         <label className="cursor-pointer">
            <div 
               className={`w-64 aspect-square flex flex-col justify-center text-center border-2 border-dashed ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-400"}`}
               onDragEnter={handleDragEnter}
               onDragLeave={handleDragLeave}
               onDragOver={handleDragOver}
               onDrop={handleDrop}
            >
               <p>CLICK</p>
               <p>OR</p>
               <p>DRAG &amp; DROP</p>
            </div>
            <input
               className="hidden"
               type="file"
               accept={ACCEPTED_ATTR}
               onChange={handleOnChange}
            />
         </label>
      </div>
   );
}
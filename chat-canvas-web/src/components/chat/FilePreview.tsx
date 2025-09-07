import { useState } from "react";
import { Paperclip } from "lucide-react";

export default function FilePreview() {
  const [files, setFiles] = useState([]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files).map((file) => ({
      name: file.name,
      type: file.type,
      url: URL.createObjectURL(file),
    }));

    setFiles((prev) => [...prev, ...selectedFiles]);
  };

  return (
    <div className="p-4">
      <input type="file" multiple onChange={handleFileChange} />

      <div className="mt-4 space-y-3">
        {files.map((file, index) => (
          <div
            key={index}
            className="flex items-center space-x-3 p-2 bg-gray-800 rounded-lg text-white"
          >
            <Paperclip size={18} />
            <div className="flex flex-col">
              {/* file name */}
              <span className="font-medium">{file.name}</span>
              {/* show preview if image */}
              {file.type.startsWith("image/") ? (
                <img
                  src={file.url}
                  alt={file.name}
                  className="w-24 h-24 object-cover rounded mt-1"
                />
              ) : (
                <span className="text-sm text-gray-400">Preview not available</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


import { useState } from "react";
function App() {
  const [username, setUsername] = useState("");
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  async function handleUpload() {
    if (!username || !file) {
      setMessage("Enter username and select a file");
      return;
    }
    try {
      setFileUrl("");
      setMessage("Uploading...");
      const response = await fetch("http://localhost:5000/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          fileName: file.name,
          fileType: file.type,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message);
      }

      // Step 2: Upload file directly to S3
      const uploadResponse = await fetch(data.url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
        body: file,
      });
      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.log("S3 ERROR:", errorText);
        throw new Error("S3 upload failed");
      }
      const permanentUrl =
        `https://pracakashbucket12.s3.ap-south-1.amazonaws.com/${data.key
          .split("/")
          .map(encodeURIComponent)
          .join("/")}`;

      setFileUrl(permanentUrl);
      setMessage("File uploaded successfully!");

      setFile(null);

    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>AWS S3 File Upload</h1>

      <input
        type="text"
        placeholder="Enter username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />

      <br /><br />

      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
      />

      <br /><br />

      <button onClick={handleUpload}>
        Upload File
      </button>

      <h3>{message}</h3>

      {fileUrl && (
        <div style={{ marginTop: "20px" }}>
          <h3>Uploaded File URL:</h3>

          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            style={{ wordBreak: "break-all" }}
          >
            {fileUrl}
          </a>

          <br /><br />

          <button onClick={() => navigator.clipboard.writeText(fileUrl)}>
            Copy URL
          </button>
        </div>
      )}
    </div>
  );
}

export default App;

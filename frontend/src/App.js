import React, { useState } from "react";
import UploadForm from "./components/UploadForm";
import RevealPlayer from "./components/RevealPlayer";

function App() {
  const [data, setData] = useState(null);

  return (
    <div>
      {!data ? (
        <UploadForm onComplete={setData} />
      ) : (
        <RevealPlayer slidesHtml={data.slidesHtml} transcript={data.transcript} />
      )}
    </div>
  );
}

export default App;
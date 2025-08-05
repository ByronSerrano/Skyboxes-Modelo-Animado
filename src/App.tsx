import SkyboxViewer from "./components/SkyboxViewer";
import "./App.css";

function App() {
  return (
    <div style={{ margin: 0, padding: 0, overflow: "hidden" }}>
      <SkyboxViewer
        skyboxPath="/space/"
        modelPath="/models/source/model.gltf"
      />
    </div>
  );
}

export default App;

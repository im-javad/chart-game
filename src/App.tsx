import ChartRenderer from "./components/ChartRenderer";

const App: React.FC = () => {
  return (
    <div style={{ margin: 20 }}>
      <h1>D3 Chart Viewer</h1>
      <ChartRenderer />
    </div>
  );
};

export default App;

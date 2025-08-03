import { useEffect, useState } from "react";
import { isMultiSeriesChart } from "../utils/chart.util";
import LineChart from "./LineChart";

type Chart = {
  title: string;
  data: any[];
};
type FilterType = "single" | "multi";

const ChartRenderer: React.FC = () => {
  const [charts, setCharts] = useState<Chart[]>([]);
  const [filter, setFilter] = useState<FilterType>("single");

  useEffect(() => {
    fetch("/data.json")
      .then((res) => res.json())
      .then(setCharts)
      .catch(console.error);
  }, []);

  const filteredCharts = charts.filter((chart) => {
    const isMulti = isMultiSeriesChart(chart.data);
    return filter === "multi" ? isMulti : !isMulti;
  });

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          display: "flex",
          gap: 10,
          justifyContent: "center",
          marginBottom: 20,
        }}
      >
        <button
          onClick={() => setFilter("single")}
          style={{
            padding: "8px 16px",
            backgroundColor: filter === "single" ? "aqua" : "#e0e0e0",
            color: "#000",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Single
        </button>
        <button
          onClick={() => setFilter("multi")}
          style={{
            padding: "8px 16px",
            backgroundColor: filter === "multi" ? "#dc3545" : "#e0e0e0",
            color: filter === "multi" ? "#fff" : "#000",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Multi
        </button>
      </div>

      {filteredCharts.map((chart, index) => (
        <div
          key={index}
          style={{
            maxWidth: 900,
            margin: "40px auto",
            textAlign: "center",
            padding: "16px",
            background: "#fff",
            borderRadius: 8,
            boxShadow: "0 2px 20px 2px black",
          }}
        >
          <h2 style={{ fontSize: "20px", marginBottom: 12 }}>{chart.title}</h2>
          <LineChart data={chart.data} />
        </div>
      ))}
    </div>
  );
};

export default ChartRenderer;

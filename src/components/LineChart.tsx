import React, { useRef, useEffect } from "react";
import * as d3 from "d3";

type SinglePoint = [number, number | null];
type MultiPoint = [number, (number | null)[]];
type Props = {
  data: SinglePoint[] | MultiPoint[];
};

const LineChart: React.FC<Props> = ({ data }) => {
  const ref = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!ref.current || !data.length) return;

    const svg = d3.select(ref.current);
    svg.selectAll("*").remove();

    const width = 900;
    const height = 500;
    const margin = { top: 20, right: 20, bottom: 30, left: 50 };

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const g = svg
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const isMulti = Array.isArray(data[0][1]);

    const timestamps = data.map((d: any) => d[0]);

    const flatValues = isMulti
      ? (data as MultiPoint[]).flatMap((d) => d[1].filter((v) => v !== null))
      : (data as SinglePoint[]).map((d) => d[1]).filter((v) => v !== null);

    const x = d3
      .scaleLinear()
      .domain(d3.extent(timestamps) as [number, number])
      .range([0, innerWidth]);

    const y = d3
      .scaleLinear()
      .domain([d3.min(flatValues) ?? 0, d3.max(flatValues) ?? 1])
      .range([innerHeight, 0]);

    const xAxis = g
      .append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x));
    const yAxis = g.append("g").call(d3.axisLeft(y));

    const clip = svg
      .append("defs")
      .append("clipPath")
      .attr("id", "clip")
      .append("rect")
      .attr("width", innerWidth)
      .attr("height", innerHeight);

    const chartBody = g.append("g").attr("clip-path", "url(#clip)");

    const line = d3
      .line<[number, number]>()
      .x((d) => x(d[0]))
      .y((d) => y(d[1]));

    if (isMulti) {
      const colors = ["#123891", "#08611c", "#b52006"];
      for (let i = 0; i < 3; i++) {
        const series = (data as MultiPoint[])
          .map(([t, values]) => (values[i] != null ? [t, values[i]] : null))
          .filter(Boolean) as [number, number][];

        chartBody
          .append("path")
          .datum(series)
          .attr("fill", "none")
          .attr("stroke", colors[i])
          .attr("stroke-width", 1.5)
          .attr("d", line)
          .attr("class", `line-${i}`);
      }
    } else {
      const series = (data as SinglePoint[]).filter((d) => d[1] !== null) as [
        number,
        number
      ][];

      chartBody
        .append("path")
        .datum(series)
        .attr("fill", "none")
        .attr("stroke", "steelblue")
        .attr("stroke-width", 1.5)
        .attr("d", line)
        .attr("class", "line-single");
    }

    const zoomed = (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
      const newX = event.transform.rescaleX(x);
      xAxis.call(d3.axisBottom(newX));

      if (isMulti) {
        for (let i = 0; i < 3; i++) {
          const series = (data as MultiPoint[])
            .map(([t, values]) => (values[i] != null ? [t, values[i]] : null))
            .filter(Boolean) as [number, number][];

          chartBody.select<SVGPathElement>(`.line-${i}`).attr(
            "d",
            d3
              .line<[number, number]>()
              .x((d) => newX(d[0]))
              .y((d) => y(d[1]))(series)!
          );
        }
      } else {
        const series = (data as SinglePoint[]).filter((d) => d[1] !== null) as [
          number,
          number
        ][];
        chartBody.select<SVGPathElement>(".line-single").attr(
          "d",
          d3
            .line<[number, number]>()
            .x((d) => newX(d[0]))
            .y((d) => y(d[1]))(series)!
        );
      }
    };

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 100])
      .translateExtent([
        [0, 0],
        [width, height],
      ])
      .extent([
        [0, 0],
        [width, height],
      ])
      .on("zoom", zoomed);

    svg.call(zoom);
  }, [data]);

  return (
    <div>
      <svg ref={ref}></svg>
      <strong style={{ fontSize: "22px" }}>
        • Use zoom and drag to explore the chart •
      </strong>
    </div>
  );
};

export default LineChart;

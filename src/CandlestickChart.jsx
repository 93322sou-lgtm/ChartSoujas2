import { useEffect, useRef } from "react";
import { createChart, CandlestickSeries } from "lightweight-charts";

export default function CandlestickChart() {

  const containerRef = useRef(null);

  const chartRef = useRef(null);
  const seriesRef = useRef(null);

  const hLinesRef = useRef([]);
  const vMarkersRef = useRef([]);

  useEffect(() => {

    const container = containerRef.current;

    const chart = createChart(container, {
      layout: {
        textColor: "white",
        background: { type: "solid", color: "black" },
      },

      grid: {
        vertLines: { color: "#222" },
        horzLines: { color: "#222" },
      },

      rightPriceScale: {
        visible: true,
        borderColor: "#444",
      },

      timeScale: {
        visible: true,
        timeVisible: true,
        secondsVisible: false,
        rightBarStaysOnScroll: true,
        fixLeftEdge: true,
        fixRightEdge: true,
        minBarSpacing: 8,
      },

      crosshair: {
        mode: 1,
      },
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#26a69a",
      downColor: "#ef5350",
      wickUpColor: "#26a69a",
      wickDownColor: "#ef5350",
      borderVisible: false,
    });

    chartRef.current = chart;
    seriesRef.current = series;

    // ---------- resize
    const resize = () => {
      chart.applyOptions({
        width: container.clientWidth,
        height: container.clientHeight,
      });
    };

    resize();
    window.addEventListener("resize", resize);

    // ---------- load data
    loadData();

    // ---------- expose helpers AFTER chart exists

    window.resetScale = () => {
      chartRef.current.timeScale().resetTimeScale();
    };

    window.addH = (price, color = "yellow") => {
      const line = seriesRef.current.createPriceLine({
        price,
        color,
        lineWidth: 1,
        lineStyle: 2,
        axisLabelVisible: true,
      });

      hLinesRef.current.push(line);
    };

    window.clrH = () => {
      for (const l of hLinesRef.current) {
        seriesRef.current.removePriceLine(l);
      }
      hLinesRef.current = [];
    };

    window.addV = (unixTime, color = "white") => {

      const m = {
        time: unixTime,
        position: "inBar",
        color,
        shape: "circle",
        size: 1,
      };

      vMarkersRef.current = [...vMarkersRef.current, m];
      seriesRef.current.setMarkers(vMarkersRef.current);
    };

    window.clrV = () => {
      vMarkersRef.current = [];
      seriesRef.current.setMarkers([]);
    };

    return () => {
      window.removeEventListener("resize", resize);
      chart.remove();
    };

  }, []);


  async function loadData() {

    const r = await fetch("/candles.json");
    const j = await r.json();

    const data = (j.result || [])
      .filter(c =>
        c.time != null &&
        c.open != null &&
        c.high != null &&
        c.low != null &&
        c.close != null
      )
      .map(c => ({
        time: Number(c.time),   // seconds
        open: Number(c.open),
        high: Number(c.high),
        low: Number(c.low),
        close: Number(c.close),
      }))
      .sort((a, b) => a.time - b.time);

    seriesRef.current.setData(data);
    chartRef.current.timeScale().fitContent();
  }


  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        inset: 0,          // top:0, right:0, bottom:0, left:0
        overflow: "hidden"
      }}
    />
  );
}

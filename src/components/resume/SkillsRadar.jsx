import { useEffect, useRef } from 'react';
import { Chart, Filler, Legend, LineElement, PointElement, RadialLinearScale, RadarController, Tooltip } from 'chart.js';
import { skills } from '../../data/skills.js';

Chart.register(RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const LABELS = ['Azure', 'Defender', ['Incident','response'], 'Python', 'AWS', 'Systems', 'Networks', 'SQL'];
const DATA = skills.map((skill) => skill.value);
const accessibleSummary = skills.map((skill) => `${skill.label}: ${skill.value}%`).join(', ');

export default function SkillsRadar({dark, motion}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return undefined;

    const css = window.getComputedStyle(canvasRef.current);
    const cyan = css.getPropertyValue('--highlight').trim();
    const border = css.getPropertyValue('--grid').trim();
    const text = '#ffffff';
    const muted = '#afbfcc';

    const frame = canvasRef.current.parentElement;
    const chart = new Chart(canvasRef.current, {
      plugins: [{
        id: 'alignSweep',
        afterLayout(c) {
          const r = c.scales.r;
          if (!r) return;
          frame.style.setProperty('--sweep-x', r.xCenter + 'px');
          frame.style.setProperty('--sweep-y', r.yCenter + 'px');
          frame.style.setProperty('--sweep-size', (r.drawingArea * 1.84) + 'px');
        }
      }],
      type: 'radar',
      data: {
        labels: LABELS,
        datasets: [
          {
            label: 'Technical Skills',
            data: DATA,
            fill: true,
            backgroundColor: ({chart}) => {
              const radius = chart.scales?.r?.drawingArea;
              if (!radius) return 'rgba(43,196,179,.2)';
              const { xCenter: x, yCenter: y } = chart.scales.r;
              const fill = chart.ctx.createRadialGradient(x, y, 0, x, y, radius);
              fill.addColorStop(0, dark ? '#7367fc12' : '#cbff642e');
              fill.addColorStop(.58, dark ? '#30f6db27' : '#37ea824a');
              fill.addColorStop(1, dark ? '#56ffbc7a' : '#00c67b85');
              return fill;
            },
            borderColor: cyan,
            borderWidth: 2,
            pointBackgroundColor: dark ? '#e5fff8' : cyan,
            pointBorderColor: dark ? '#45ffbd' : '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: cyan,
            pointRadius: 5,
            pointHoverRadius: 7,
          },
        ],
      },
      options: {
        responsive: true,
        animation: motion ? {duration: 800} : false,
        maintainAspectRatio: false,
        scales: {
          r: {
            angleLines: { color: border },
            grid: { color: border },
            pointLabels: {
              color: cyan,
              font: { family: "'Rajdhani', 'Segoe UI', sans-serif", size: 14, weight: '700' },
            },
            ticks: { stepSize: 20, display: false, backdropColor: 'transparent', color: muted, font: { size: 12 } },
            suggestedMin: 0,
            suggestedMax: 100,
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            titleColor: text,
            bodyColor: text,
            borderColor: cyan,
            borderWidth: 1,
            backgroundColor: 'rgba(2, 10, 28, 0.92)',
          },
        },
      },
    });

    return () => chart.destroy();
  }, [dark,motion]);

  return (
    <canvas
      id="skillsRadar"
      ref={canvasRef}
      width="400"
      height="400"
      role="img"
      aria-label={`Technical skills radar chart. ${accessibleSummary}`}
    >
      {accessibleSummary}
    </canvas>
  );
}

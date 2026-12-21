// The dark horizon is behind the portrait, so it never takes space from the card.
import { useId } from 'react';

const towers = [
  [-5,75,22],[17,54,12],[30,80,14],[45,36,13],[59,60,12],[73,89,21],
  [91,64,12],[107,81,15],[123,92,21],[144,65,16],[161,57,15],[178,89,11],
  [189,73,21],[212,47,15],[228,74,13],[244,57,16],[261,84,15],[275,62,28],
];

export default function ProfileSkyline({day}) {
  const id = useId().replaceAll(':','');
  const fill = name => 'url(#'+id+name+')';
  return <svg className="profile-city" viewBox="0 0 300 142" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={id+'sky'} x2="0" y2="1">
        <stop stopColor={day ? '#047867' : '#121242'} stopOpacity=".28"/>
        <stop offset=".45" stopColor={day ? '#15ee99' : '#7d3dde'} stopOpacity=".65"/>
        <stop offset=".73" stopColor={day ? '#e5ff69' : '#fa86df'} stopOpacity=".9"/>
        <stop offset="1" stopColor={day ? '#94fff1' : '#29efff'} stopOpacity=".4"/>
      </linearGradient>
      <linearGradient id={id+'cloud'}>
        <stop stopColor={day ? '#18ffc8' : '#21dfff'}/><stop offset=".56" stopColor={day ? '#99ffce' : '#a0f2fe'} stopOpacity=".15"/>
        <stop offset="1" stopColor={day ? '#eeff74' : '#ff9dce'}/>
      </linearGradient>
      <pattern id={id+'windows'} width="8" height="13" patternUnits="userSpaceOnUse">
        <path stroke={day ? '#a9fff3' : '#a6faff'} strokeWidth="1" d="M1 1h2m2 4h2M1 9h2"/>
        <path stroke={day ? '#c7ff73' : '#fb8eea'} d="M1 5h2m2 4h2m0-8h2"/>
      </pattern>
    </defs>
    <path fill={fill('sky')} d="M0 0h300v142H0z"/>
    <path fill={fill('cloud')} opacity=".59" d="M0 12L190 94 300 20v110H0z"/>
    {Array.from({length:50},(_,i)=><circle key={i} cx={(i*97+7)%300} cy={5+((i*i*3+17)%74)} r={i%7 === 0 ? .85 : .48} fill="#e9ffff"/>)}
    <g fill={day ? '#128569' : '#2d235c'} opacity=".7">
      {towers.map(([x,y,w])=><rect key={x} x={x} y={y} width={w} height={142-y}/>)}
    </g>
    <path fill={day ? '#044645' : '#0c1739'} d="M0 96h17V77h7V62h10v50h7V47l15-7v75h19V76h16v34h16V80h25v21h53V72h19v34h12V62h15v42h8V52h5V27h7v22h6v62h9V86h13v11h5V62h12v44h5v36H0z"/>
    <path fill={fill('windows')} opacity=".7" d="M1 97h15v28H1zM25 64h7v45h-7zM43 49h11v52H43zM76 79h14v40H76zM217 65h12v48h-12zM242 55h13v57h-13zM285 64h10v47h-10z"/>
    <path stroke={day ? '#78ffbe' : '#76faff'} fill="none" opacity=".88" d="M0 96h17V78m15-16h-8v28M41 84V47l15-7v14M91 76H75v13m141-7V62h15v25m8-10V52h5V27h7m33 55V62h12"/>
    <path stroke={day ? '#f3ff8d' : '#ff8ff4'} fill="none" d="M50 43V21m5 20v36m146 16V64m46-36V12m8 45v30"/>
    <g className="tower-lights" fill="white">
      <circle cx="50" cy="21" r="1.4"/><circle cx="247" cy="12" r="1.35"/><circle cx="201" cy="64" r="1.1"/>
    </g>
    <path fill={day ? '#043839' : '#061330'} d="M0 120h9v-7h19v7h14v-16h18V89h9v20h14v13h4v-8h26v-10h55v10h40v-7h14v8h4V96h16v17h11v-7h25v8h15v-11h7v40H0z"/>
  </svg>;
}

// Keep the centre of the photograph and the reading columns clear.
// The same decorations work without a GPU context. No frame callback or
// pointer listener is needed for the highlights.
const petals = [
  [21,17,15],[32,60,11],[14,50,9],[45,75,21],[28,85,14],[92,14,12],[41,12,9],[5,74,12],
  [56,56,11],[96,88,18],[37,39,19],[62,12,14],[23,68,7],[81,82,10],[51,25,14],[15,95,14],
];
const glints = [
  [3,18,27],[97,51,22],[6,69,15],[91,91,29],[33,7,16],[67,59,18],
  [86,15,24],[13,89,20],[95,30,12],[40,94,14],[22,61,22],[76,7,17],
];

export default function LightField({home,quality}) {
  const points = home ? petals : glints;
  return <div className={home ? 'petals' : 'sky-glints'} aria-hidden="true">
    {points.slice(0,quality === 'light' ? 7 : points.length).map(([x,y,size],i)=>
      <i key={i} style={{
        left:x+'%',top:y+'%',width:size+'px',
        '--delay':(-i*3.14-1)+'s',
        '--turn':(i*51-60)+'deg',
        '--speed': (home ? 9+i%8 : 3+i%5)+'s',
      }} />
    )}
  </div>;
}

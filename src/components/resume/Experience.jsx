import { asset } from '../../utils/asset.js';
import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { experience } from '../../data/experience.js';
import { useScrollReveal } from '../../hooks/useScrollReveal.js';
import { CompanyMark } from '../common/Brand.jsx';

const employers = Array.from(new Set(experience.map(job => job.company)));
const logos = {
  'Amazon Web Services (AWS)': 'aws',
  'COLES Group': 'coles',
};

function Role({ job, motion }) {
  const [ref, entered] = useScrollReveal(motion);
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const compact = job.highlights.length > 3;
  const remaining = job.highlights.length - 2;
  return (
    <div ref={ref} className={'position'+(entered?' illuminated':'')}>
      <div className="role-heading">
        <h4>{job.role}</h4>
        <p>{job.period}</p>
      </div>
      <ul id={listId} className={compact && !expanded ? 'preview-list' : ''}>
        {job.highlights.map(item => <li key={item}>{item}</li>)}
      </ul>
      {compact && (
        <button className="more-role" aria-expanded={expanded} aria-controls={listId}
          onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show less' : 'Show ' + remaining + ' more responsibilities'}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export default function Experience({ motion }) {
  return employers.map(company => {
    const jobs = experience.filter(job => job.company === company);
    const head = jobs[0];
    const logo = logos[company];
    return (
      <article className="employer" key={company}>
        <div className="company">
          <div className={'company-mark ' + (logo || 'microsoft')} aria-hidden="true">
            {logo ? <img src={asset('assets/companies/' + logo + '.png')}
              alt="" width="44" height="44" /> : <CompanyMark />}
          </div>
          <div>
            <h3>{company === 'COLES Group' ? 'Coles Group' : company}</h3>
            <div className="job-meta">{[head.employment, head.location, head.workMode].filter(Boolean).join(' · ')}</div>
          </div>
        </div>
        {jobs.map(job => <Role key={job.period} job={job} motion={motion} />)}
      </article>
    );
  });
}

import { asset } from '../../utils/asset.js';
import { Link } from 'react-router-dom';
export function Brand() {
  return <Link to="/" className="jade-logo" aria-label="Jade Chen home"><span aria-hidden="true" className="brand-spark"/>JADE</Link>;
}
export function CompanyMark() {
  return <span className="ms-logo" aria-hidden="true"><i/><i/><i/><i/></span>;
}
export const cv = asset('Jade-Chen-CV.pdf');

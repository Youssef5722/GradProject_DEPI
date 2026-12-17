import BaseTemplate from '../sections/BaseTemplate.jsx';

export default function Editorial({ portfolio = {} }) {
  return <BaseTemplate portfolio={portfolio} templateId="editorial" badgeLabel="Selected Works" />;
}

import BaseTemplate from '../sections/BaseTemplate.jsx';

export default function DarkTerminal({ portfolio = {} }) {
  return (
    <BaseTemplate
      portfolio={portfolio}
      templateId="dark-terminal"
      badgeLabel="portfolio.exe"
      terminalChrome
    />
  );
}

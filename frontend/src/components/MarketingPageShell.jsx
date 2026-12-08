import PublicFooter from './PublicFooter';
import PublicNavbar from './PublicNavbar';

const MarketingPageShell = ({ children }) => (
  <div
    id="marketing-scroll"
    className="h-full overflow-y-auto scroll-smooth bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100"
  >
    <PublicNavbar />
    <main>{children}</main>
    <PublicFooter />
  </div>
);

export default MarketingPageShell;

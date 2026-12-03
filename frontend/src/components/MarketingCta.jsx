import { Link, useNavigate } from 'react-router-dom';
import { LuArrowRight, LuArrowUpRight } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';

export const useOpenChat = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return () => {
    if (isAuthenticated) {
      navigate('/chat');
      return;
    }
    navigate('/signin', { state: { from: '/chat' } });
  };
};

export const PrimaryButton = ({ children, onClick, to }) => {
  const className =
    'inline-flex items-center justify-center gap-1.5 rounded-full bg-neutral-950 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200';

  if (to) {
    return (
      <Link to={to} rel="follow" className={className}>
        {children}
        <LuArrowUpRight className="h-4 w-4" aria-hidden />
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {children}
      <LuArrowUpRight className="h-4 w-4" aria-hidden />
    </button>
  );
};

export const SecondaryButton = ({ children, to }) => (
  <Link
    to={to}
    rel="follow"
    className="inline-flex items-center justify-center rounded-full border border-neutral-300 px-6 py-3 text-base font-medium text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-100 dark:border-neutral-700 dark:text-white dark:hover:border-white dark:hover:bg-neutral-900"
  >
    {children}
  </Link>
);

export const PageHero = ({ eyebrow, title, description, children }) => (
  <section className="relative px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-20 lg:pt-28">
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute left-1/2 top-0 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(5,150,105,0.12),transparent)] dark:bg-[radial-gradient(closest-side,rgba(52,211,153,0.09),transparent)]" />
    </div>
    <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
      {eyebrow && <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{eyebrow}</p>}
      <h1 className="mt-3 text-4xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]">
        {title}
      </h1>
      {description && (
        <p className="mt-6 max-w-2xl text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">{description}</p>
      )}
      {children && <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">{children}</div>}
    </div>
  </section>
);

export const MarketingSection = ({ eyebrow, title, description, children, className = '' }) => (
  <section className={`border-t border-neutral-400/50 px-4 py-20 dark:border-neutral-800 sm:px-6 lg:px-8 lg:py-28 ${className}`}>
    <div className="mx-auto max-w-7xl">
      {(eyebrow || title || description) && (
        <div className="max-w-3xl">
          {eyebrow && <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{eyebrow}</p>}
          {title && (
            <h2 className="mt-3 text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-5 text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">{description}</p>
          )}
        </div>
      )}
      {children}
    </div>
  </section>
);

export const ClosingCta = ({ title = 'Start your final year project today.', copy = 'Bring a topic idea, a supervisor comment or a blank page. FinalYearNG will help you move forward.' }) => {
  const openChat = useOpenChat();
  const { isAuthenticated } = useAuth();

  return (
    <section className="border-t border-neutral-400/50 px-4 py-24 dark:border-neutral-800 sm:px-6 lg:px-8 lg:py-32">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-3xl font-medium tracking-tight text-neutral-950 dark:text-white sm:text-5xl">{title}</h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-neutral-600 dark:text-neutral-300 sm:text-lg">{copy}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PrimaryButton onClick={openChat}>Try FinalYearNG</PrimaryButton>
          {!isAuthenticated && <SecondaryButton to="/signup">Sign up</SecondaryButton>}
        </div>
      </div>
    </section>
  );
};

export const TextLink = ({ to, children }) => (
  <Link
    to={to}
    rel="follow"
    className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 transition-colors hover:text-neutral-600 dark:text-white dark:hover:text-neutral-300"
  >
    {children}
    <LuArrowRight className="h-4 w-4" aria-hidden />
  </Link>
);

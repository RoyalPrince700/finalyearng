import { Navigate, useSearchParams } from 'react-router-dom';
import { departmentQueryTarget } from '../constants/generatedTopicPages';
import BrowseTopics from '../pages/BrowseTopics';
import { DepartmentIndex } from '../pages/DepartmentTopics';

const useDeptRedirect = () => {
  const [params] = useSearchParams();
  return departmentQueryTarget(params.get('dept'));
};

/** Lazy: /project-topics with optional ?dept= redirect. */
export const ProjectTopicsIndexRoute = () => {
  const target = useDeptRedirect();
  if (target) return <Navigate to={target} replace />;
  return <DepartmentIndex />;
};

/** Lazy: /final-year-project-topics with optional ?dept= redirect. */
export const BrowseTopicsIndexRoute = () => {
  const target = useDeptRedirect();
  if (target) return <Navigate to={target} replace />;
  return <BrowseTopics />;
};

export default BrowseTopicsIndexRoute;

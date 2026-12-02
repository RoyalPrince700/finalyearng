import { Navigate, useParams } from 'react-router-dom';
import GuideView from '../components/GuideView';
import { SIMPLE_GUIDES, USE_CASE_PAGES } from '../constants/guidePages';

export const HowItWorks = () => <GuideView page={SIMPLE_GUIDES['how-it-works']} />;

export const AcademicIntegrity = () => <GuideView page={SIMPLE_GUIDES['academic-integrity']} />;

const UseCases = () => {
  const { slug } = useParams();
  const page = USE_CASE_PAGES[slug];
  if (!page) return <Navigate to="/use-cases/chapter-1" replace />;
  return <GuideView page={page} />;
};

export default UseCases;

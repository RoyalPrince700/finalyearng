import { useParams } from 'react-router-dom';
import { getTopicByPath } from '../constants/projectTopics';
import DepartmentTopics from '../pages/DepartmentTopics';
import TopicDetail from '../pages/TopicDetail';

/** Lazy route module — keeps projectTopics out of the homepage graph. */
const TopicOrDepartment = () => {
  const { slug } = useParams();
  if (getTopicByPath(slug)) return <TopicDetail />;
  return <DepartmentTopics />;
};

export default TopicOrDepartment;

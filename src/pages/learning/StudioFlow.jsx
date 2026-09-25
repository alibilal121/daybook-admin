import { Navigate, useParams } from 'react-router-dom';

export default function StudioFlow() {
  const { courseId } = useParams();
  return <Navigate to={courseId ? `/learning/studio?course=${courseId}` : '/learning/studio'} replace />;
}

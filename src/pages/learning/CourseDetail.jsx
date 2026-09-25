import { Navigate, useParams } from 'react-router-dom';

export default function CourseDetail() {
  const { courseId } = useParams();
  return <Navigate to={`/learning/studio?course=${courseId}`} replace />;
}

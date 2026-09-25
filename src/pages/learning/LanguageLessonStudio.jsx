import { Navigate, useParams } from 'react-router-dom';

export default function LanguageLessonStudio() {
  const { lessonId } = useParams();
  return <Navigate to={`/learning/studio?lesson=${lessonId}`} replace />;
}

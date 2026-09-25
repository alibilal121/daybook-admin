import { Navigate, useParams } from 'react-router-dom';

export default function UnitDetail() {
  const { unitId } = useParams();
  return <Navigate to={`/learning/studio?unit=${unitId}`} replace />;
}

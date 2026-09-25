import { Navigate } from 'react-router-dom';

// Phase G1 — retired. The Studio is now the content workspace.
// Old URL kept as a redirect so bookmarks still work.
export default function CoursesList() {
  return <Navigate to="/learning/studio" replace />;
}

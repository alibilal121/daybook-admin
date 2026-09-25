import { Navigate } from 'react-router-dom';

// Guidebooks are now edited inside the Studio — from any unit's Guidebook section.
export default function Guidebooks() {
  return <Navigate to="/learning/studio" replace />;
}

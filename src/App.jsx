import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import TwoFAChallenge from './components/TwoFAChallenge';
const Login = lazy(() => import('./pages/Login'));
const DocsOverview = lazy(() => import('./pages/docs/Overview'));
const DocsApiReference = lazy(() => import('./pages/docs/ApiReference'));
const DocsBlockTypes = lazy(() => import('./pages/docs/BlockTypes'));
const DocsRoutes = lazy(() => import('./pages/docs/Routes'));
const DocsDatabase = lazy(() => import('./pages/docs/Database'));
const DocsFeatures = lazy(() => import('./pages/docs/Features'));
const DocsChangelog = lazy(() => import('./pages/docs/Changelog'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Users = lazy(() => import('./pages/Users'));
const MyContent = lazy(() => import('./pages/MyContent'));
const UserDetail = lazy(() => import('./pages/UserDetail'));
const Settings = lazy(() => import('./pages/Settings'));
const ActivityLog = lazy(() => import('./pages/ActivityLog'));
const AdminActivity = lazy(() => import('./pages/AdminActivity'));
const SystemHealth = lazy(() => import('./pages/SystemHealth'));
const AgentOffice = lazy(() => import('./pages/agents/AgentHub'));
import Layout from './components/Layout';

const LearningManager = lazy(() => import('./pages/learning/LearningManager'));
const CoursesList = lazy(() => import('./pages/learning/CoursesList'));
const CourseDetail = lazy(() => import('./pages/learning/CourseDetail'));
const CourseImport = lazy(() => import('./pages/learning/CourseImport'));
const CoursePreview = lazy(() => import('./pages/learning/CoursePreview'));
const UnitDetail = lazy(() => import('./pages/learning/UnitDetail'));
const LessonDetail = lazy(() => import('./pages/learning/LessonDetail'));
const LessonExercises = lazy(() => import('./pages/learning/LessonExercises'));
const LanguageLessonStudio = lazy(() => import('./pages/learning/LanguageLessonStudio'));
const Studio = lazy(() => import('./pages/learning/Studio'));
const LessonPreview = lazy(() => import('./pages/learning/LessonPreview'));
const ExerciseManager = lazy(() => import('./pages/learning/ExerciseManager'));
const StudioFlow = lazy(() => import('./pages/learning/StudioFlow'));
const MediaLibrary = lazy(() => import('./pages/learning/MediaLibrary'));
const ClipsLibrary = lazy(() => import('./pages/learning/ClipsLibrary'));
const ClipPipeline = lazy(() => import('./pages/learning/ClipPipeline'));
const ClipVideoEditor = lazy(() => import('./pages/learning/ClipVideoEditor'));
const LearningAnalytics = lazy(() => import('./pages/learning/LearningAnalytics'));
const VocabularyManager = lazy(() => import('./pages/learning/VocabularyManager'));
const StoryEditor = lazy(() => import('./pages/learning/StoryEditor'));
const StoryDetail = lazy(() => import('./pages/learning/StoryDetail'));
const LearnersList = lazy(() => import('./pages/learning/LearnersList'));
const LearnerProfile = lazy(() => import('./pages/learning/LearnerProfile'));
const AchievementsManager = lazy(() => import('./pages/learning/AchievementsManager'));
const SpeakingQueue = lazy(() => import('./pages/learning/SpeakingQueue'));

const AIStudio = lazy(() => import('./pages/ai/AIStudio'));
const AISettings = lazy(() => import('./pages/ai/AISettings'));

const Guidebooks = lazy(() => import('./pages/content/Guidebooks'));
const PagesList = lazy(() => import('./pages/content/PagesList'));
const PageEditor = lazy(() => import('./pages/content/PageEditor'));
const GuidebookEditor = lazy(() => import('./pages/content/GuidebookEditor'));
const RadioEpisodes = lazy(() => import('./pages/content/RadioEpisodes'));
const RadioEditor = lazy(() => import('./pages/content/RadioEditor'));
const GamificationSettings = lazy(() => import('./pages/settings/GamificationSettings'));
const RoleplayConfig = lazy(() => import('./pages/roleplay/RoleplayConfig'));
const NotificationsPage = lazy(() => import('./pages/notifications/NotificationsPage'));
const TranslationManager = lazy(() => import('./pages/i18n/TranslationManager'));
const SecurityPage = lazy(() => import('./pages/settings/SecurityPage'));
const EmailPage = lazy(() => import('./pages/settings/EmailPage'));
const IntegrationsPage = lazy(() => import('./pages/integrations/IntegrationsPage'));
const RecaptchaPage = lazy(() => import('./pages/integrations/RecaptchaPage'));
const GooglePage = lazy(() => import('./pages/integrations/GooglePage'));
const ApplePage = lazy(() => import('./pages/integrations/ApplePage'));
const SmsPage = lazy(() => import('./pages/integrations/SmsPage'));
const LanguageEditor = lazy(() => import('./pages/i18n/LanguageEditor'));

const GamificationStudio = lazy(() => import('./pages/gamification/GamificationStudio'));
const XPRulesEditor = lazy(() => import('./pages/gamification/XPRulesEditor'));
const QuestsManager = lazy(() => import('./pages/gamification/QuestsManager'));
const LeaderboardConfig = lazy(() => import('./pages/gamification/LeaderboardConfig'));
const StreakSettings = lazy(() => import('./pages/gamification/StreakSettings'));
const GemsManager = lazy(() => import('./pages/gamification/GemsManager'));
const VocabularyGenerator = lazy(() => import('./pages/ai/VocabularyGenerator'));
const ExerciseGenerator = lazy(() => import('./pages/ai/ExerciseGenerator'));
const StoryGenerator = lazy(() => import('./pages/ai/StoryGenerator'));
const AIHistory = lazy(() => import('./pages/ai/AIHistory'));
const ChatStats = lazy(() => import('./pages/chat/ChatStats'));
const ChatConversations = lazy(() => import('./pages/chat/ChatConversations'));
const ChatMessages = lazy(() => import('./pages/chat/ChatMessages'));
const ChatBans = lazy(() => import('./pages/chat/ChatBans'));
const ChatBlocks = lazy(() => import('./pages/chat/ChatBlocks'));
const ChatReports = lazy(() => import('./pages/chat/ChatReports'));
const RevenueDashboard = lazy(() => import('./pages/payments/RevenueDashboard'));
const MarketplaceOverview = lazy(() => import('./pages/marketplace/MarketplaceOverview'));
const PendingBooks = lazy(() => import('./pages/marketplace/PendingBooks'));
const BookReview = lazy(() => import('./pages/marketplace/BookReview'));
const MarketplaceCreators = lazy(() => import('./pages/marketplace/Creators'));
const MarketplaceEarnings = lazy(() => import('./pages/marketplace/Earnings'));
const MarketplaceSettings = lazy(() => import('./pages/marketplace/MarketplaceSettings'));
const BookEditor = lazy(() => import('./pages/marketplace/BookEditor'));
const TeacherProfile = lazy(() => import('./pages/marketplace/TeacherProfile'));
const MarketplaceAnalytics = lazy(() => import('./pages/marketplace/Analytics'));
const MarketplaceApplications = lazy(() => import('./pages/marketplace/Applications'));
const MarketplaceCoupons = lazy(() => import('./pages/marketplace/Coupons'));
const MarketplaceBundles = lazy(() => import('./pages/marketplace/Bundles'));
const MarketplaceStorefront = lazy(() => import('./pages/marketplace/Storefront'));
const MarketplaceLibraryTool = lazy(() => import('./pages/marketplace/LibraryTool'));
const FeaturedBooks = lazy(() => import('./pages/marketplace/FeaturedBooks'));
const RevenueReport = lazy(() => import('./pages/marketplace/Revenue'));
const Refunds = lazy(() => import('./pages/marketplace/Refunds'));
const BookAnalytics = lazy(() => import('./pages/marketplace/BookAnalytics'));
const OrdersList = lazy(() => import('./pages/payments/OrdersList'));
const AccessList = lazy(() => import('./pages/payments/AccessList'));
const ProPlans = lazy(() => import('./pages/payments/ProPlans'));
const PayMethods = lazy(() => import('./pages/payments/PayMethods'));
const SupportInbox = lazy(() => import('./pages/support/SupportInbox'));
const SupportSettings = lazy(() => import('./pages/support/SupportSettings'));
const ManualPayments = lazy(() => import('./pages/payments/ManualPayments'));
const ProSubscribers = lazy(() => import('./pages/payments/ProSubscribers'));
const ProRefunds = lazy(() => import('./pages/payments/ProRefunds'));
const AppleIap = lazy(() => import('./pages/payments/AppleIap'));
const PaymentSettings = lazy(() => import('./pages/payments/PaymentSettings'));
const GameSettings = lazy(() => import('./pages/settings/GameSettings'));
const CurriculumOverview = lazy(() => import('./pages/curriculum/CurriculumOverview'));
const StagesList = lazy(() => import('./pages/curriculum/stages/StagesList'));
const GradesList = lazy(() => import('./pages/curriculum/grades/GradesList'));
const BranchesList = lazy(() => import('./pages/curriculum/branches/BranchesList'));
const SubjectsList = lazy(() => import('./pages/curriculum/subjects/SubjectsList'));
const TermsList = lazy(() => import('./pages/curriculum/terms/TermsList'));
const UnitsList = lazy(() => import('./pages/curriculum/units/UnitsList'));
const LessonsList = lazy(() => import('./pages/curriculum/lessons/LessonsList'));
const LessonStudio = lazy(() => import('./pages/curriculum/lessons/LessonStudio'));
const LessonStudioIndex = lazy(() => import('./pages/curriculum/lessons/LessonStudioIndex'));
const SkillsList = lazy(() => import('./pages/curriculum/skills/SkillsList'));
const ItemsList = lazy(() => import('./pages/curriculum/items/ItemsList'));
const ItemEditor = lazy(() => import('./pages/curriculum/items/ItemEditor'));
const ItemImport = lazy(() => import('./pages/curriculum/items/ItemImport'));
const AssessmentsList = lazy(() => import('./pages/curriculum/assessments/AssessmentsList'));
const AssessmentBuilder = lazy(() => import('./pages/curriculum/assessments/AssessmentBuilder'));
const SchoolsList = lazy(() => import('./pages/curriculum/schools/SchoolsList'));
const SchoolEditor = lazy(() => import('./pages/curriculum/schools/SchoolEditor'));
const ClassDetail = lazy(() => import('./pages/curriculum/schools/ClassDetail'));
const TeacherDashboard = lazy(() => import('./pages/curriculum/schools/TeacherDashboard'));
const WorkflowDashboard = lazy(() => import('./pages/curriculum/workflow/WorkflowDashboard'));
const PendingReview = lazy(() => import('./pages/curriculum/workflow/PendingReview'));
const SkillEditor = lazy(() => import('./pages/curriculum/skills/SkillEditor'));
const PrerequisiteGraph = lazy(() => import('./pages/curriculum/skills/PrerequisiteGraph'));
const AdventureLocationsList = lazy(() => import('./pages/adventure/LocationsList'));
const AdventureLocationEditor = lazy(() => import('./pages/adventure/LocationEditor'));
const AdventureAvatarsList = lazy(() => import('./pages/adventure/AvatarsList'));
const AdventureAvatarManage = lazy(() => import('./pages/adventure/AvatarManage'));
const AdventureAnalytics = lazy(() => import('./pages/adventure/AdventureAnalytics'));
const AdventureQuestsAdmin = lazy(() => import('./pages/adventure/quests/QuestsAdmin'));

function PrivateRoute({ children, roles }) {
  const { token, user, loading } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  // If a roles array is provided, enforce role membership
  if (Array.isArray(roles) && roles.length > 0) {
    // On a direct load the profile is still on its way: wait for it
    // instead of bouncing to "/".
    if (loading || !user) return <PageLoader />;
    const userRole = user?.role;
    if (!userRole || !roles.includes(userRole)) {
      return <Navigate to="/" replace />;
    }
  }
  return children;
}

function App() {
  return (
    <AuthProvider>
      <>
        <TwoFAChallenge />
        <Suspense fallback={<PageLoader />}>
          <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/docs" element={<PrivateRoute><Layout><DocsOverview /></Layout></PrivateRoute>} />
        <Route path="/docs/api"       element={<PrivateRoute><Layout><DocsApiReference /></Layout></PrivateRoute>} />
        <Route path="/docs/blocks"    element={<PrivateRoute><Layout><DocsBlockTypes /></Layout></PrivateRoute>} />
        <Route path="/docs/routes"    element={<PrivateRoute><Layout><DocsRoutes /></Layout></PrivateRoute>} />
        <Route path="/docs/database"  element={<PrivateRoute><Layout><DocsDatabase /></Layout></PrivateRoute>} />
        <Route path="/docs/features"  element={<PrivateRoute><Layout><DocsFeatures /></Layout></PrivateRoute>} />
        <Route path="/docs/changelog" element={<PrivateRoute><Layout><DocsChangelog /></Layout></PrivateRoute>} />
        <Route path="/" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
        <Route path="/my-content" element={<PrivateRoute roles={['teacher']}><Layout><MyContent /></Layout></PrivateRoute>} />
        <Route path="/users" element={<PrivateRoute><Layout><Users /></Layout></PrivateRoute>} />
        <Route path="/users/:userId" element={<PrivateRoute><Layout><UserDetail /></Layout></PrivateRoute>} />
        <Route path="/activity" element={<PrivateRoute><Layout><ActivityLog /></Layout></PrivateRoute>} />
        <Route path="/admin-activity" element={<PrivateRoute><Layout><AdminActivity /></Layout></PrivateRoute>} />
        <Route path="/analytics" element={<Navigate to="/" replace />} />
        <Route path="/content" element={<Navigate to="/content/pages" replace />} />
        <Route path="/health" element={<PrivateRoute><Layout><SystemHealth /></Layout></PrivateRoute>} />
        <Route path="/agents" element={<Navigate to="/agents/office" replace />} />
        <Route path="/agents/office" element={<PrivateRoute roles={['admin', 'developer']}><Layout><AgentOffice /></Layout></PrivateRoute>} />

        {/* Learning - content */}
        <Route path="/learning" element={<PrivateRoute><Layout><LearningManager /></Layout></PrivateRoute>} />
        <Route path="/learning/studio" element={<PrivateRoute><Layout><Studio /></Layout></PrivateRoute>} />
        <Route path="/learning/courses" element={<PrivateRoute><Layout><CoursesList /></Layout></PrivateRoute>} />
        <Route path="/learning/courses/:courseId" element={<PrivateRoute><Layout><CourseDetail /></Layout></PrivateRoute>} />
        <Route path="/learning/courses/:courseId/preview" element={<PrivateRoute><Layout><CoursePreview /></Layout></PrivateRoute>} />
        <Route path="/learning/courses/:courseId/vocabulary" element={<PrivateRoute><Layout><VocabularyManager /></Layout></PrivateRoute>} />
        <Route path="/learning/courses/:courseId/stories" element={<PrivateRoute><Layout><StoryEditor /></Layout></PrivateRoute>} />
        <Route path="/learning/units/:unitId" element={<PrivateRoute><Layout><UnitDetail /></Layout></PrivateRoute>} />
        <Route path="/learning/lessons/:lessonId" element={<PrivateRoute><Layout><LessonDetail /></Layout></PrivateRoute>} />
        <Route path="/learning/lessons/:lessonId/studio" element={<PrivateRoute><Layout><LanguageLessonStudio /></Layout></PrivateRoute>} />
        <Route path="/learning/lessons/:lessonId/exercises" element={<PrivateRoute><Layout><LessonExercises /></Layout></PrivateRoute>} />
        <Route path="/learning/lessons/:lessonId/preview" element={<PrivateRoute><Layout><LessonPreview /></Layout></PrivateRoute>} />
        <Route path="/learning/stories/:storyId" element={<PrivateRoute><Layout><StoryDetail /></Layout></PrivateRoute>} />
        <Route path="/learning/media" element={<PrivateRoute><Layout><MediaLibrary /></Layout></PrivateRoute>} />
        <Route path="/learning/clips" element={<PrivateRoute><Layout><ClipsLibrary /></Layout></PrivateRoute>} />
        <Route path="/learning/clip-pipeline" element={<PrivateRoute roles={['admin', 'developer']}><Layout><ClipPipeline /></Layout></PrivateRoute>} />
        <Route path="/learning/clips/:id" element={<PrivateRoute><Layout><ClipVideoEditor /></Layout></PrivateRoute>} />
        <Route path="/learning/import-course" element={<PrivateRoute><Layout><CourseImport /></Layout></PrivateRoute>} />
        <Route path="/learning/analytics" element={<PrivateRoute><Layout><LearningAnalytics /></Layout></PrivateRoute>} />
        <Route path="/learning/exercises" element={<PrivateRoute><Layout><ExerciseManager /></Layout></PrivateRoute>} />
        <Route path="/learning/exercises/course/:courseId" element={<PrivateRoute><Layout><StudioFlow /></Layout></PrivateRoute>} />

        {/* Learning - learners */}
        <Route path="/learning/learners" element={<PrivateRoute><Layout><LearnersList /></Layout></PrivateRoute>} />
        <Route path="/learning/learners/:userId" element={<PrivateRoute><Layout><LearnerProfile /></Layout></PrivateRoute>} />
        <Route path="/learning/achievements" element={<PrivateRoute><Layout><AchievementsManager /></Layout></PrivateRoute>} />
        <Route path="/learning/speaking" element={<PrivateRoute><Layout><SpeakingQueue /></Layout></PrivateRoute>} />

        {/* Gamification */}
        <Route path="/gamification" element={<PrivateRoute><Layout><GamificationStudio /></Layout></PrivateRoute>} />
        <Route path="/gamification/xp" element={<PrivateRoute><Layout><XPRulesEditor /></Layout></PrivateRoute>} />
        <Route path="/gamification/quests" element={<PrivateRoute><Layout><QuestsManager /></Layout></PrivateRoute>} />
        <Route path="/gamification/leaderboard" element={<PrivateRoute><Layout><LeaderboardConfig /></Layout></PrivateRoute>} />
        <Route path="/gamification/streaks" element={<PrivateRoute><Layout><StreakSettings /></Layout></PrivateRoute>} />
        <Route path="/gamification/gems" element={<PrivateRoute><Layout><GemsManager /></Layout></PrivateRoute>} />

        {/* AI Studio */}
        {/* Content Studio */}
        <Route path="/content/guidebooks" element={<PrivateRoute><Layout><Guidebooks /></Layout></PrivateRoute>} />
        <Route path="/content/pages" element={<PrivateRoute><Layout><PagesList /></Layout></PrivateRoute>} />
        <Route path="/content/pages/:id" element={<PrivateRoute><Layout><PageEditor /></Layout></PrivateRoute>} />
        <Route path="/content/guidebooks/:id" element={<PrivateRoute><Layout><GuidebookEditor /></Layout></PrivateRoute>} />
        <Route path="/content/radio" element={<PrivateRoute><Layout><RadioEpisodes /></Layout></PrivateRoute>} />
        <Route path="/content/radio/:id" element={<PrivateRoute><Layout><RadioEditor /></Layout></PrivateRoute>} />

        <Route path="/notifications" element={<PrivateRoute><Layout><NotificationsPage /></Layout></PrivateRoute>} />
        <Route path="/speaking-queue" element={<Navigate to="/learning/speaking" replace />} />

        <Route path="/roleplay-config" element={<PrivateRoute><Layout><RoleplayConfig /></Layout></PrivateRoute>} />

        <Route path="/i18n" element={<PrivateRoute><Layout><TranslationManager /></Layout></PrivateRoute>} />
        <Route path="/i18n/languages/:code" element={<PrivateRoute><Layout><LanguageEditor /></Layout></PrivateRoute>} />

        <Route path="/security" element={<PrivateRoute><Layout><SecurityPage /></Layout></PrivateRoute>} />
        <Route path="/settings/email" element={<PrivateRoute><Layout><EmailPage /></Layout></PrivateRoute>} />
        <Route path="/integrations" element={<PrivateRoute><Layout><IntegrationsPage /></Layout></PrivateRoute>} />
        <Route path="/integrations/recaptcha" element={<PrivateRoute><Layout><RecaptchaPage /></Layout></PrivateRoute>} />
        <Route path="/integrations/google" element={<PrivateRoute><Layout><GooglePage /></Layout></PrivateRoute>} />
        <Route path="/integrations/apple" element={<PrivateRoute><Layout><ApplePage /></Layout></PrivateRoute>} />
        <Route path="/integrations/sms" element={<PrivateRoute><Layout><SmsPage /></Layout></PrivateRoute>} />

        {/* Settings */}
        <Route path="/settings/gamification" element={<PrivateRoute><Layout><GamificationSettings /></Layout></PrivateRoute>} />

        {/* AI Content Assist */}
        <Route path="/ai" element={<PrivateRoute><Layout><AIStudio /></Layout></PrivateRoute>} />
        <Route path="/ai/vocabulary" element={<PrivateRoute><Layout><VocabularyGenerator /></Layout></PrivateRoute>} />
        <Route path="/ai/exercises" element={<PrivateRoute><Layout><ExerciseGenerator /></Layout></PrivateRoute>} />
        <Route path="/ai/story" element={<PrivateRoute><Layout><StoryGenerator /></Layout></PrivateRoute>} />
        <Route path="/ai/settings" element={<PrivateRoute><Layout><AISettings /></Layout></PrivateRoute>} />
        <Route path="/ai/history" element={<PrivateRoute><Layout><AIHistory /></Layout></PrivateRoute>} />

        {/* Payments */}
        <Route path="/marketplace" element={<PrivateRoute><Layout><MarketplaceOverview /></Layout></PrivateRoute>} />
        <Route path="/marketplace/applications" element={<PrivateRoute><Layout><MarketplaceApplications /></Layout></PrivateRoute>} />
        <Route path="/marketplace/coupons" element={<PrivateRoute><Layout><MarketplaceCoupons /></Layout></PrivateRoute>} />
        <Route path="/marketplace/bundles" element={<PrivateRoute><Layout><MarketplaceBundles /></Layout></PrivateRoute>} />
        <Route path="/marketplace/storefront" element={<PrivateRoute><Layout><MarketplaceStorefront /></Layout></PrivateRoute>} />
        <Route path="/marketplace/library" element={<PrivateRoute><Layout><MarketplaceLibraryTool /></Layout></PrivateRoute>} />
        <Route path="/marketplace/pending" element={<PrivateRoute><Layout><PendingBooks /></Layout></PrivateRoute>} />
        <Route path="/marketplace/books" element={<PrivateRoute><Layout><PendingBooks /></Layout></PrivateRoute>} />
        <Route path="/marketplace/books/:id/edit" element={<PrivateRoute><Layout><BookEditor /></Layout></PrivateRoute>} />
        <Route path="/marketplace/lessons/:id/content" element={<PrivateRoute><Layout><LessonStudio /></Layout></PrivateRoute>} />
        <Route path="/marketplace/review/:id" element={<PrivateRoute><Layout><BookReview /></Layout></PrivateRoute>} />
        <Route path="/marketplace/creators" element={<PrivateRoute><Layout><MarketplaceCreators /></Layout></PrivateRoute>} />
        <Route path="/marketplace/earnings" element={<PrivateRoute><Layout><MarketplaceEarnings /></Layout></PrivateRoute>} />
        <Route path="/marketplace/featured" element={<PrivateRoute><Layout><FeaturedBooks /></Layout></PrivateRoute>} />
        <Route path="/marketplace/revenue" element={<PrivateRoute><Layout><RevenueReport /></Layout></PrivateRoute>} />
        <Route path="/marketplace/refunds" element={<PrivateRoute><Layout><Refunds /></Layout></PrivateRoute>} />
        <Route path="/marketplace/analytics" element={<PrivateRoute><Layout><MarketplaceAnalytics /></Layout></PrivateRoute>} />
        <Route path="/marketplace/analytics/books/:id" element={<PrivateRoute><Layout><BookAnalytics /></Layout></PrivateRoute>} />
        <Route path="/marketplace/profile" element={<PrivateRoute><Layout><TeacherProfile /></Layout></PrivateRoute>} />
        <Route path="/marketplace/settings" element={<PrivateRoute><Layout><MarketplaceSettings /></Layout></PrivateRoute>} />
        <Route path="/payments" element={<PrivateRoute><Layout><RevenueDashboard /></Layout></PrivateRoute>} />
        <Route path="/payments/orders" element={<PrivateRoute><Layout><OrdersList /></Layout></PrivateRoute>} />
        <Route path="/payments/access" element={<PrivateRoute><Layout><AccessList /></Layout></PrivateRoute>} />
        <Route path="/payments/plans" element={<PrivateRoute><Layout><ProPlans /></Layout></PrivateRoute>} />
        <Route path="/payments/methods" element={<PrivateRoute><Layout><PayMethods /></Layout></PrivateRoute>} />
        <Route path="/support" element={<PrivateRoute><Layout><SupportInbox /></Layout></PrivateRoute>} />
        <Route path="/support/settings" element={<PrivateRoute><Layout><SupportSettings /></Layout></PrivateRoute>} />
        <Route path="/payments/manual" element={<PrivateRoute><Layout><ManualPayments /></Layout></PrivateRoute>} />
        <Route path="/payments/subscribers" element={<PrivateRoute><Layout><ProSubscribers /></Layout></PrivateRoute>} />
        <Route path="/payments/apple" element={<PrivateRoute><Layout><AppleIap /></Layout></PrivateRoute>} />
        <Route path="/payments/refunds" element={<PrivateRoute><Layout><ProRefunds /></Layout></PrivateRoute>} />
        <Route path="/payments/settings" element={<PrivateRoute><Layout><PaymentSettings /></Layout></PrivateRoute>} />

        {/* Chat moderation */}
        <Route path="/chat" element={<PrivateRoute><Layout><ChatStats /></Layout></PrivateRoute>} />
        <Route path="/chat/conversations" element={<PrivateRoute><Layout><ChatConversations /></Layout></PrivateRoute>} />
        <Route path="/chat/messages" element={<PrivateRoute><Layout><ChatMessages /></Layout></PrivateRoute>} />
        <Route path="/chat/bans" element={<PrivateRoute><Layout><ChatBans /></Layout></PrivateRoute>} />
        <Route path="/chat/blocks" element={<PrivateRoute><Layout><ChatBlocks /></Layout></PrivateRoute>} />
        <Route path="/chat/reports" element={<PrivateRoute><Layout><ChatReports /></Layout></PrivateRoute>} />

        <Route path="/settings" element={<PrivateRoute><Layout><Settings /></Layout></PrivateRoute>} />
        <Route path="/settings/game" element={<PrivateRoute><Layout><GameSettings /></Layout></PrivateRoute>} />
      
        {/* ═══════ School Curriculum ═══════ */}
        <Route path="/curriculum"            element={<PrivateRoute><Layout><CurriculumOverview /></Layout></PrivateRoute>} />
        <Route path="/curriculum/stages"     element={<PrivateRoute><Layout><StagesList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/grades"     element={<PrivateRoute><Layout><GradesList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/branches"   element={<PrivateRoute><Layout><BranchesList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/subjects"   element={<PrivateRoute><Layout><SubjectsList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/terms"      element={<PrivateRoute><Layout><TermsList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/units"      element={<PrivateRoute><Layout><UnitsList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/lessons"    element={<PrivateRoute><Layout><LessonsList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/studio" element={<PrivateRoute><Layout><LessonStudioIndex /></Layout></PrivateRoute>} />
        <Route path="/curriculum/lessons/:id/content" element={<PrivateRoute><Layout><LessonStudio /></Layout></PrivateRoute>} />
        {/* Skills */}
        <Route path="/curriculum/skills"                element={<PrivateRoute><Layout><SkillsList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/skills/new"            element={<PrivateRoute><Layout><SkillEditor /></Layout></PrivateRoute>} />
        <Route path="/curriculum/skills/:id"            element={<PrivateRoute><Layout><SkillEditor /></Layout></PrivateRoute>} />
        <Route path="/curriculum/skills/:id/graph"      element={<PrivateRoute><Layout><PrerequisiteGraph /></Layout></PrivateRoute>} />
        {/* Item bank */}
        <Route path="/curriculum/items"        element={<PrivateRoute><Layout><ItemsList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/items/new"    element={<PrivateRoute><Layout><ItemEditor /></Layout></PrivateRoute>} />
        <Route path="/curriculum/items/:id"    element={<PrivateRoute><Layout><ItemEditor /></Layout></PrivateRoute>} />
        <Route path="/curriculum/items/import" element={<PrivateRoute><Layout><ItemImport /></Layout></PrivateRoute>} />
        <Route path="/curriculum/assessments"         element={<PrivateRoute><Layout><AssessmentsList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/assessments/new"     element={<PrivateRoute><Layout><AssessmentBuilder /></Layout></PrivateRoute>} />
        <Route path="/curriculum/assessments/:id"     element={<PrivateRoute><Layout><AssessmentBuilder /></Layout></PrivateRoute>} />
        <Route path="/curriculum/workflow"          element={<PrivateRoute><Layout><WorkflowDashboard /></Layout></PrivateRoute>} />
        <Route path="/curriculum/workflow/pending"  element={<PrivateRoute><Layout><PendingReview /></Layout></PrivateRoute>} />
        <Route path="/curriculum/schools"               element={<PrivateRoute><Layout><SchoolsList /></Layout></PrivateRoute>} />
        <Route path="/curriculum/schools/new"           element={<PrivateRoute><Layout><SchoolEditor /></Layout></PrivateRoute>} />
        <Route path="/curriculum/schools/:id"           element={<PrivateRoute><Layout><SchoolEditor /></Layout></PrivateRoute>} />
        <Route path="/curriculum/classes/:id"           element={<PrivateRoute><Layout><ClassDetail /></Layout></PrivateRoute>} />
        <Route path="/teacher"                          element={<PrivateRoute><Layout><TeacherDashboard /></Layout></PrivateRoute>} />

                {/* Adventure game */}
        <Route path="/adventure"                    element={<PrivateRoute><Layout><AdventureLocationsList /></Layout></PrivateRoute>} />
        <Route path="/adventure/locations"          element={<PrivateRoute><Layout><AdventureLocationsList /></Layout></PrivateRoute>} />
        <Route path="/adventure/locations/new"      element={<PrivateRoute><Layout><AdventureLocationEditor /></Layout></PrivateRoute>} />
        <Route path="/adventure/locations/:id"      element={<PrivateRoute><Layout><AdventureLocationEditor /></Layout></PrivateRoute>} />
        <Route path="/adventure/avatars"            element={<PrivateRoute><Layout><AdventureAvatarsList /></Layout></PrivateRoute>} />
        <Route path="/adventure/avatars/manage"     element={<PrivateRoute><Layout><AdventureAvatarManage /></Layout></PrivateRoute>} />
        <Route path="/adventure/analytics"          element={<PrivateRoute><Layout><AdventureAnalytics /></Layout></PrivateRoute>} />
        <Route path="/adventure/quests"             element={<PrivateRoute><Layout><AdventureQuestsAdmin /></Layout></PrivateRoute>} />

</Routes>
        </Suspense>
      </>
    </AuthProvider>
  );
}

export default App;

function PageLoader() {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-300 border-t-emerald-600" />
    </div>
  );
}

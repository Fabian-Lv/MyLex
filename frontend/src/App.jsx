import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { VocabularyProvider } from './contexts/VocabularyContext';
import { AiProvider } from './contexts/AiContext';
import { ProtectedRoute } from './components/functions/ProtectedRoute';
import Navbar from './components/submenu/Navbar';
import ScrollToTop from './components/functions/ScrollToTop';
import LimitExceededModal from './components/modals/LimitExceededModal';
import ColdStartLoader from './components/functions/ColdStartLoader';
import CookieBanner from './components/functions/CookieBanner';

const Login = lazy(() => import('./pages/auth/Login'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const AllLists = lazy(() => import('./pages/vocabulary/AllLists'));
const ListWords = lazy(() => import('./pages/vocabulary/ListWords'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail'));
const CreateWord = lazy(() => import('./pages/vocabulary/CreateWord'));
const EditWord = lazy(() => import('./pages/vocabulary/EditWord'));
const Statistics = lazy(() => import('./pages/dashboard/Statistics'));
const MyProfile = lazy(() => import('./pages/social/MyProfile'));
const UserProfile = lazy(() => import('./pages/social/UserProfile'));
const Friends = lazy(() => import('./pages/social/Friends'));
const SearchUsers = lazy(() => import('./pages/social/SearchUsers'));

const RandomGame = lazy(() => import('./pages/games/RandomGame'));
const HangmanGame = lazy(() => import('./pages/games/HangmanGame'));
const VisualMemoryGame = lazy(() => import('./pages/games/VisualMemoryGame'));
const SynAntGame = lazy(() => import('./pages/games/SynAntGame'));
const ListeningGame = lazy(() => import('./pages/games/ListeningGame'));
const WritingGame = lazy(() => import('./pages/games/WritingGame'));
const Settings = lazy(() => import('./pages/settings/Settings'));
const Premium = lazy(() => import('./pages/settings/Premium'));
const Pronunciation = lazy(() => import('./pages/vocabulary/Pronunciation'));
const GrammarMenu = lazy(() => import('./pages/grammar/GrammarMenu'));
const GrammarPractice = lazy(() => import('./pages/grammar/GrammarPractice'));
const GrammarRoadmap = lazy(() => import('./pages/grammar/GrammarRoadmap'));
const GrammarTopicPage = lazy(() => import('./pages/grammar/GrammarTopicPage'));
const ExamMenu = lazy(() => import('./pages/exam/ExamMenu'));
const ReadingExercise = lazy(() => import('./pages/exam/ReadingExercise'));
const WritingFCE = lazy(() => import('./pages/exam/WritingFCE'));
const ListeningExercise = lazy(() => import('./pages/exam/ListeningExercise'));
const SpeakingExercise = lazy(() => import('./pages/exam/SpeakingExercise'));
const WritingMenu = lazy(() => import('./pages/writing/WritingMenu'));
const WritingEditor = lazy(() => import('./pages/writing/WritingEditor'));
const AdaptiveWritingPage = lazy(() => import('./pages/writing/AdaptiveWritingPage'));
const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const NotFound = lazy(() => import('./pages/public/NotFound'));
const PrivacyPolicy = lazy(() => import('./pages/public/PrivacyPolicy'));
const DictionaryPage = lazy(() => import('./pages/vocabulary/DictionaryPage'));
const StudyMapPage = lazy(() => import('./pages/dashboard/StudyMapPage'));
const TrapsPracticePage = lazy(() => import('./pages/grammar/TrapsPracticePage'));

function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-900">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
    </div>
  );
}

function Layout({ children, flush = false }) {
  return (
    <>
      <Navbar />
      <div className={flush ? "min-h-screen" : "pt-24 min-h-screen"}>
        {children}
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <VocabularyProvider>
          <AiProvider>
          <Router>
            <ScrollToTop />
            <LimitExceededModal />
            <ColdStartLoader />
            <CookieBanner />
            <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/app/login" element={<Login />} />
              <Route path="/app/verify-email" element={<VerifyEmail />} />
              <Route path="/app/forgot-password" element={<ForgotPassword />} />
              <Route path="/app/reset-password" element={<ResetPassword />} />

              <Route path="/app/dashboard" element={<ProtectedRoute><Layout flush><Dashboard /></Layout></ProtectedRoute>} />
              <Route path="/app/map" element={<ProtectedRoute><StudyMapPage /></ProtectedRoute>} />
              <Route path="/app/study-plan" element={<ProtectedRoute><StudyMapPage /></ProtectedRoute>} />
              <Route path="/app/lists" element={<ProtectedRoute><Layout><AllLists /></Layout></ProtectedRoute>} />
              <Route path="/app/list/:id" element={<ProtectedRoute><Layout><ListWords /></Layout></ProtectedRoute>} />
              <Route path="/app/create-word" element={<ProtectedRoute><Layout><CreateWord /></Layout></ProtectedRoute>} />
              <Route path="/app/word/edit/:id" element={<ProtectedRoute><Layout><EditWord /></Layout></ProtectedRoute>} />
              <Route path="/app/statistics" element={<ProtectedRoute><Layout><Statistics /></Layout></ProtectedRoute>} />
              <Route path="/app/profile" element={<ProtectedRoute><Layout><MyProfile /></Layout></ProtectedRoute>} />
              <Route path="/app/user/:userId" element={<ProtectedRoute><Layout><UserProfile /></Layout></ProtectedRoute>} />
              <Route path="/app/friends" element={<ProtectedRoute><Layout><Friends /></Layout></ProtectedRoute>} />
              <Route path="/app/search" element={<ProtectedRoute><Layout><SearchUsers /></Layout></ProtectedRoute>} />
              <Route path="/app/settings" element={<ProtectedRoute><Layout><Settings /></Layout></ProtectedRoute>} />
              <Route path="/app/premium" element={<ProtectedRoute><Layout><Premium /></Layout></ProtectedRoute>} />
              <Route path="/app/pronunciation" element={<ProtectedRoute><Layout><Pronunciation /></Layout></ProtectedRoute>} />
              <Route path="/app/dictionary" element={<ProtectedRoute><Layout><DictionaryPage /></Layout></ProtectedRoute>} />

              <Route path="/app/games/random" element={<ProtectedRoute><Layout><RandomGame /></Layout></ProtectedRoute>} />
              <Route path="/app/games/hangman" element={<ProtectedRoute><Layout><HangmanGame /></Layout></ProtectedRoute>} />
              <Route path="/app/games/visual-memory" element={<ProtectedRoute><Layout><VisualMemoryGame /></Layout></ProtectedRoute>} />
              <Route path="/app/games/syn-ant" element={<ProtectedRoute><Layout><SynAntGame /></Layout></ProtectedRoute>} />
              <Route path="/app/games/listening" element={<ProtectedRoute><Layout><ListeningGame /></Layout></ProtectedRoute>} />
              <Route path="/app/games/writingS" element={<ProtectedRoute><Layout><WritingGame /></Layout></ProtectedRoute>} />

              <Route path="/app/grammar" element={<ProtectedRoute><Layout><GrammarMenu /></Layout></ProtectedRoute>} />
              <Route path="/app/grammar/roadmap" element={<ProtectedRoute><Layout><GrammarRoadmap /></Layout></ProtectedRoute>} />
              <Route path="/app/grammar/topic/:slug" element={<ProtectedRoute><Layout><GrammarTopicPage /></Layout></ProtectedRoute>} />
              <Route path="/app/grammar/practice" element={<ProtectedRoute><Layout><GrammarPractice /></Layout></ProtectedRoute>} />
              <Route path="/app/grammar/traps" element={<ProtectedRoute><Layout><TrapsPracticePage /></Layout></ProtectedRoute>} />

              <Route path="/app/exam" element={<ProtectedRoute><Layout><ExamMenu /></Layout></ProtectedRoute>} />
              <Route path="/app/exam/reading/:part" element={<ProtectedRoute><Layout><ReadingExercise /></Layout></ProtectedRoute>} />
              <Route path="/app/exam/writing" element={<ProtectedRoute><Layout><WritingFCE /></Layout></ProtectedRoute>} />
              <Route path="/app/exam/listening/:part" element={<ProtectedRoute><Layout><ListeningExercise /></Layout></ProtectedRoute>} />
              <Route path="/app/exam/speaking/:part" element={<ProtectedRoute><Layout><SpeakingExercise /></Layout></ProtectedRoute>} />

              <Route path="/app/writing" element={<ProtectedRoute><Layout><WritingMenu /></Layout></ProtectedRoute>} />
              <Route path="/app/writing/adaptive" element={<ProtectedRoute><Layout><AdaptiveWritingPage /></Layout></ProtectedRoute>} />
              <Route path="/app/writing/:id" element={<ProtectedRoute><Layout><WritingEditor /></Layout></ProtectedRoute>} />

              <Route path="/" element={<LandingPage />} />
              <Route path="/privacy" element={<PrivacyPolicy docType="privacy" />} />
              <Route path="/terms" element={<PrivacyPolicy docType="terms" />} />
              <Route path="/cookies" element={<PrivacyPolicy docType="cookies" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </Router>
          </AiProvider>
        </VocabularyProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}

export default App;

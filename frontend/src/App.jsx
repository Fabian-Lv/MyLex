import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { VocabularyProvider } from './contexts/VocabularyContext';
import { AiProvider } from './contexts/AiContext';
import { ProtectedRoute } from './components/functions/ProtectedRoute';
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import AllLists from './pages/vocabulary/AllLists';
import ListWords from './pages/vocabulary/ListWords';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import VerifyEmail from './pages/auth/VerifyEmail';
import CreateWord from './pages/vocabulary/CreateWord';
import EditWord from './pages/vocabulary/EditWord';
import Statistics from './pages/dashboard/Statistics';
import MyProfile from './pages/social/MyProfile';
import UserProfile from './pages/social/UserProfile';
import Friends from './pages/social/Friends';
import SearchUsers from './pages/social/SearchUsers';

import RandomGame from './pages/games/RandomGame';
import HangmanGame from './pages/games/HangmanGame';
import VisualMemoryGame from './pages/games/VisualMemoryGame';
import SynAntGame from './pages/games/SynAntGame';
import ListeningGame from './pages/games/ListeningGame';
import WritingGame from './pages/games/WritingGame';
import Settings from './pages/settings/Settings';
import Premium from './pages/settings/Premium';
import Pronunciation from './pages/vocabulary/Pronunciation';
import GrammarMenu from './pages/grammar/GrammarMenu';
import GrammarPractice from './pages/grammar/GrammarPractice';
import GrammarRoadmap from './pages/grammar/GrammarRoadmap';
import GrammarTopicPage from './pages/grammar/GrammarTopicPage';
import ExamMenu from './pages/exam/ExamMenu';
import ReadingExercise from './pages/exam/ReadingExercise';
import WritingFCE from './pages/exam/WritingFCE';
import ListeningExercise from './pages/exam/ListeningExercise';
import SpeakingExercise from './pages/exam/SpeakingExercise';
import WritingMenu from './pages/writing/WritingMenu';
import WritingEditor from './pages/writing/WritingEditor';
import AdaptiveWritingPage from './pages/writing/AdaptiveWritingPage';
import Navbar from './components/submenu/Navbar';
import ScrollToTop from './components/functions/ScrollToTop';
import LandingPage from './pages/public/LandingPage';
import NotFound from './pages/public/NotFound';
import PrivacyPolicy from './pages/public/PrivacyPolicy';
import DictionaryPage from './pages/vocabulary/DictionaryPage';
import StudyMapPage from './pages/dashboard/StudyMapPage';
import TrapsPracticePage from './pages/grammar/TrapsPracticePage';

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

import LimitExceededModal from './components/modals/LimitExceededModal';
import ColdStartLoader from './components/functions/ColdStartLoader';
import CookieBanner from './components/functions/CookieBanner';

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
          </Router>
          </AiProvider>
        </VocabularyProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}

export default App;

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from './pages/LoginPage';
import AdminMain from "./pages/Admin/AdminMain";
import AdminAssign from './pages/Admin/AdminAssign';
import AdminDashboard from './pages/Admin/AdminDashboard';
import AdminPermission from './pages/Admin/AdminPermission';
import SubmitterMain from "./pages/Submitter/SubmitterMain";
import SubmitterAdd from "./pages/Submitter/SubmitterAdd";
import SubmitterFeedback from "./pages/Submitter/SubmitterFeedback";
import SubmitterHistory from './pages/Submitter/SubmitterHistory';
import EditorMain from "./pages/Editor/EditorMain";
import EditorEdit from "./pages/Editor/EditorEdit";
import EditorHistory from "./pages/Editor/EditorHistory";
import EditorPublishedHistory from "./pages/Editor/EditorPublishedHistory"; 
import AdminHistory from "./pages/Admin/AdminHistory";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/AdminMain" element={<AdminMain />} />
        <Route path="/AdminAssign" element={<AdminAssign />} />
        <Route path="/AdminDashboard" element={<AdminDashboard />} />
        <Route path="/AdminPermission" element={<AdminPermission />} />
        <Route path="/AdminHistory" element={<AdminHistory />} />
        <Route path="/SubmitterMain" element={<SubmitterMain />} />
        <Route path="/SubmitterAdd" element={<SubmitterAdd />} />
        <Route path="/SubmitterAdd/:newsId" element={<SubmitterAdd />} />
        <Route path="/SubmitterFeedback/:newsId" element={<SubmitterFeedback />} />
        <Route path="/SubmitterHistory" element={<SubmitterHistory />} />
        <Route path="/EditorMain" element={<EditorMain />} />
        <Route path="/EditorEdit/:newsId" element={<EditorEdit />} />
        <Route path="/EditorHistory" element={<EditorHistory />} />
        <Route path="/EditorPublishedHistory" element={<EditorPublishedHistory />} />
        {/* <Route path="/profile" element={<Profile />} />  */}
      </Routes>
    </Router>
  );
}

export default App;
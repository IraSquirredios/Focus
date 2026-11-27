/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Theme } from '@radix-ui/themes';
import Cookies from 'js-cookie';
import { initRequeests } from './store/asyncMethods';
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute';
import { AuthRoute } from './components/AuthRoute/AuthRoute';
import AdminPage from './pages/AdminPage/AdminPage';
import Department from './pages/Department/Department';
import DepReports from './pages/Department/Reports/Reports';
import Employee from './pages/Employee/Employee';
import EmployeeComparison from './pages/EmployeeComparison/EmployeeComparison';
import Help from './pages/Help/Help';
import Login from './pages/LoginPage/Login';
import MainPage from './pages/Main/MainPage';
import Polls from './pages/Polls/Polls';
import PollsList from './pages/Polls/PollsList/PollsList';
import Reports from './pages/Reports/Reports';
import Search from './pages/Search/Search';
import TeamPage from './pages/Team/Team';
import TemplatesList from './pages/Templates/Templates';
import CompetitionsList from './pages/Competitions/CompetitionsList/CompetitionsList';
import Competition from './pages/Competitions/Competition/Competition';
import NewApplication from './pages/Competitions/NewApplication/NewApplication';
//   Модули
import { BoostRouter } from '@modules/boost';
import { OpusRouter } from '@modules/opus';
import { FocusRouter } from '@modules/focus';

function App() {
  const init = async () => {
    if (localStorage.getItem('accessToken')) await initRequeests();
  };

  useEffect(() => {
    const token = Cookies.get('_token');
    const LStoken = localStorage.getItem('accessToken');

    if (token && !LStoken) {
      localStorage.setItem('accessToken', token);
      localStorage.setItem('companyId', Cookies.get('_companyId') || '');
      localStorage.setItem('userId', Cookies.get('_userId') || '');
      localStorage.setItem('profileId', Cookies.get('_profileId') || '');
      localStorage.setItem('userLogin', Cookies.get('_userLogin') || '');
      localStorage.setItem('userFirstName', Cookies.get('_userFirstName') || '');
      localStorage.setItem('userLastName', Cookies.get('_userLastName') || '');
      init();
    }
  }, []);

  return (
    <Theme>
      <HelmetProvider>
        <BrowserRouter>
          <AuthRoute>
            <NotificationProvider
              settings={{
                autoCloseMs: 0
              }}
            >
              <NoticePoll />
            <Routes>
              <Route path="/" element={<MainPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/login/pr/:project_id/a/:account_id" element={<Login />} />
              <Route path="/login/password/change" element={<Login />} />
              <Route path="/organizations/stats" element={<MainPage />} />
              <Route path="/organizations/structure" element={<MainPage />} />
              <Route path="/organizations/list" element={<MainPage />} />
              <Route path="/organization/:orgId/:section" element={<Department />} />
              <Route path="/employee/:employeeId/:section" element={<Employee />} />
              <Route path="/employee/:employeeId" element={<Employee />} />
              <Route path="/employee/:employeeId/report/:reportId/:reportType/:answerId" element={<Employee />} />
              <Route path="/employees/comparison/:employeeIds" element={<EmployeeComparison />} />
              <Route path="/employees/comparison" element={<EmployeeComparison />} />
              <Route path="/reports/:report" element={<Reports />} />
              <Route path="/reports/:report/filter/:filterType/:filterIds" element={<Reports />} />
              <Route path="/reports/:report/filter/:filterType/:filterIds/:filterType2/:filterIds2" element={<Reports />} />
              <Route path="/reports/:report/filter/block/:filterType/:filterIds/:filterType2/:filterIds2" element={<Reports />} />
              <Route path="/reports/:report/filter/block/:filterType/:filterIds" element={<Reports />} />
              <Route path="/reports/:report/filter/block" element={<Reports />} />
              <Route path="/reports/:report/:filterIds" element={<Reports />} />
              <Route path="/search/skills" element={<Search />} />
              <Route path="/help/:pageCode" element={<Help />} />
              <Route path="/help/" element={<Help />} />
              <Route path="/competitions" element={<CompetitionsList />} />
              <Route path="/competition/:id" element={<Competition />} />
              <Route path="/competition/:id/about" element={<Competition />} />
              <Route path="/competition/:id/applications" element={<Competition />} />
              <Route path="/competition/:id/applications/:mode/:appId" element={<ProtectedRoute action="view" subject="NewApplication"><NewApplication /></ProtectedRoute>} />
              <Route path="/w/:type/:section" element={<AdminPage />} />
              <Route path="/w/:type/:section/:block" element={<AdminPage />} />
              <Route path="/w/:type/:section/:block/:action/:empId" element={<AdminPage />} />
              <Route path="/w/:type/:section/:block/:empId/:action" element={<AdminPage />} />
              <Route path="/w/:type/:section/:block/:action" element={<AdminPage />} />
              <Route path="/w/:type/:section/:block/:empId" element={<AdminPage />} />
              <Route path="/w/:type/:section/:empId" element={<AdminPage />} />
              <Route path="/w/:section/block/:action/:empId" element={<AdminPage />} />
              <Route path="/w/:section/block/:action/:empId/:skillId" element={<AdminPage />} />
              <Route path="/poll/:mode/:id" element={<Polls />} />
              <Route path="/poll/templates" element={<TemplatesList />} />
              <Route path="/polls/account" element={<PollsList />} />
              <Route path="/organization/:orgId/team/:teamId/:section" element={<TeamPage />} />
              <Route path="/organization/:orgId/team/:teamId" element={<TeamPage />} />
              <Route path="/organization/:orgId/report/:reportId/organization/:pollId" element={<DepReports />} />
              <Route path="/boost" element={<Navigate to="/boost/overview" replace />} />
              <Route path="/boost/:submodule" element={<BoostRouter />} />
              <Route path="/opus" element={<Navigate to="/opus/overview" replace />} />
              <Route path="/opus/:submodule" element={<OpusRouter />} />
              <Route path="/focus" element={<Navigate to="/focus/overview" replace />} />
              <Route path="/focus/:submodule" element={<FocusRouter />} />
            </Routes>
            </NotificationProvider>
          </AuthRoute>
        </BrowserRouter>
      </HelmetProvider>
    </Theme>
  );
}

export default App;
